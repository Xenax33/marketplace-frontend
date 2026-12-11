"use client";

import { m } from "motion/react";

export type Flight = {
  imageUrl: string;
  from: DOMRect;
  to: DOMRect;
};

const flyerSize = 72;
const anticipationShare = 0.18;

export function FlyToCart({
  flight,
  onDone,
}: {
  flight: Flight;
  onDone: () => void;
}) {
  const startX = flight.from.left + flight.from.width / 2 - flyerSize / 2;
  const startY = flight.from.top + flight.from.height / 2 - flyerSize / 2;
  const deltaX =
    flight.to.left + flight.to.width / 2 - (startX + flyerSize / 2);
  const deltaY =
    flight.to.top + flight.to.height / 2 - (startY + flyerSize / 2);
  const times = [0, anticipationShare, 1];

  return (
    <m.div
      aria-hidden="true"
      className="pointer-events-none fixed z-[60] rounded-field bg-cover bg-center shadow-[0_12px_32px_-8px_rgb(0_0_0/0.8)] ring-2 ring-sprout"
      style={{
        left: startX,
        top: startY,
        width: flyerSize,
        height: flyerSize,
        backgroundImage: `url("${flight.imageUrl}")`,
      }}
      initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
      animate={{
        x: [0, -deltaX * 0.06, deltaX],
        y: [0, 14, deltaY],
        scale: [1, 0.88, 0.25],
        opacity: [1, 1, 0.7],
      }}
      transition={{
        duration: 0.7,
        times,
        x: { duration: 0.7, times, ease: ["easeOut", "easeIn"] },
        y: { duration: 0.7, times, ease: ["easeOut", "easeOut"] },
      }}
      onAnimationComplete={onDone}
    />
  );
}
