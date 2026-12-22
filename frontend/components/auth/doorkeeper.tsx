"use client";

import { useEffect, useMemo, useState } from "react";
import { useReducedMotion } from "motion/react";

import { Rig, api } from "@/lib/api";
import { examples } from "@/lib/examples";
import { Mood, moods, thinking } from "@/lib/reactions";
import { Creature } from "@/components/creature/creature";

// A creature that stands on the form and reacts to it.
export function Doorkeeper({ mood }: { mood: Mood }) {
  const reduced = useReducedMotion();
  const [rig, setRig] = useState<Rig | null>(null);
  const thought = useMemo(() => (rig ? thinking(rig) : null), [rig]);

  useEffect(() => {
    const example = examples[Math.floor(Math.random() * examples.length)];

    api
      .exampleRig(example.id)
      .then(setRig)
      .catch(() => {});
  }, []);

  return (
    <div className="h-44 w-60">
      {rig ? (
        <Creature
          rig={rig}
          animation={mood === "thinking" ? thought : moods[mood]}
          playing={!reduced}
        />
      ) : null}
    </div>
  );
}
