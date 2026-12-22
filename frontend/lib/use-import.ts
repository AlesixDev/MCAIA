"use client";

import { useRouter } from "next/navigation";

import { useWorkspaceContext } from "@/lib/workspace-context";

export const acceptedFiles = ".bbmodel,.gltf,.glb,.obj,.json,.mtl,.png,.jpg,.jpeg";

export function useImport() {
  const workspace = useWorkspaceContext();
  const router = useRouter();

  return async function importFiles(files: File[]) {
    const created = await workspace.uploadModel(files);

    if (!created) {
      return;
    }

    router.push(`/p/${created}`);
  };
}
