"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface SegmentedTabOption<T extends string> {
  value: T;
  label: string;
}

interface SegmentedTabsProps<T extends string> {
  options: SegmentedTabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  layoutId: string;
  theme?: "light" | "dark";
  className?: string;
  itemClassName?: string;
}

export function SegmentedTabs<T extends string>({
  options,
  value,
  onChange,
  layoutId,
  theme = "light",
  className,
  itemClassName,
}: SegmentedTabsProps<T>) {
  const isDark = theme === "dark";

  return (
    <div
      role="tablist"
      className={cn(
        "inline-flex items-center rounded-xl p-1",
        isDark
          ? "bg-[#222227] border border-zinc-700/80"
          : "bg-[#f4f4f6] ring-1 ring-black/[0.04]",
        className
      )}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(option.value)}
            className={cn(
              "relative z-10 px-4 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer select-none",
              isDark
                ? active
                  ? "text-[#18181b]"
                  : "text-zinc-300 hover:text-white"
                : active
                ? "text-[#18181b]"
                : "text-zinc-700 hover:text-zinc-950",
              itemClassName
            )}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: "spring", stiffness: 460, damping: 36 }}
                className={cn(
                  "absolute inset-0 -z-10 rounded-lg",
                  isDark
                    ? "bg-white shadow-xs"
                    : "bg-white shadow-[0_1px_4px_rgba(15,23,42,0.09)] ring-1 ring-black/[0.04]"
                )}
              />
            )}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
