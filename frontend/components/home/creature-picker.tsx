"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronDown, Plus } from "lucide-react";

import { Source, useCreature } from "@/lib/use-creature";
import { acceptedFiles, useImport } from "@/lib/use-import";
import { cn } from "@/lib/utils";
import { Portrait } from "@/components/creature/portrait";

const row =
  "flex w-full items-center gap-2.5 rounded-sm p-1.5 text-left text-[13px] transition-colors hover:bg-surface-sunken";

function Face({ source, className }: { source: Source; className: string }) {
  const creature = useCreature(source);

  return <Portrait rig={creature?.rig ?? null} className={className} />;
}

// Chooses who the prompt is for.
export function CreaturePicker({
  sources,
  selected,
  disabled,
  onSelect,
}: {
  sources: Source[];
  selected: Source;
  disabled: boolean;
  onSelect: (id: string) => void;
}) {
  const importFiles = useImport();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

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

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        disabled={disabled}
        aria-expanded={open}
        aria-label={`Animating ${selected.name}`}
        onClick={() => setOpen(!open)}
        className={cn(
          "flex h-9 items-center gap-2 rounded-lg pl-1.5 pr-3 text-[13px] font-medium transition-colors",
          open ? "bg-line" : "hover:bg-line",
        )}
      >
        <Face key={selected.id} source={selected} className="size-7 rounded-xs bg-transparent" />
        <span className="max-w-32 truncate">{selected.name}</span>
        <ChevronDown
          size={14}
          className={cn("text-muted transition-transform", open && "rotate-180")}
        />
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="absolute left-0 top-[calc(100%+10px)] z-50 w-60 rounded-md border border-line-strong bg-surface-raised p-1.5 shadow-panel"
          >
            <ul className="max-h-60 overflow-y-auto">
              {sources.map((source) => (
                <li key={source.id}>
                  <button
                    type="button"
                    aria-pressed={source.id === selected.id}
                    onClick={() => {
                      onSelect(source.id);
                      setOpen(false);
                    }}
                    className={row}
                  >
                    <Face source={source} className="size-8 rounded-xs" />
                    <span className="min-w-0 flex-1 truncate">{source.name}</span>
                    {source.id === selected.id ? <Check size={15} className="mr-1" /> : null}
                  </button>
                </li>
              ))}
            </ul>

            <button type="button" onClick={() => input.current?.click()} className={row}>
              <span className="grid size-8 place-items-center rounded-xs bg-surface-sunken">
                <Plus size={15} />
              </span>
              Add a model
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <input
        ref={input}
        type="file"
        multiple
        accept={acceptedFiles}
        className="hidden"
        onChange={(event) => {
          setOpen(false);
          importFiles(Array.from(event.target.files ?? []));
          event.target.value = "";
        }}
      />
    </div>
  );
}
