"use client";

import { DragEvent, useEffect, useState } from "react";

import { exampleNames, examples } from "@/lib/examples";
import { useShell } from "@/lib/shell-context";
import { exampleSource, projectSource } from "@/lib/use-creature";
import { useImport } from "@/lib/use-import";
import { useOpen } from "@/lib/use-open";
import { useWorkspaceContext } from "@/lib/workspace-context";
import { cn } from "@/lib/utils";
import { Composer } from "@/components/chat/composer";
import { PixelWaves } from "@/components/creature/pixel-waves";
import { CreaturePicker } from "@/components/home/creature-picker";
import { Greeting } from "@/components/home/greeting";
import { Workbench } from "@/components/shell/workbench";

export default function Page() {
  const { projects, loaded, busy, reset } = useWorkspaceContext();
  const { draft, setDraft } = useShell();
  const importFiles = useImport();
  const open = useOpen();
  const [chosen, setChosen] = useState<string | null>(null);
  const [over, setOver] = useState(false);

  const models = projects.map(projectSource);
  const spare = examples
    .filter((item) => !projects.some((project) => project.name === item.name))
    .map(exampleSource);
  const sources = [...models, ...spare];
  const source = sources.find((item) => item.id === chosen) ?? sources[0];

  useEffect(() => {
    reset();
  }, [reset]);

  function drop(event: DragEvent<HTMLElement>) {
    event.preventDefault();
    setOver(false);

    if (busy) {
      return;
    }

    importFiles(Array.from(event.dataTransfer.files));
  }

  return (
    <Workbench backdrop={<PixelWaves />}>
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setOver(true);
        }}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
            setOver(false);
          }
        }}
        onDrop={drop}
        className={cn(
          "min-h-0 flex-1 overflow-y-auto rounded-lg",
          over && "ring-2 ring-inset ring-accent",
        )}
      >
        {loaded && source ? (
          <div className="mx-auto flex min-h-full w-full max-w-2xl flex-col justify-center gap-8 px-5 pb-24 pt-4">
            <Greeting />

            <Composer
              value={draft}
              modelName={source.name}
              taken={source.kind === "project" ? source.project.animations : exampleNames}
              onValueChange={setDraft}
              disabled={busy}
              busy={busy}
              onGenerate={(params) => open(source, params)}
            >
              <CreaturePicker
                sources={sources}
                selected={source}
                disabled={busy}
                onSelect={setChosen}
              />
            </Composer>
          </div>
        ) : null}
      </div>
    </Workbench>
  );
}
