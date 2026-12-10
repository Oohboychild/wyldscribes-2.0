import { cn } from "@/lib/utils";
import type { HTMLAttributes } from "react";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  hoverable?: boolean;
}

export function Card({ className, hoverable = false, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-[var(--radius-lg)] border border-border bg-canvas-subtle/50",
        hoverable && "transition-colors hover:bg-canvas-subtle cursor-pointer",
        className
      )}
      {...props}
    />
  );
}