"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";

import LatticeLoader, {
  type LatticeGrid,
  type LatticePatternName,
} from "@/components/reactbits/lattice-loader";

// The pixels move a little like what the line talks about.
const greetings: Array<{ text: string; pattern: LatticePatternName; grid: LatticeGrid }> = [
  { text: "What are we animating today?", pattern: "ripple", grid: 3 },
  { text: "Who’s dancing first?", pattern: "spin", grid: 4 },
  { text: "Shall we teach someone to walk?", pattern: "snake", grid: 3 },
  { text: "Who needs a better punch?", pattern: "arrow", grid: 3 },
  { text: "Somebody wave back!", pattern: "sweep", grid: 4 },
  { text: "Who’s standing far too still?", pattern: "pulse", grid: 4 },
  { text: "No bones about it, let’s move", pattern: "orbit", grid: 3 },
];

const ICON_SIZE = 64;
const ICON_GAP = 5;
const WORD_DELAY = 0.05;

// Greets with a different line each visit. Pressing the pixels brings the next one.
export function Greeting() {
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(() => Math.floor(Math.random() * greetings.length));
  const { text, pattern, grid } = greetings[index];

  return (
    <div className="grid justify-items-center gap-5 text-center">
      <motion.button
        key={`icon-${index}`}
        type="button"
        aria-label="Another greeting"
        title="Another greeting"
        onClick={() => setIndex((index + 1) % greetings.length)}
        initial={reduced ? false : { scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        whileHover={reduced ? undefined : { scale: 1.08 }}
        whileTap={reduced ? undefined : { scale: 0.9 }}
        transition={{ type: "spring", duration: 0.5, bounce: 0.4 }}
        className="rounded-md p-2 focus-visible:outline-2 focus-visible:outline-accent"
      >
        <span aria-hidden="true" className="block">
          <LatticeLoader
            label=""
            showTimer={false}
            fontSize={0}
            shape="square"
            pattern={pattern}
            grid={grid}
            cellSize={(ICON_SIZE - ICON_GAP * (grid - 1)) / grid}
            gap={ICON_GAP}
            step={120}
            color="rgb(var(--accent))"
          />
        </span>
      </motion.button>

      <h1
        key={`text-${index}`}
        aria-label={text}
        className="text-balance text-[32px] font-bold leading-tight tracking-[-0.03em] sm:text-[38px]"
      >
        {text.split(" ").map((word, position) => (
          <motion.span
            key={position}
            aria-hidden="true"
            initial={reduced ? false : { opacity: 0, y: 14, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.4, delay: position * WORD_DELAY, ease: [0.16, 1, 0.3, 1] }}
            className="inline-block whitespace-pre"
          >
            {`${word} `}
          </motion.span>
        ))}
      </h1>
    </div>
  );
}
