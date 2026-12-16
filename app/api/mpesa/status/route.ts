import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * Polling endpoint for payment status.
 * Returns the payment's current status for the logged-in user.
 */
export async function GET(request: NextRequest) {
  const paymentId = request.nextUrl.searchParams.get("id");
  if (!paymentId) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { data: payment, error } = await supabase
    .from("payments")
    .select("id, status, mpesa_receipt_number, failure_reason, completed_at")
    .eq("id", paymentId)
    .eq("user_id", user.id) // ← ownership check
    .single();

  if (error || !payment) {
    return NextResponse.json({ error: "Payment not found" }, { status: 404 });
  }

  return NextResponse.json({
    status: payment.status,
    receiptNumber: payment.mpesa_receipt_number,
    failureReason: payment.failure_reason,
    completedAt: payment.completed_at,
  });
}