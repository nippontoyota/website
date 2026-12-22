import * as React from "react";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "default" | "secondary" | "outline" | "ghost";
type ButtonSize = "sm" | "default" | "lg" | "icon";

const VARIANT_STYLES: Record<ButtonVariant, string> = {
  primary:
    "bg-[#e30a1e] hover:bg-[#c80819] text-white shadow-[0_8px_20px_-6px_rgba(227,10,30,0.38)]",
  default: "bg-zinc-900 hover:bg-zinc-800 text-white shadow-xs",
  secondary: "bg-[#f4f4f6] hover:bg-[#eaecef] text-zinc-900",
  outline: "bg-white hover:bg-zinc-50 text-zinc-900 border border-zinc-200/90 shadow-xs",
  ghost: "bg-transparent hover:bg-zinc-100 text-zinc-600 hover:text-zinc-950",
};

const SIZE_STYLES: Record<ButtonSize, string> = {
  sm: "h-8 px-3.5 text-xs",
  default: "h-10 px-5 text-sm",
  lg: "h-11 px-6 text-sm",
  icon: "h-9 w-9 p-0",
};

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", type = "button", ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      data-slot="button"
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all cursor-pointer disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20",
        VARIANT_STYLES[variant],
        SIZE_STYLES[size],
        className
      )}
      {...props}
    />
  )
);

Button.displayName = "Button";
