"use client";

import React, { useCallback, useRef } from "react";
import { motion, useMotionTemplate, useMotionValue } from "framer-motion";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";

export interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  spotlightSize?: number;
  spotlightColor?: string;
  borderSpotlightColor?: string;
}

export function SpotlightCard({
  children,
  className,
  spotlightSize = 240,
  spotlightColor = "rgba(15, 23, 42, 0.035)",
  borderSpotlightColor = "rgba(227, 10, 30, 0.22)",
  onMouseMove,
  onMouseLeave,
  ...props
}: SpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(-spotlightSize);
  const mouseY = useMotionValue(-spotlightSize);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (cardRef.current) {
        const rect = cardRef.current.getBoundingClientRect();
        mouseX.set(e.clientX - rect.left);
        mouseY.set(e.clientY - rect.top);
      }
      onMouseMove?.(e);
    },
    [mouseX, mouseY, onMouseMove]
  );

  const handleMouseLeave = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      mouseX.set(-spotlightSize);
      mouseY.set(-spotlightSize);
      onMouseLeave?.(e);
    },
    [mouseX, mouseY, spotlightSize, onMouseLeave]
  );

  const surfaceGlow = useMotionTemplate`radial-gradient(${spotlightSize}px circle at ${mouseX}px ${mouseY}px, ${spotlightColor}, transparent 75%)`;
  const borderGlow = useMotionTemplate`radial-gradient(${Math.round(spotlightSize * 0.85)}px circle at ${mouseX}px ${mouseY}px, ${borderSpotlightColor}, transparent 75%)`;

  return (
    <Card
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={cn(
        "group relative overflow-hidden border-zinc-200/80 bg-white transition-all duration-300",
        className
      )}
      {...props}
    >
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: surfaceGlow }}
      />

      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background: borderGlow,
          WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
          WebkitMaskComposite: "xor",
          maskComposite: "exclude",
          padding: "1px",
        }}
      />

      {children}
    </Card>
  );
}
