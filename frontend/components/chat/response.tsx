"use client";

import { useState } from "react";
import { type MotionValue, motion, useReducedMotion } from "motion/react";
import { ChevronDown, TriangleAlert } from "lucide-react";

import { ExportFormat } from "@/lib/api";
import { countKeyframes, describe, plural } from "@/lib/format";
import { ChatMessage } from "@/lib/use-workspace";
import { cn } from "@/lib/utils";
import { Clip } from "@/components/chat/clip";
import { ExportMenu } from "@/components/chat/export-menu";
import { Spoken } from "@/components/chat/spoken";
import { Timeline } from "@/components/chat/timeline";

const PRACTICE = "practice";

type Result = Extract<ChatMessage, { kind: "result" }>;

export function Response({
  message,
  formats,
  active,
  time,
  onPlay,
  onExport,
}: {
  message: Result;
  formats: ExportFormat[];
  active: boolean;
  time: MotionValue<number>;
  onPlay: () => void;
  onExport: (format: string) => void;
}) {
  const { animation, warnings, removed, engine } = message;
  const reduced = useReducedMotion();
  const [said, setSaid] = useState(false);
  const [open, setOpen] = useState(false);

  return (
    <div className="grid gap-2.5">
      <Spoken
        id={message.id}
        text={describe(animation)}
        fresh={message.timestamp !== ""}
        onDone={() => setSaid(true)}
      />

      {said ? (
        <motion.div
          initial={reduced || !message.timestamp ? false : { opacity: 0, y: 10, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: "spring", duration: 0.45, bounce: 0.25 }}
          className={cn(
            "rounded-md bg-surface-raised p-1.5",
            active && "ring-1 ring-inset ring-line-strong",
          )}
        >
          <Clip animation={animation} active={active} time={time} onPlay={onPlay} />

          <div className="flex items-center gap-1 pl-2 pt-1.5">
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13.5px] font-semibold capitalize">
                {animation.name.replaceAll("_", " ")}
              </p>

              <button
                type="button"
                aria-expanded={open}
                onClick={() => setOpen(!open)}
                className="flex items-center gap-1 text-[12.5px] text-muted transition-colors hover:text-body"
              >
                {plural(countKeyframes(animation), "keyframe")}
                <ChevronDown
                  size={13}
                  className={cn("transition-transform", open && "rotate-180")}
                />
              </button>
            </div>

            <ExportMenu formats={formats} align="end" onExport={onExport} />
          </div>

          {open ? (
            <div className="px-1 pb-1 pt-3">
              <Timeline animation={animation} time={active ? time : undefined} />

              {removed > 0 ? (
                <p className="pt-2 text-[12.5px] text-muted">
                  {plural(removed, "spare keyframe")} removed.
                </p>
              ) : null}
            </div>
          ) : null}
        </motion.div>
      ) : null}

      {said && engine === PRACTICE ? (
        <p className="text-[12.5px] text-muted">Practice move from a preset, not written by AI.</p>
      ) : null}

      {said && warnings.length > 0 ? (
        <ul className="grid gap-1 text-[12.5px] text-muted">
          {warnings.map((issue) => (
            <li key={issue.path + issue.message} className="flex gap-2">
              <TriangleAlert size={14} className="mt-0.5 shrink-0" />
              <span className="first-letter:uppercase">{issue.message}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
