"use client";

import { useState } from "react";
import { ChevronRight, Trash2 } from "lucide-react";

import { Animation, ExportFormat } from "@/lib/api";
import { countKeyframes, loopLabels } from "@/lib/format";
import { cn } from "@/lib/utils";
import { ExportMenu } from "@/components/chat/export-menu";
import { Timeline } from "@/components/chat/timeline";

const columns =
  "grid grid-cols-[16px_minmax(0,1fr)_auto] items-center gap-3 px-4 @2xl:grid-cols-[16px_minmax(0,1fr)_64px_64px_80px_64px_120px]";

export function AnimationTable({
  animations,
  formats,
  busy,
  onExport,
  onDelete,
}: {
  animations: Animation[];
  formats: ExportFormat[];
  busy: boolean;
  onExport: (name: string, format: string) => void;
  onDelete: (name: string) => void;
}) {
  const [open, setOpen] = useState<string | null>(null);
  const [confirming, setConfirming] = useState<string | null>(null);

  return (
    <div className="@container">
      <div className={`${columns} h-8 text-[12.5px] text-muted`}>
        <span />
        <span>Name</span>
        <span className="hidden text-right @2xl:block">Length</span>
        <span className="hidden text-right @2xl:block">Bones</span>
        <span className="hidden text-right @2xl:block">Keyframes</span>
        <span className="hidden @2xl:block">Playback</span>
      </div>

      <ul>
        {animations.map((animation) => {
          const expanded = open === animation.name;

          return (
            <li key={animation.name} className="group/item">
              <div
                className={`${columns} relative h-12 text-[13px] transition-colors hover:bg-surface-sunken ${expanded ? "" : "group-last/item:rounded-b-md"}`}
              >
                <ChevronRight
                  size={14}
                  className={cn("text-muted transition-transform", expanded && "rotate-90")}
                />

                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setOpen(expanded ? null : animation.name)}
                  className="truncate text-left font-medium outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-accent focus-visible:after:ring-inset"
                >
                  {animation.name}
                </button>

                <span className="hidden text-right tabular-nums text-muted @2xl:block">
                  {animation.length.toFixed(2)}s
                </span>
                <span className="hidden text-right tabular-nums text-muted @2xl:block">
                  {Object.keys(animation.bones).length}
                </span>
                <span className="hidden text-right tabular-nums text-muted @2xl:block">
                  {countKeyframes(animation)}
                </span>
                <span className="hidden text-muted @2xl:block">{loopLabels[animation.loop]}</span>

                <span className="relative z-10 flex items-center justify-end gap-1">
                  <ExportMenu
                    formats={formats}
                    align="end"
                    side="bottom"
                    disabled={busy}
                    onExport={(format) => onExport(animation.name, format)}
                  />

                  <button
                    type="button"
                    disabled={busy}
                    aria-label={
                      confirming === animation.name
                        ? `Confirm deleting ${animation.name}`
                        : `Delete ${animation.name}`
                    }
                    onBlur={() => setConfirming(null)}
                    onClick={() => {
                      if (confirming !== animation.name) {
                        setConfirming(animation.name);

                        return;
                      }

                      onDelete(animation.name);
                    }}
                    className={cn(
                      "flex h-7 items-center rounded-lg px-1.5 text-[12px] transition-colors disabled:opacity-50",
                      confirming === animation.name
                        ? "bg-bad/15 text-bad"
                        : "text-muted hover:bg-bad/10 hover:text-bad",
                    )}
                  >
                    {confirming === animation.name ? "Delete?" : <Trash2 size={14} />}
                  </button>
                </span>
              </div>

              {expanded ? (
                <div className="px-4 pb-5 pt-1 group-last/item:rounded-b-md">
                  <Timeline animation={animation} />
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
