"use client";

import { useEffect, useMemo, useState } from "react";
import { type MotionValue, motion, useMotionValue, useReducedMotion } from "motion/react";
import { Pause, Play } from "lucide-react";

import { Animation, Rig } from "@/lib/api";
import { thinking } from "@/lib/reactions";
import { View, bestView } from "@/lib/sprite";
import { cn } from "@/lib/utils";
import { Creature } from "@/components/creature/creature";
import { PixelWaves } from "@/components/creature/pixel-waves";

const views: Array<{ id: View; label: string }> = [
  { id: "front", label: "Front" },
  { id: "angle", label: "Angle" },
  { id: "side", label: "Side" },
];

const ease = { duration: 0.4, ease: [0.16, 1, 0.3, 1] } as const;

// The creature at full size, acting out the selected animation while the chat floats over it.
export function Theater({
  rig,
  animations,
  animation,
  busy,
  time,
  take,
  shared,
  onPlay,
}: {
  rig: Rig;
  animations: Animation[];
  animation: Animation | null;
  busy: boolean;
  time: MotionValue<number>;
  // Changes to play the animation again from the start.
  take: number;
  // Whether the chat takes part of the space.
  shared: boolean;
  onPlay: (name: string) => void;
}) {
  const reduced = useReducedMotion();
  const pondering = useMotionValue(0);
  const thought = useMemo(() => thinking(rig), [rig]);
  const [playing, setPlaying] = useState(true);
  const [choice, setChoice] = useState<{ animation: Animation; view: View } | null>(null);
  const best = animation ? bestView(animation) : "front";
  const view = choice && choice.animation === animation ? choice.view : best;

  useEffect(() => {
    if (!animation) {
      return;
    }

    time.set(0);
    setPlaying(!reduced);
  }, [animation, reduced, take, time]);

  function toggle() {
    if (!playing && animation && time.get() >= animation.length) {
      time.set(0);
    }

    setPlaying(!playing);
  }

  return (
    <div className="absolute inset-0 overflow-hidden rounded-lg bg-surface-raised">
      <PixelWaves focus={shared ? "left" : "centre"} excited={busy} />

      <motion.div
        layout={!reduced}
        transition={ease}
        className={cn(
          "absolute inset-x-0 top-0",
          shared ? "bottom-[64%] @3xl:bottom-0 @3xl:right-[416px]" : "bottom-0",
        )}
      >
        <div className="absolute inset-x-6 bottom-16 top-14 @3xl:inset-x-10 @3xl:bottom-24 @3xl:top-16">
          <Creature
            rig={rig}
            animation={busy ? thought : animation}
            view={busy ? "front" : view}
            playing={busy ? !reduced : playing}
            time={busy ? pondering : time}
            onEnd={() => setPlaying(false)}
          />
        </div>

        {animation ? (
          <>
            <div className="absolute left-3 top-3 flex gap-0.5 rounded-lg bg-surface/90 p-1 backdrop-blur-xl">
              {views.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={view === item.id}
                  onClick={() => setChoice({ animation, view: item.id })}
                  className={cn(
                    "h-7 rounded-md px-3 text-[12.5px] transition-colors",
                    view === item.id ? "bg-surface-sunken text-body" : "text-muted hover:text-body",
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="absolute inset-x-3 bottom-2 flex justify-center @3xl:bottom-5">
              <div className="flex min-w-0 items-center gap-1 rounded-xl bg-surface/90 p-1.5 shadow-panel ring-1 ring-line backdrop-blur-xl">
                <button
                  type="button"
                  disabled={busy}
                  onClick={toggle}
                  aria-label={playing ? "Pause" : "Play"}
                  className="mr-1 grid size-9 shrink-0 place-items-center rounded-full bg-accent text-accent-foreground transition-transform active:scale-95 disabled:opacity-50"
                >
                  {playing ? <Pause size={15} /> : <Play size={15} className="ml-0.5" />}
                </button>

                <ul className="flex min-w-0 gap-1 overflow-x-auto [scrollbar-width:none]">
                  {animations.map((item) => {
                    const active = item.name === animation.name;

                    return (
                      <li key={item.name} className="shrink-0">
                        <button
                          type="button"
                          aria-pressed={active}
                          disabled={busy}
                          onClick={() => onPlay(item.name)}
                          className={cn(
                            "relative h-9 rounded-lg px-3.5 text-[13.5px] capitalize transition-colors disabled:opacity-50",
                            active ? "font-medium text-body" : "text-muted hover:text-body",
                          )}
                        >
                          {active ? (
                            <motion.span
                              layoutId="playing"
                              transition={ease}
                              className="absolute inset-0 rounded-lg bg-line"
                            />
                          ) : null}

                          <span className="relative">{item.name.replaceAll("_", " ")}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </>
        ) : null}
      </motion.div>
    </div>
  );
}
