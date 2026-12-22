"use client";

import { plural } from "@/lib/format";
import { useWorkspaceContext } from "@/lib/workspace-context";
import { AnimationTable } from "@/components/project/animation-table";
import { Panel, PanelHeader } from "@/components/ui/panel";

export function Overview({ onDelete }: { onDelete: (name: string) => void }) {
  const workspace = useWorkspaceContext();
  const { animations, projects, projectId } = workspace;
  const notes = projects.find((project) => project.id === projectId)?.notes ?? [];

  return (
    <div className="min-h-0 flex-1 overflow-y-auto p-4">
      <div className="mx-auto grid max-w-[1280px] gap-4">
        {notes.length > 0 ? (
          <Panel className="px-4 py-3 text-[12.5px] text-muted">
            <p className="font-medium text-body">Import notes</p>

            <ul className="mt-1 grid gap-0.5">
              {notes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </Panel>
        ) : null}

        <Panel>
          <PanelHeader title="Animations">
            <span className="text-[12.5px] text-muted">
              {plural(animations.length, "animation")}
            </span>
          </PanelHeader>

          {animations.length > 0 ? (
            <AnimationTable
              animations={animations}
              formats={workspace.formats}
              busy={workspace.busy}
              onExport={(name, format) =>
                workspace.exportAnimations(format, workspace.namespace, [name])
              }
              onDelete={onDelete}
            />
          ) : (
            <p className="px-4 pb-10 pt-6 text-center text-[13.5px] text-muted">
              No animations yet. Describe the first one below.
            </p>
          )}
        </Panel>
      </div>
    </div>
  );
}
