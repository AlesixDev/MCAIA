"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { SlidersHorizontal } from "lucide-react";

import { GenerateParams } from "@/lib/use-workspace";
import { LoopMode } from "@/lib/api";
import { cn } from "@/lib/utils";
import { Stepper } from "@/components/ui/stepper";

export type SettingsValue = Pick<GenerateParams, "name" | "duration" | "loop" | "optimize">;

export const defaultSettings: SettingsValue = {
  name: "",
  duration: 1,
  loop: "loop",
  optimize: true,
};

const loops: Array<{ id: LoopMode; label: string }> = [
  { id: "loop", label: "Loop" },
  { id: "once", label: "Once" },
  { id: "hold_on_last_frame", label: "Hold end" },
];

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-[13px] text-muted">{label}</span>
      {children}
    </div>
  );
}

export function Settings({
  value,
  disabled,
  onChange,
}: {
  value: SettingsValue;
  disabled: boolean;
  onChange: (value: SettingsValue) => void;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) {
      return;
    }

    function close(event: MouseEvent) {
      if (!root.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", escape);

    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  function change(patch: Partial<SettingsValue>) {
    onChange({ ...value, ...patch });
  }

  const mode = loops.find((item) => item.id === value.loop)?.label.toLowerCase();

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        disabled={disabled}
        aria-expanded={open}
        aria-label="Animation settings"
        onClick={() => setOpen(!open)}
        className={cn(
          "flex h-9 items-center gap-2 rounded-lg px-3 text-[13px] transition-colors",
          open ? "bg-line text-body" : "text-muted hover:bg-line hover:text-body",
        )}
      >
        <SlidersHorizontal size={15} />
        {[value.name.trim(), `${value.duration.toFixed(1)}s`, mode].filter(Boolean).join(", ")}
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="absolute bottom-[calc(100%+10px)] left-0 z-50 grid w-[304px] max-w-[80vw] gap-3 rounded-md border border-line-strong bg-surface-raised p-4 shadow-panel"
          >
            <Row label="Name">
              <input
                value={value.name}
                aria-label="Animation name"
                placeholder="Automatic"
                onChange={(event) => change({ name: event.target.value })}
                className="h-8 w-40 rounded-lg bg-surface-sunken px-3 text-[13px] outline-none focus:ring-2 focus:ring-accent"
              />
            </Row>

            <Row label="Length">
              <Stepper
                value={value.duration}
                min={0.1}
                max={30}
                step={0.1}
                suffix="s"
                onChange={(duration) => change({ duration })}
              />
            </Row>

            <Row label="At the end">
              <div className="flex rounded-lg bg-surface-sunken p-0.5">
                {loops.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={value.loop === item.id}
                    onClick={() => change({ loop: item.id })}
                    className={cn(
                      "h-7 whitespace-nowrap rounded-md px-2.5 text-[12.5px] transition-colors",
                      value.loop === item.id
                        ? "bg-accent text-accent-foreground"
                        : "text-muted hover:text-body",
                    )}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </Row>

            <Row label="Remove spare keyframes">
              <button
                type="button"
                role="switch"
                aria-checked={value.optimize}
                aria-label="Remove spare keyframes"
                onClick={() => change({ optimize: !value.optimize })}
                className={cn(
                  "flex h-6 w-10 items-center rounded-full p-0.5 transition-colors",
                  value.optimize ? "bg-accent" : "bg-line-strong",
                )}
              >
                <span
                  className={cn(
                    "size-5 rounded-full bg-surface transition-transform",
                    value.optimize && "translate-x-4",
                  )}
                />
              </button>
            </Row>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
