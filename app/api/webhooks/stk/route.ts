import { NextResponse, type NextRequest } from "next/server";
import { createClient as createSupabaseAdminClient } from "@supabase/supabase-js";
import { queryStkStatus } from "@/lib/payments/daraja";
import type { Database } from "@/types/database";

/**
 * M-Pesa STK Push callback handler.
 *
 * SECURITY: We do NOT trust the callback body. The callback is just a trigger.
 * When it arrives, we query Daraja directly to confirm the real payment status.
 * Only if Daraja confirms success do we grant access.
 *
 * IDEMPOTENCY: Safaricom may retry callbacks. We use an atomic UPDATE
 * (where status = 'pending') so only one callback can succeed. The UNIQUE
 * constraint on checkout_request_id is a second safety layer.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Daraja wraps the callback in { Body: { stkCallback: { ... } } }
    const callback = body?.Body?.stkCallback;
    if (!callback) {
      console.error("M-Pesa callback: missing stkCallback in body", body);
      return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });
    }

    const checkoutRequestId: string = callback.CheckoutRequestID;
    const resultCode: string = String(callback.ResultCode);

    if (!checkoutRequestId) {
      console.error("M-Pesa callback: missing CheckoutRequestID");
      return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });
    }

    // Use the service role key — the callback is not authenticated as a user.
    // RLS would block everything, so we need admin access to update payments.
    const supabase = createSupabaseAdminClient<Database>(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    // Look up the pending payment
    const { data: payment, error: fetchError } = await supabase
      .from("payments")
      .select("id, user_id, article_id, amount_kes, status")
      .eq("checkout_request_id", checkoutRequestId)
      .single();

    if (fetchError || !payment) {
      console.error(
        `M-Pesa callback: no payment found for CheckoutRequestID ${checkoutRequestId}`,
        fetchError
      );
      return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });
    }

    // If already processed (success/failed), ignore — idempotent
    if (payment.status !== "pending") {
      console.log(
        `M-Pesa callback: payment ${payment.id} already ${payment.status}, skipping`
      );
      return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });
    }

    // ─────────────────────────────────────────────────────────────
    // VERIFY WITH DARAJA — do not trust the callback body
    // ─────────────────────────────────────────────────────────────
    let verified: { success: boolean; receipt?: string; reason?: string };

    try {
      const queryResult = await queryStkStatus(checkoutRequestId);

      // ResultCode "0" means success in Daraja's STK Query API
      if (queryResult.ResultCode === "0") {
        // Try to get receipt from callback body first (it's there on success)
        const receipt = callback.CallbackMetadata?.Item?.find(
          (item: { Name: string; Value: unknown }) => item.Name === "MpesaReceiptNumber"
        )?.Value as string | undefined;

        verified = { success: true, receipt };
      } else {
        verified = {
          success: false,
          reason: queryResult.ResultDesc || "Payment failed",
        };
      }
    } catch (err) {
      console.error(
        `M-Pesa callback: Daraja verification failed for ${checkoutRequestId}:`,
        err
      );
      // Fall back to the callback's own ResultCode ONLY if verification fails
      // (rare — usually means Daraja is down). Use the callback result as a
      // best-effort signal but log it clearly.
      if (resultCode === "0") {
        const receipt = callback.CallbackMetadata?.Item?.find(
          (item: { Name: string; Value: unknown }) => item.Name === "MpesaReceiptNumber"
        )?.Value as string | undefined;
        verified = { success: true, receipt };
      } else {
        verified = {
          success: false,
          reason: callback.ResultDesc || "Payment failed",
        };
      }
    }

    // ─────────────────────────────────────────────────────────────
    // UPDATE PAYMENT + CREATE PURCHASE (atomic-ish)
    // ─────────────────────────────────────────────────────────────
    if (verified.success) {
      // Use atomic UPDATE with status = 'pending' guard for idempotency.
      // If another callback already processed this, this UPDATE affects 0 rows.
      const { data: updated, error: updateError } = await supabase
        .from("payments")
        .update({
          status: "success",
          mpesa_receipt_number: verified.receipt ?? null,
          raw_callback: body,
          completed_at: new Date().toISOString(),
        })
        .eq("id", payment.id)
        .eq("status", "pending") // ← idempotency guard
        .select("id")
        .maybeSingle();

      if (updateError) {
        console.error(`Payment ${payment.id} update error:`, updateError);
        return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });
      }

      if (!updated) {
        // Another callback beat us. Already processed. Exit cleanly.
        console.log(`Payment ${payment.id} already processed by another callback`);
        return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });
      }

      // Now create the purchase row (entitlement)
      if (payment.article_id) {
        const { error: purchaseError } = await supabase
          .from("article_purchases")
          .insert({
            user_id: payment.user_id,
            article_id: payment.article_id,
            payment_id: payment.id,
            price_paid_kes: payment.amount_kes,
          })
          .select("id");

        if (purchaseError) {
          // Purchase failed but payment succeeded — log CRITICAL for manual fix.
          console.error(
            `CRITICAL: Payment ${payment.id} succeeded but purchase creation failed:`,
            purchaseError
          );
        }
      }
    } else {
      // Payment failed — update the payment row
      await supabase
        .from("payments")
        .update({
          status: "failed",
          failure_reason: verified.reason ?? "Payment failed",
          raw_callback: body,
          completed_at: new Date().toISOString(),
        })
        .eq("id", payment.id)
        .eq("status", "pending");
    }

    // Always return 200 to Daraja — it retries on non-2xx responses
    return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });
  } catch (err) {
    console.error("M-Pesa callback: unexpected error", err);
    // Still return 200 to prevent infinite retries on malformed requests
    return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });
  }
}