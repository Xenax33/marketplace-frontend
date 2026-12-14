"use client";

import { m } from "motion/react";

import { springs } from "@/lib/motion/springs";

export function CountBadge({ count }: { count: number }) {
  if (count <= 0) {
    return null;
  }

  return (
    <m.span
      key={count}
      aria-hidden="true"
      initial={{ scale: 0.4 }}
      animate={{ scale: 1 }}
      transition={springs.pop}
      className="absolute top-1 right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs font-semibold text-primary-foreground tabular-nums"
    >
      {count > 99 ? "99+" : count}
    </m.span>
  );
}
