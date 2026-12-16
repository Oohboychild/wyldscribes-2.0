"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { initiatePurchaseAction } from "@/lib/payments/actions";
import { PaymentStatus } from "./PaymentStatus";

interface PurchaseButtonProps {
  articleId: string;
  priceKes: number;
}

export function PurchaseButton({ articleId, priceKes }: PurchaseButtonProps) {
  const [phone, setPhone] = useState("");
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [payment, setPayment] = useState<{
    paymentId: string;
    checkoutRequestId: string;
    message: string;
  } | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!phone.trim()) {
      setError("Enter your M-Pesa phone number");
      return;
    }

    startTransition(async () => {
      const result = await initiatePurchaseAction(articleId, phone.trim());
      if (result.success) {
        setPayment({
          paymentId: result.paymentId,
          checkoutRequestId: result.checkoutRequestId,
          message: result.message,
        });
      } else {
        setError(result.error);
      }
    });
  }

  // After payment initiated, show status poller
  if (payment) {
    return (
      <PaymentStatus
        paymentId={payment.paymentId}
        initialMessage={payment.message}
      />
    );
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-md mx-auto space-y-4">
      <div>
        <Label htmlFor="mpesa-phone">M-Pesa phone number</Label>
        <Input
          id="mpesa-phone"
          type="tel"
          placeholder="0712345678"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          disabled={isPending}
          autoComplete="tel"
        />
        <p className="text-xs text-ink-subtle mt-1.5">
          You will receive a payment prompt on your phone.
        </p>
      </div>

      {error && (
        <div className="rounded-md border border-danger/30 bg-danger/5 px-3 py-2">
          <p className="text-sm text-danger">{error}</p>
        </div>
      )}

      <Button type="submit" size="lg" className="w-full" disabled={isPending}>
        {isPending ? "Sending prompt..." : `Pay KES ${priceKes.toFixed(0)}`}
      </Button>

      <p className="text-xs text-ink-subtle text-center">
        One-time payment · Secure M-Pesa STK Push
      </p>
    </form>
  );
}