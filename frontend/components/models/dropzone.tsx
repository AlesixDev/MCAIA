"use client";

import { DragEvent, useRef, useState } from "react";
import { Upload } from "lucide-react";

import { acceptedFiles, useImport } from "@/lib/use-import";
import { useWorkspaceContext } from "@/lib/workspace-context";
import { cn } from "@/lib/utils";

export function Dropzone({ className }: { className?: string }) {
  const { busy } = useWorkspaceContext();
  const importFiles = useImport();
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);

  function drop(event: DragEvent<HTMLButtonElement>) {
    event.preventDefault();
    setOver(false);
    importFiles(Array.from(event.dataTransfer.files));
  }

  return (
    <>
      <button
        type="button"
        disabled={busy}
        onClick={() => input.current?.click()}
        onDragOver={(event) => {
          event.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={drop}
        className={cn(
          "flex w-full flex-col items-center justify-center gap-1 rounded-lg bg-surface-raised px-6 py-10 text-center transition-colors hover:bg-surface-sunken disabled:opacity-50",
          over && "ring-2 ring-accent",
          className,
        )}
      >
        <Upload size={18} className="mb-2" />
        <span className="text-[14px] font-semibold">Drop your model here</span>
        <span className="text-[13px] text-muted">
          or click to pick a .bbmodel, .gltf, .glb or .obj
        </span>
      </button>

      <input
        ref={input}
        type="file"
        multiple
        accept={acceptedFiles}
        className="hidden"
        onChange={(event) => {
          importFiles(Array.from(event.target.files ?? []));
          event.target.value = "";
        }}
      />
    </>
  );
}
