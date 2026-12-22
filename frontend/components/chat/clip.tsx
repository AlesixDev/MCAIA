"use client";

import { useMemo } from "react";
import { type MotionValue, motion, useMotionValue, useTransform } from "motion/react";
import { Play } from "lucide-react";

import { Animation } from "@/lib/api";
import { intensity } from "@/lib/intensity";
import { cn } from "@/lib/utils";

const SLICES = 34;

function Bars({ levels, className }: { levels: number[]; className: string }) {
  return (
    <span className="flex h-8 w-full items-center gap-[2px]">
      {levels.map((level, index) => (
        <span
          key={index}
          style={{ height: `${Math.round(level * 100)}%` }}
          className={cn("min-w-0 flex-1 rounded-[1.5px]", className)}
        />
      ))}
    </span>
  );
}

// An animation as a clip: the bars show when it moves the most, and fill up while it plays.
export function Clip({
  animation,
  active,
  time,
  onPlay,
}: {
  animation: Animation;
  active: boolean;
  time: MotionValue<number>;
  onPlay: () => void;
}) {
  const still = useMotionValue(0);
  const levels = useMemo(() => intensity(animation, SLICES), [animation]);
  const clip = useTransform(active ? time : still, (value) => {
    const played = Math.min(1, value / Math.max(animation.length, 0.001));

    return `inset(0 ${100 - played * 100}% 0 0)`;
  });

  return (
    <button
      type="button"
      onClick={onPlay}
      aria-label={`Play ${animation.name}`}
      className="group flex w-full items-center gap-3 rounded-sm p-1.5 text-left transition-colors hover:bg-surface-sunken focus-visible:outline-2 focus-visible:outline-accent"
    >
      <span
        className={cn(
          "grid size-10 shrink-0 place-items-center rounded-full transition-colors",
          active
            ? "bg-accent text-accent-foreground"
            : "bg-surface-sunken group-hover:bg-accent group-hover:text-accent-foreground",
        )}
      >
        <Play size={15} className="ml-0.5" />
      </span>

      <span className="relative block min-w-0 flex-1">
        <Bars levels={levels} className="bg-line-strong" />
        <motion.span style={{ clipPath: clip }} className="absolute inset-0 block">
          <Bars levels={levels} className="bg-body" />
        </motion.span>
      </span>

      <span className="shrink-0 pr-1.5 text-[12.5px] tabular-nums text-muted">
        {Number(animation.length.toFixed(2))}s
      </span>
    </button>
  );
}
