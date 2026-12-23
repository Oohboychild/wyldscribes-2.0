import { NextResponse, type NextRequest } from "next/server";
import { queryStkStatus } from "@/lib/payments/daraja";

/**
 * Temporary test endpoint. Delete before production.
 * Lets you manually trigger a status check for a CheckoutRequestID.
 */
export async function GET(request: NextRequest) {
  const checkoutRequestId = request.nextUrl.searchParams.get("checkoutRequestId");
  if (!checkoutRequestId) {
    return NextResponse.json({ error: "Missing checkoutRequestId" }, { status: 400 });
  }

  try {
    const result = await queryStkStatus(checkoutRequestId);
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Query failed" },
      { status: 500 }
    );
  }
}