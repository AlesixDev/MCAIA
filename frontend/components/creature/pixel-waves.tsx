"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";

const CELL = 5;
const FRAME_MS = 1000 / 24;
const SPEED = 0.00022;
const EXCITED_SPEED = 0.0011;
// How far the clear spot reaches, and how slowly the pixels come in after it.
const CLEAR = 0.42;
const FADE = 0.55;
const MAX_STEP_MS = 100;
const PHONE_WIDTH = 768;
const PEAK_ALPHA = 36;
const POINTER_RADIUS = 24;

// Ordered dithering: turns smooth waves into a pixel texture.
const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(
  (value) => (value + 0.5) / 16,
);

function wave(x: number, y: number, time: number) {
  const bend = Math.sin(x * 0.021 + time * 2.1) * 9 + Math.sin(x * 0.053 - time * 1.3) * 4;

  return (
    0.5 +
    0.3 * Math.sin((y + bend) * 0.105 - time * 3) +
    0.2 * Math.sin(x * 0.034 + y * 0.05 + time * 1.7)
  );
}

type Focus = "centre" | "left";

// The clear spot of the waves, as fractions of the size. On a phone the chat sits below instead.
function clearing(focus: Focus, phone: boolean) {
  if (focus === "centre") {
    return { x: 0.5, y: 0.46 };
  }

  return phone ? { x: 0.5, y: 0.18 } : { x: 0.32, y: 0.5 };
}

// Slow waves of pixels that leave a clear spot for the content. They hurry while `excited`.
export function PixelWaves({
  focus = "centre",
  excited = false,
}: {
  focus?: Focus;
  excited?: boolean;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const mood = useRef({ focus, excited });

  useEffect(() => {
    mood.current = { focus, excited };
  }, [excited, focus]);

  useEffect(() => {
    const target = canvas.current;
    const context = target?.getContext("2d");

    if (!target || !context) {
      return;
    }

    const pointer = { x: -999, y: -999, force: 0, goal: 0 };
    let frame = 0;
    let last = 0;
    let time = 0;
    let speed = SPEED;
    const spot = clearing(mood.current.focus, window.innerWidth < PHONE_WIDTH);

    function draw() {
      if (!target || !context) {
        return;
      }

      const { width, height } = target;
      const image = context.createImageData(width, height);
      const [red, green, blue] = (getComputedStyle(target).color.match(/[\d.]+/g) ?? []).map(Number);

      pointer.force += (pointer.goal - pointer.force) * 0.12;

      for (let y = 0; y < height; y += 1) {
        for (let x = 0; x < width; x += 1) {
          const fromCentre = Math.hypot((x / width - spot.x) * 1.5, (y / height - spot.y) * 1.7);
          const edge = Math.min(1, Math.max(0, (fromCentre - CLEAR) / FADE));
          const near = Math.max(0, 1 - Math.hypot(x - pointer.x, y - pointer.y) / POINTER_RADIUS);
          const level = wave(x, y, time) * edge + near * near * pointer.force * 0.7;

          if (level <= bayer[(y % 4) * 4 + (x % 4)]) {
            continue;
          }

          const at = (y * width + x) * 4;

          image.data[at] = red;
          image.data[at + 1] = green;
          image.data[at + 2] = blue;
          image.data[at + 3] = PEAK_ALPHA * Math.min(1, 0.35 + level * 0.65);
        }
      }

      context.putImageData(image, 0, 0);
    }

    function tick(now: number) {
      frame = requestAnimationFrame(tick);

      if (now - last < FRAME_MS) {
        return;
      }

      const goal = clearing(mood.current.focus, window.innerWidth < PHONE_WIDTH);

      speed += ((mood.current.excited ? EXCITED_SPEED : SPEED) - speed) * 0.08;
      spot.x += (goal.x - spot.x) * 0.1;
      spot.y += (goal.y - spot.y) * 0.1;
      time += Math.min(now - last, MAX_STEP_MS) * speed;
      last = now;
      draw();
    }

    function follow(event: PointerEvent) {
      const box = target?.getBoundingClientRect();

      if (!box) {
        return;
      }

      pointer.x = (event.clientX - box.left) / CELL;
      pointer.y = (event.clientY - box.top) / CELL;
      pointer.goal = pointer.x >= 0 && pointer.y >= 0 ? 1 : 0;
    }

    const resize = new ResizeObserver(([entry]) => {
      target.width = Math.max(1, Math.ceil(entry.contentRect.width / CELL));
      target.height = Math.max(1, Math.ceil(entry.contentRect.height / CELL));
      draw();
    });

    // The colour comes from the theme, so a still picture repaints when it changes.
    const theme = new MutationObserver(draw);

    resize.observe(target);
    theme.observe(document.documentElement, { attributeFilter: ["class"] });

    if (!reduced) {
      window.addEventListener("pointermove", follow);
      frame = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      theme.disconnect();
      window.removeEventListener("pointermove", follow);
    };
  }, [reduced]);

  return (
    <canvas
      ref={canvas}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full text-body [image-rendering:pixelated]"
    />
  );
}
