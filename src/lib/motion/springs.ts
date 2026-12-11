import type { Transition } from "motion/react";

export const springs = {
  pop: { type: "spring", visualDuration: 0.3, bounce: 0.5 },
  sheet: { type: "spring", visualDuration: 0.35, bounce: 0.15 },
} as const satisfies Record<string, Transition>;
