"use client";

import { motion, useReducedMotion } from "motion/react";

const IDLE_SECONDS = 3.6;
const BUSY_SECONDS = 0.9;

// The logo drawn live: a ball and the two outlines it leaves behind, back to front.
const trail = [
  { x: 34, y: 66, stretch: -7 },
  { x: 50, y: 50, stretch: 0 },
  { x: 66, y: 34, stretch: 7 },
];

export function Mark({ busy }: { busy: boolean }) {
  const reduced = useReducedMotion();

  return (
    <svg viewBox="-8 -8 116 116" aria-hidden="true" className="mx-auto mb-3 size-20">
      {trail.map(({ x, y, stretch }, index) => (
        <motion.g
          key={index}
          initial={reduced ? false : { opacity: 0 }}
          animate={reduced ? undefined : { opacity: 1, x: [0, stretch, 0], y: [0, -stretch, 0] }}
          transition={{
            duration: busy ? BUSY_SECONDS : IDLE_SECONDS,
            repeat: Infinity,
            ease: "easeInOut",
            opacity: { duration: 0.4, delay: index * 0.12 },
          }}
        >
          <circle
            cx={x}
            cy={y}
            r={26}
            strokeWidth={8}
            className={
              index === trail.length - 1
                ? "fill-body stroke-body"
                : "fill-surface-raised stroke-body"
            }
          />
        </motion.g>
      ))}
    </svg>
  );
}
