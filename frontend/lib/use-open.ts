"use client";

import { useRouter } from "next/navigation";

import { useShell } from "@/lib/shell-context";
import { Source } from "@/lib/use-creature";
import { GenerateParams } from "@/lib/use-workspace";
import { useWorkspaceContext } from "@/lib/workspace-context";

// Opens the chat of a creature, optionally with a first request already sent.
export function useOpen() {
  const { loadExample } = useWorkspaceContext();
  const { setRequest } = useShell();
  const router = useRouter();

  return async function open(source: Source, params?: GenerateParams) {
    const projectId =
      source.kind === "project" ? source.id : await loadExample(source.example);

    if (!projectId) {
      return;
    }

    if (params) {
      setRequest({ projectId, params });
    }

    router.push(`/p/${projectId}`);
  };
}
