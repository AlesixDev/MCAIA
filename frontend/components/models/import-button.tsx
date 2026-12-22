"use client";

import { useRef } from "react";
import { Plus } from "lucide-react";

import { acceptedFiles, useImport } from "@/lib/use-import";
import { useWorkspaceContext } from "@/lib/workspace-context";
import { cn } from "@/lib/utils";

export function ImportButton({ className }: { className?: string }) {
  const { busy } = useWorkspaceContext();
  const importFiles = useImport();
  const input = useRef<HTMLInputElement>(null);

  return (
    <>
      <button
        type="button"
        disabled={busy}
        onClick={() => input.current?.click()}
        className={cn(
          "flex h-9 items-center justify-center gap-2 rounded-lg bg-accent px-3.5 text-[13px] font-medium text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-50",
          className,
        )}
      >
        <Plus size={15} />
        Import model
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
