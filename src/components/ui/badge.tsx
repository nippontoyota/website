import * as React from "react";
import { cn } from "@/lib/utils";

type BadgeVariant = "default" | "secondary" | "accent" | "outline";

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  default: "bg-zinc-900 text-white border-transparent",
  secondary: "bg-zinc-100 text-zinc-700 border-transparent",
  accent: "bg-rose-50 text-[#d41224] border-rose-200/70",
  outline: "bg-white text-zinc-600 border-zinc-200/90",
};

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export function Badge({ className, variant = "secondary", ...props }: BadgeProps) {
  return (
    <span
      data-slot="badge"
      className={cn(
        "inline-flex items-center gap-1 rounded-lg border px-2.5 py-0.5 text-[11px] font-medium tracking-tight transition-colors",
        VARIANT_CLASSES[variant],
        className
      )}
      {...props}
    />
  );
}
