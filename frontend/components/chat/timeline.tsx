"use client";

import { type MotionValue, motion, useMotionValue, useTransform } from "motion/react";

import { Animation, Track } from "@/lib/api";
import { cn } from "@/lib/utils";

// Told apart by shape, since the palette has no hues.
const channels: Array<{ key: keyof Track; label: string; mark: string }> = [
  { key: "rotation", label: "Turn", mark: "rotate-45 rounded-[1.5px] bg-body" },
  { key: "position", label: "Move", mark: "rounded-full bg-muted" },
  { key: "scale", label: "Scale", mark: "rounded-[1px] ring-2 ring-inset ring-body" },
];

function format(value: number) {
  return Number.isInteger(value) ? value.toString() : value.toFixed(2);
}

export function Timeline({
  animation,
  time,
}: {
  animation: Animation;
  time?: MotionValue<number>;
}) {
  const still = useMotionValue(0);
  const length = Math.max(animation.length, 0.001);
  const left = useTransform(time ?? still, (value) => `${Math.min(100, (value / length) * 100)}%`);

  return (
    <div className="grid gap-1">
      {Object.entries(animation.bones).flatMap(([bone, track]) =>
        channels.map(({ key, label, mark }) => {
          const frames = track[key];

          if (!frames?.length) {
            return null;
          }

          return (
            <div key={`${bone}-${key}`} className="flex items-center gap-2 text-[12px]">
              <span className="w-[68px] shrink-0 truncate">{bone.replaceAll("_", " ")}</span>
              <span className="w-9 shrink-0 text-muted">{label}</span>

              <div className="flex h-7 min-w-0 flex-1 rounded-xs bg-surface-sunken px-2">
                <div className="relative flex-1">
                  {time ? (
                    <motion.span
                      style={{ left }}
                      className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-line-strong"
                    />
                  ) : null}

                  {frames.map((frame, index) => (
                    <span
                      key={`${frame.time}-${index}`}
                      title={`${frame.time}s: ${frame.value.map(format).join(", ")}`}
                      style={{ left: `${Math.min(100, (frame.time / length) * 100)}%` }}
                      className={cn(
                        "absolute top-1/2 size-2 -translate-x-1/2 -translate-y-1/2",
                        mark,
                      )}
                    />
                  ))}
                </div>
              </div>
            </div>
          );
        }),
      )}

      <div className="flex justify-between pl-[120px] pr-1 text-[12px] tabular-nums text-muted">
        <span>0s</span>
        <span>{Number(animation.length.toFixed(2))}s</span>
      </div>
    </div>
  );
}
