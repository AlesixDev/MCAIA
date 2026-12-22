"use client";

import { motion, useReducedMotion } from "motion/react";
import { MessageCircle, Minus } from "lucide-react";

const spring = { type: "spring", duration: 0.5, bounce: 0.18 } as const;

export function FloatingChat({
  name,
  status,
  open,
  onToggle,
  children,
}: {
  name: string;
  status: string;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  const reduced = useReducedMotion();
  const initial = reduced ? false : { opacity: 0, y: 28, scale: 0.94 };
  const animate = { opacity: 1, y: 0, scale: 1 };

  if (!open) {
    return (
      <motion.button
        key="closed"
        type="button"
        onClick={onToggle}
        initial={initial}
        animate={animate}
        transition={spring}
        className="absolute bottom-4 right-4 flex h-12 items-center gap-2.5 rounded-lg bg-accent px-5 text-[14px] font-medium text-accent-foreground shadow-panel"
      >
        <MessageCircle size={17} />
        Chat
      </motion.button>
    );
  }

  return (
    <motion.section
      key="open"
      aria-label={`Chat with ${name}`}
      initial={initial}
      animate={animate}
      transition={spring}
      className="absolute inset-x-2 bottom-2 top-[36%] flex origin-bottom-right flex-col rounded-xl bg-surface/90 shadow-panel ring-1 ring-line backdrop-blur-xl @3xl:inset-x-auto @3xl:bottom-4 @3xl:right-4 @3xl:top-4 @3xl:w-[400px]"
    >
      <div className="flex items-center gap-3 px-4 pb-3 pt-3.5">
        <div className="min-w-0 flex-1">
          <p className="truncate text-[14.5px] font-semibold">Chat</p>
          <p aria-live="polite" className="truncate text-[12.5px] text-muted">
            {status}
          </p>
        </div>

        <button
          type="button"
          onClick={onToggle}
          aria-label="Minimise chat"
          title="Minimise chat"
          className="rounded-md p-2 text-muted transition-colors hover:bg-surface-sunken hover:text-body"
        >
          <Minus size={16} />
        </button>
      </div>

      {children}
    </motion.section>
  );
}
