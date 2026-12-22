"use client";

import Link from "next/link";
import { useState } from "react";

import { ProjectSummary } from "@/lib/api";
import { timeAgo } from "@/lib/format";
import { useWorkspaceContext } from "@/lib/workspace-context";
import { ProjectMenu, RenameField } from "@/components/shell/project-menu";

const CHIPS = 3;

const columns =
  "grid grid-cols-[minmax(0,1fr)_28px] items-center gap-4 px-4 @2xl:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_56px_72px_96px_28px]";

function Animations({ names }: { names: string[] }) {
  if (names.length === 0) {
    return <span className="text-[12.5px] text-faint">None yet</span>;
  }

  return (
    <span className="flex min-w-0 items-center gap-1.5">
      {names.slice(0, CHIPS).map((name) => (
        <span
          key={name}
          className="max-w-24 truncate rounded-xs bg-surface-sunken px-2 py-0.5 text-[12px] text-body"
        >
          {name}
        </span>
      ))}

      {names.length > CHIPS ? (
        <span className="text-[12px] text-muted">+{names.length - CHIPS}</span>
      ) : null}
    </span>
  );
}

export function ModelTable({ projects }: { projects: ProjectSummary[] }) {
  const workspace = useWorkspaceContext();
  const [editing, setEditing] = useState<string | null>(null);

  return (
    <div className="@container">
      <div className={`${columns} h-8 text-[12.5px] text-muted`}>
        <span>Name</span>
        <span className="hidden @2xl:block">Animations</span>
        <span className="hidden text-right @2xl:block">Bones</span>
        <span className="hidden @2xl:block">Format</span>
        <span className="hidden text-right @2xl:block">Updated</span>
      </div>

      <ul>
        {projects.map((project) => (
          <li
            key={project.id}
            className={`${columns} relative h-12 text-[13px] transition-colors hover:bg-surface-sunken`}
          >
            {editing === project.id ? (
              <RenameField
                value={project.name}
                className="relative z-10 -ml-2"
                onCancel={() => setEditing(null)}
                onCommit={(name) => {
                  setEditing(null);
                  workspace.renameProject(project.id, name);
                }}
              />
            ) : (
              <Link
                href={`/p/${project.id}`}
                className="truncate font-medium outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-accent focus-visible:after:ring-inset"
              >
                {project.name}
              </Link>
            )}

            <span className="hidden min-w-0 @2xl:block">
              <Animations names={project.animations} />
            </span>

            <span className="hidden text-right tabular-nums text-muted @2xl:block">
              {project.bones}
            </span>

            <span className="hidden truncate text-muted @2xl:block">{project.format}</span>

            <span className="hidden whitespace-nowrap text-right text-muted @2xl:block">
              {timeAgo(project.updated_at)}
            </span>

            <ProjectMenu
              name={project.name}
              className="relative z-10"
              onRename={() => setEditing(project.id)}
              onDelete={() => workspace.removeProject(project.id)}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
