"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";

import AIResponse from "@/components/smoothui/ai-response";

const WORD_MS = 55;
const spoken = new Set<string>();

// Says a reply word by word the first time it is shown, then calls `onDone`.
export function Spoken({
  id,
  text,
  fresh,
  onDone,
}: {
  id: string;
  text: string;
  fresh: boolean;
  onDone: () => void;
}) {
  const reduced = useReducedMotion();
  const words = text.split(" ");
  const [count, setCount] = useState(() =>
    fresh && !reduced && !spoken.has(id) ? 1 : words.length,
  );
  const done = count >= words.length;

  useEffect(() => {
    if (done) {
      spoken.add(id);
      onDone();

      return;
    }

    const timer = setTimeout(() => setCount((current) => current + 1), WORD_MS);

    return () => clearTimeout(timer);
  }, [count, done, id, onDone]);

  return (
    <AIResponse
      className="text-[14.5px]"
      text={words.slice(0, count).join(" ")}
      isStreaming={!done}
    />
  );
}
