import { cn } from "@/lib/utils";
import type { HTMLAttributes } from "react";

export interface ContainerProps extends HTMLAttributes<HTMLDivElement> {
  size?: "default" | "narrow" | "wide";
}

export function Container({
  className,
  size = "default",
  ...props
}: ContainerProps) {
  return (
    <div
      className={cn(
        "mx-auto w-full px-6",
        size === "default" && "max-w-5xl", // Standard reading width
        size === "narrow" && "max-w-2xl",  // Forms, centered content
        size === "wide" && "max-w-7xl",    // Dashboards, grids
        className
      )}
      {...props}
    />
  );
}