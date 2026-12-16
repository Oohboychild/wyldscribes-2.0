import { createClient } from "@/lib/supabase/server";

export async function getPaymentStatus(paymentId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("payments")
    .select("id, status, mpesa_receipt_number, failure_reason, completed_at")
    .eq("id", paymentId)
    .single();
  return data;
}

export async function hasPurchased(articleId: string): Promise<boolean> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return false;

  const { data } = await supabase
    .from("article_purchases")
    .select("id")
    .eq("user_id", user.id)
    .eq("article_id", articleId)
    .maybeSingle();

  return Boolean(data);
}