"use server";

import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/auth/guards";
import { normalizeKenyanPhone } from "./phone";
import { initiateStkPush } from "./daraja";

export type InitiatePaymentResult =
  | {
      success: true;
      paymentId: string;
      checkoutRequestId: string;
      message: string;
    }
  | { success: false; error: string };

export async function initiatePurchaseAction(
  articleId: string,
  phoneRaw: string
): Promise<InitiatePaymentResult> {
  const { user } = await requireUser();

  // 1. Validate phone number
  const phone = normalizeKenyanPhone(phoneRaw);
  if (!phone) {
    return {
      success: false,
      error: "Enter a valid Kenyan phone number (e.g. 0712345678)",
    };
  }

  const supabase = await createClient();

  // 2. Fetch the article
  const { data: article, error: articleError } = await supabase
    .from("articles")
    .select("id, title, price_kes, status")
    .eq("id", articleId)
    .single();

  if (articleError || !article) {
    return { success: false, error: "Article not found" };
  }

  if (article.status !== "published") {
    return { success: false, error: "Article is not available for purchase" };
  }

  const price = Number(article.price_kes);
  if (price <= 0) {
    return { success: false, error: "This article is free" };
  }

  // 3. Check if already purchased
  const { data: existingPurchase } = await supabase
    .from("article_purchases")
    .select("id")
    .eq("user_id", user.id)
    .eq("article_id", articleId)
    .maybeSingle();

  if (existingPurchase) {
    return { success: false, error: "You already own this article" };
  }

  // 4. Check for a recent pending payment for the same article
  const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString();
  const { data: recentPending } = await supabase
    .from("payments")
    .select("id, created_at")
    .eq("user_id", user.id)
    .eq("article_id", articleId)
    .eq("status", "pending")
    .gte("created_at", fiveMinutesAgo)
    .maybeSingle();

  if (recentPending) {
    return {
      success: false,
      error:
        "You have a pending payment. Complete it on your phone or try again in 5 minutes.",
    };
  }

  // 5. Create the payment record (pending)
  const { data: payment, error: paymentError } = await supabase
    .from("payments")
    .insert({
      user_id: user.id,
      article_id: articleId,
      provider: "mpesa",
      amount_kes: price,
      phone_number: phone,
      status: "pending",
    })
    .select("id")
    .single();

  if (paymentError || !payment) {
    return {
      success: false,
      error: `Could not start payment: ${paymentError?.message ?? "unknown"}`,
    };
  }

  // 6. Call Daraja STK Push
  try {
    const result = await initiateStkPush({
      phone,
      amount: price,
      accountReference: "WyldScribes",
      description: `Article: ${article.title.slice(0, 20)}`,
    });

    // 7. Store the CheckoutRequestID for idempotency
    const { error: updateError } = await supabase
      .from("payments")
      .update({
        checkout_request_id: result.CheckoutRequestID,
        merchant_request_id: result.MerchantRequestID,
      })
      .eq("id", payment.id);

    if (updateError) {
      console.error(
        `CRITICAL: Payment ${payment.id} initiated but CheckoutRequestID ${result.CheckoutRequestID} not saved:`,
        updateError
      );
      return {
        success: false,
        error:
          "Payment initiated but could not be tracked. Please contact support.",
      };
    }

    return {
      success: true,
      paymentId: payment.id,
      checkoutRequestId: result.CheckoutRequestID,
      message: result.CustomerMessage,
    };
  } catch (err) {
    // STK Push failed — mark the payment as failed
    await supabase
      .from("payments")
      .update({
        status: "failed",
        failure_reason: err instanceof Error ? err.message : "STK push failed",
        completed_at: new Date().toISOString(),
      })
      .eq("id", payment.id);

    return {
      success: false,
      error: "Could not send payment prompt. Please try again.",
    };
  }
}