"use client";

import { type MotionValue, motion, useReducedMotion } from "motion/react";

import { ExportFormat } from "@/lib/api";
import { ChatMessage } from "@/lib/use-workspace";
import AIConversation from "@/components/smoothui/ai-conversation";
import AIMessage from "@/components/smoothui/ai-message";
import { Generating } from "@/components/chat/generating";
import { Response } from "@/components/chat/response";

function Failure({ message }: { message: Extract<ChatMessage, { kind: "error" }> }) {
  return (
    <div className="rounded-md bg-bad/10 px-4 py-3 text-[13.5px] text-bad">
      <p className="first-letter:uppercase">{message.text}.</p>

      {message.details?.length ? (
        <ul className="mt-1.5 grid gap-0.5 text-[12.5px]">
          {message.details.map((issue) => (
            <li key={issue.path + issue.message}>{issue.message}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

export function Thread({
  messages,
  formats,
  busy,
  selected,
  time,
  onPlay,
  onExport,
}: {
  messages: ChatMessage[];
  formats: ExportFormat[];
  busy: boolean;
  selected: string | null;
  time: MotionValue<number>;
  onPlay: (name: string) => void;
  onExport: (name: string, format: string) => void;
}) {
  const reduced = useReducedMotion();

  function body(message: ChatMessage) {
    if (message.kind === "user") {
      return (
        <AIMessage from="user" timestamp={message.timestamp}>
          {message.text}
        </AIMessage>
      );
    }

    if (message.kind === "system") {
      return <p className="text-center text-[12.5px] text-muted">{message.text}</p>;
    }

    if (message.kind === "error") {
      return <Failure message={message} />;
    }

    return (
      <Response
        message={message}
        formats={formats}
        active={selected === message.animation.name}
        time={time}
        onPlay={() => onPlay(message.animation.name)}
        onExport={(format) => onExport(message.animation.name, format)}
      />
    );
  }

  return (
    <AIConversation className="flex-1" contentKey={messages.length + (busy ? 1 : 0)}>
      <div className="flex w-full flex-col gap-5 px-4 pb-6 pt-2">
        {messages.map((message) => (
          <motion.div
            key={message.id}
            initial={
              reduced || !message.timestamp
                ? false
                : { opacity: 0, y: 14, scale: message.kind === "user" ? 0.92 : 1 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: "spring", duration: 0.45, bounce: 0.3 }}
            className="origin-bottom-right"
          >
            {body(message)}
          </motion.div>
        ))}

        {busy ? (
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            <Generating />
          </motion.div>
        ) : null}
      </div>
    </AIConversation>
  );
}
