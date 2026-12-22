"use client";

import { useState } from "react";
import { RotateCw } from "lucide-react";

import { useWorkspaceContext } from "@/lib/workspace-context";
import { cn } from "@/lib/utils";

export function EngineStatus() {
  const { health, checkEngine } = useWorkspaceContext();
  const [checking, setChecking] = useState(false);

  if (health === undefined) {
    return null;
  }

  const model = health?.engine.replace(/^ollama:/, "");
  const ready = health?.status === "ready";

  async function check() {
    setChecking(true);
    await checkEngine();
    setChecking(false);
  }

  return (
    <div className="rounded-md bg-surface-raised px-3.5 py-3 text-[12.5px]">
      <div className="flex items-center gap-2">
        <p className="min-w-0 flex-1 truncate font-medium">
          {ready ? "Ollama is ready" : health ? "Ollama is not ready" : "Backend is offline"}
        </p>

        <button
          type="button"
          disabled={checking}
          onClick={check}
          aria-label="Check again"
          title="Check again"
          className="rounded-md p-1 text-muted transition-colors hover:bg-surface-sunken hover:text-body"
        >
          <RotateCw size={13} className={cn(checking && "animate-spin")} />
        </button>
      </div>

      {ready ? <p className="truncate text-muted">{model}</p> : null}

      {health && !ready ? (
        <>
          <p className="mt-0.5 text-muted">The chat uses practice moves for now. For real AI, start Ollama and run:</p>
          <code className="mt-2 block select-all break-all rounded-xs bg-surface-sunken px-2 py-1.5 font-mono text-[11.5px]">
            ollama pull {model}
          </code>
        </>
      ) : null}

      {health ? null : <p className="mt-0.5 text-muted">Start the MCAIA server and check again.</p>}
    </div>
  );
}
