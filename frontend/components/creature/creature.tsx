"use client";

import { useEffect, useMemo, useRef } from "react";
import { type MotionValue, useMotionValue, useReducedMotion } from "motion/react";

import { Animation, Rig } from "@/lib/api";
import { Shot, View, loadSprite, measure, mixBounds, paint, turns } from "@/lib/sprite";
import { cn } from "@/lib/utils";

const MAX_DENSITY = 2;
const BLEND_MS = 280;

// The model drawn flat from its own textures. It glides from one animation or view to the next. `time` is shared with whoever shows the playhead.
export function Creature({
  rig,
  animation = null,
  view = "front",
  playing = false,
  time,
  onEnd,
  className,
}: {
  rig: Rig;
  animation?: Animation | null;
  view?: View;
  playing?: boolean;
  time?: MotionValue<number>;
  onEnd?: () => void;
  className?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const own = useMotionValue(0);
  const clock = time ?? own;
  const ended = useRef(onEnd);
  const shown = useRef<Shot | null>(null);
  const reduced = useReducedMotion();
  const bounds = useMemo(() => measure(rig, animation, view), [animation, rig, view]);

  useEffect(() => {
    ended.current = onEnd;
  }, [onEnd]);

  useEffect(() => {
    const target = canvas.current;
    const context = target?.getContext("2d");

    if (!target || !context) {
      return;
    }

    let draw = () => {};
    let alive = true;
    let frame = 0;

    const previous = reduced ? null : shown.current;
    const start = performance.now();

    async function prepare() {
      const sprite = await loadSprite(rig);

      if (!alive || !context) {
        return;
      }

      draw = () => {
        const progress = previous ? Math.min(1, (performance.now() - start) / BLEND_MS) : 1;
        const weight = 1 - (1 - progress) ** 3;
        const goal = turns[view];

        shown.current = {
          animation,
          time: clock.get(),
          turn: previous ? previous.turn + (goal - previous.turn) * weight : goal,
          bounds: previous ? mixBounds(previous.bounds, bounds, weight) : bounds,
          from: previous ?? undefined,
          weight,
        };
        paint(context, sprite, shown.current);
      };

      function blend() {
        draw();

        if (performance.now() - start < BLEND_MS) {
          frame = requestAnimationFrame(blend);

          return;
        }

        draw();
      }

      blend();
    }

    const resize = new ResizeObserver(([entry]) => {
      const density = Math.min(window.devicePixelRatio, MAX_DENSITY);

      target.width = Math.max(1, Math.round(entry.contentRect.width * density));
      target.height = Math.max(1, Math.round(entry.contentRect.height * density));
      draw();
    });

    prepare();
    resize.observe(target);

    const stop = clock.on("change", () => draw());

    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      resize.disconnect();
      stop();
    };
  }, [animation, bounds, clock, reduced, rig, view]);

  useEffect(() => {
    if (!playing || !animation || !canvas.current) {
      return;
    }

    const { length, loop } = animation;
    let frame = 0;
    let last = 0;
    let visible = true;

    const watch = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });

    function tick(now: number) {
      const step = last ? Math.min((now - last) / 1000, 0.1) : 0;

      last = now;
      frame = requestAnimationFrame(tick);

      if (!visible) {
        return;
      }

      const next = clock.get() + step;

      if (next < length) {
        clock.set(next);

        return;
      }

      if (loop === "loop") {
        clock.set(next % Math.max(length, 0.01));

        return;
      }

      clock.set(length);
      cancelAnimationFrame(frame);
      ended.current?.();
    }

    watch.observe(canvas.current);
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
    };
  }, [animation, clock, playing]);

  return <canvas ref={canvas} aria-hidden="true" className={cn("block h-full w-full", className)} />;
}
