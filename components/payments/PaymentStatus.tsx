"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";

interface PaymentStatusProps {
  paymentId: string;
  initialMessage: string;
}

type Status = "pending" | "success" | "failed" | "cancelled" | "timeout";

interface StatusResponse {
  status: Status;
  receiptNumber: string | null;
  failureReason: string | null;
  completedAt: string | null;
}

export function PaymentStatus({
  paymentId,
  initialMessage,
}: PaymentStatusProps) {
  const router = useRouter();
  const [status, setStatus] = useState<Status>("pending");
  const [details, setDetails] = useState<StatusResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pollCount, setPollCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;

    async function poll() {
      try {
        const response = await fetch(`/api/mpesa/status?id=${paymentId}`);
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        const data: StatusResponse = await response.json();

        if (cancelled) return;
        setDetails(data);
        setStatus(data.status);

        if (data.status === "success") {
          setTimeout(() => router.refresh(), 1500);
          return;
        }
        if (data.status !== "pending") {
          return;
        }

        setPollCount((c) => c + 1);
        if (pollCount < 30) {
          timer = setTimeout(poll, 3000);
        }
      } catch (err) {
        if (cancelled) return;
        setError("Could not check payment status. Please refresh.");
      }
    }

    poll();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [paymentId, pollCount, router]);

  if (status === "success") {
    return (
      <div className="max-w-md mx-auto rounded-[var(--radius-lg)] border border-success/30 bg-success/5 p-6 text-center">
        <p className="text-xs uppercase tracking-[0.15em] text-success font-medium mb-3">
          Payment confirmed
        </p>
        <h3 className="font-display text-2xl font-medium text-ink mb-2">
          You now have access
        </h3>
        {details?.receiptNumber && (
          <p className="text-xs text-ink-subtle mb-4">
            Receipt: {details.receiptNumber}
          </p>
        )}
        <p className="text-sm text-ink-muted mb-4">Reloading the article...</p>
        <Button onClick={() => router.refresh()} size="sm" variant="secondary">
          Reload now
        </Button>
      </div>
    );
  }

  if (status !== "pending") {
    return (
      <div className="max-w-md mx-auto rounded-[var(--radius-lg)] border border-danger/30 bg-danger/5 p-6 text-center">
        <p className="text-xs uppercase tracking-[0.15em] text-danger font-medium mb-3">
          Payment {status}
        </p>
        <h3 className="font-display text-xl font-medium text-ink mb-2">
          {status === "cancelled"
            ? "Payment was cancelled"
            : status === "timeout"
            ? "Payment timed out"
            : "Payment failed"}
        </h3>
        <p className="text-sm text-ink-muted mb-4">
          {details?.failureReason || "Please try again."}
        </p>
        <Button onClick={() => router.refresh()} size="sm">
          Try again
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto rounded-[var(--radius-lg)] border border-border bg-canvas-subtle/50 p-6 text-center">
      <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-accent/10 mb-4">
        <span className="text-2xl">📱</span>
      </div>
      <h3 className="font-display text-xl font-medium text-ink mb-2">
        Check your phone
      </h3>
      <p className="text-sm text-ink-muted mb-4">
        We sent a payment prompt to your phone. Enter your M-Pesa PIN to complete
        the payment.
      </p>
      <p className="text-xs text-ink-subtle">
        {error ??
          "Waiting for confirmation... (this page will update automatically)"}
      </p>
      {pollCount > 10 && (
        <p className="text-xs text-ink-subtle mt-3">
          Taking longer than expected? The prompt may have expired.{" "}
          <button
            type="button"
            onClick={() => router.refresh()}
            className="text-accent hover:underline"
          >
            Try again
          </button>
        </p>
      )}
    </div>
  );
}