/**
 * Safaricom Daraja API client.
 * Docs: https://developer.safaricom.co.ke/
 */

const BASE_URL =
  process.env.MPESA_ENVIRONMENT === "production"
    ? "https://api.safaricom.co.ke"
    : "https://sandbox.safaricom.co.ke";

const CONSUMER_KEY = process.env.MPESA_CONSUMER_KEY!;
const CONSUMER_SECRET = process.env.MPESA_CONSUMER_SECRET!;
const SHORTCODE = process.env.MPESA_SHORTCODE!;
const PASSKEY = process.env.MPESA_PASSKEY!;
const CALLBACK_URL = process.env.MPESA_CALLBACK_URL!;

/**
 * Get OAuth access token. Valid for ~1 hour.
 * Should be cached in production; for MVP we fetch per request.
 */
export async function getAccessToken(): Promise<string> {
  const auth = Buffer.from(`${CONSUMER_KEY}:${CONSUMER_SECRET}`).toString("base64");

  const response = await fetch(`${BASE_URL}/oauth/v1/generate?grant_type=client_credentials`, {
    method: "GET",
    headers: {
      Authorization: `Basic ${auth}`,
    },
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Daraja auth failed (${response.status}): ${text}`);
  }

  const data = await response.json();
  return data.access_token as string;
}

export interface StkPushResult {
  MerchantRequestID: string;
  CheckoutRequestID: string;
  ResponseCode: string;
  ResponseDescription: string;
  CustomerMessage: string;
}

/**
 * Initiate an STK Push (Lipa Na M-Pesa Online) payment prompt.
 * The user will receive a PIN prompt on their phone.
 */
export async function initiateStkPush(params: {
  phone: string;        // 254XXXXXXXXX
  amount: number;       // whole KES (integer)
  accountReference: string;  // shown to user on the prompt, e.g. "WyldScribes"
  description: string;  // e.g. "Article purchase"
}): Promise<StkPushResult> {
  const token = await getAccessToken();

  // Timestamp: YYYYMMDDHHmmss
  const now = new Date();
  const timestamp =
    now.getFullYear().toString() +
    String(now.getMonth() + 1).padStart(2, "0") +
    String(now.getDate()).padStart(2, "0") +
    String(now.getHours()).padStart(2, "0") +
    String(now.getMinutes()).padStart(2, "0") +
    String(now.getSeconds()).padStart(2, "0");

  // Password: base64(shortcode + passkey + timestamp)
  const password = Buffer.from(`${SHORTCODE}${PASSKEY}${timestamp}`).toString("base64");

  const response = await fetch(`${BASE_URL}/mpesa/stkpush/v1/processrequest`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      BusinessShortCode: SHORTCODE,
      Password: password,
      Timestamp: timestamp,
      TransactionType: "CustomerPayBillOnline",
      Amount: Math.round(params.amount), // must be integer
      PartyA: params.phone,
      PartyB: SHORTCODE,
      PhoneNumber: params.phone,
      CallBackURL: CALLBACK_URL,
      AccountReference: params.accountReference,
      TransactionDesc: params.description,
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`STK Push failed (${response.status}): ${text}`);
  }

  return await response.json();
}

export interface StkQueryResult {
  ResponseCode: string;
  ResponseDescription: string;
  MerchantRequestID: string;
  CheckoutRequestID: string;
  ResultCode: string;       // "0" = success, non-zero = failure
  ResultDesc: string;
}

/**
 * Query the real status of an STK Push.
 * This is what we use to verify callbacks — we don't trust the callback body alone.
 */
export async function queryStkStatus(checkoutRequestId: string): Promise<StkQueryResult> {
  const token = await getAccessToken();

  const now = new Date();
  const timestamp =
    now.getFullYear().toString() +
    String(now.getMonth() + 1).padStart(2, "0") +
    String(now.getDate()).padStart(2, "0") +
    String(now.getHours()).padStart(2, "0") +
    String(now.getMinutes()).padStart(2, "0") +
    String(now.getSeconds()).padStart(2, "0");

  const password = Buffer.from(`${SHORTCODE}${PASSKEY}${timestamp}`).toString("base64");

  const response = await fetch(`${BASE_URL}/mpesa/stkpushquery/v1/query`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      BusinessShortCode: SHORTCODE,
      Password: password,
      Timestamp: timestamp,
      CheckoutRequestID: checkoutRequestId,
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`STK query failed (${response.status}): ${text}`);
  }

  return await response.json();
}