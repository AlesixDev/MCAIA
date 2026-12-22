"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { House, Layers, PanelLeftClose } from "lucide-react";

import { ProjectSummary } from "@/lib/api";
import { Profile } from "@/lib/auth";
import { examples } from "@/lib/examples";
import { plural } from "@/lib/format";
import { exampleSource, projectSource } from "@/lib/use-creature";
import { useOpen } from "@/lib/use-open";
import { cn } from "@/lib/utils";
import { UserMenu } from "@/components/auth/user-menu";
import { ImportButton } from "@/components/models/import-button";
import { CreatureRow } from "@/components/shell/creature-row";
import { EngineStatus } from "@/components/shell/engine-status";
import { ProjectMenu, RenameField } from "@/components/shell/project-menu";

const links = [
  { href: "/", label: "Home", icon: House },
  { href: "/models", label: "Library", icon: Layers },
];

const heading = "px-2 pb-2 text-[12.5px] font-medium text-faint";
const row =
  "flex w-full items-center gap-3 rounded-md p-1.5 text-left transition-colors hover:bg-surface-raised";

export function Sidebar({
  projects,
  projectId,
  profile,
  pending,
  busy,
  onCollapse,
  onLogout,
  onAvatar,
  onRename,
  onDelete,
}: {
  projects: ProjectSummary[];
  projectId: string | null;
  profile: Profile | null;
  pending: boolean;
  busy: boolean;
  onCollapse: () => void;
  onLogout: () => void;
  onAvatar: (file: File) => void;
  onRename: (id: string, name: string) => void;
  onDelete: (id: string) => void;
}) {
  const pathname = usePathname();
  const [editing, setEditing] = useState<string | null>(null);
  const open = useOpen();
  const spare = examples.filter(
    (item) => !projects.some((project) => project.name === item.name),
  );

  return (
    <aside className="flex h-full w-[272px] shrink-0 flex-col bg-canvas">
      <div className="flex h-[60px] items-center gap-2 px-4">
        <Image src="/logo.png" alt="" width={48} height={48} className="size-6 rounded-md" />

        <span className="text-[17px] font-extrabold tracking-[-0.02em] text-body">MCAIA</span>

        <button
          onClick={onCollapse}
          aria-label="Hide sidebar"
          title="Hide sidebar"
          className="ml-auto rounded-md p-1.5 text-muted transition-colors hover:bg-surface hover:text-body"
        >
          <PanelLeftClose size={16} />
        </button>
      </div>

      <div className="flex flex-col gap-1 px-3">
        <ImportButton className="mb-2 w-full" />

        {links.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            aria-current={pathname === href ? "page" : undefined}
            className={cn(
              "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-[13px] transition-colors",
              pathname === href
                ? "bg-surface-sunken font-medium text-body"
                : "text-muted hover:bg-surface-raised hover:text-body",
            )}
          >
            <Icon size={16} />
            {label}
          </Link>
        ))}
      </div>

      <nav className="mt-5 min-h-0 flex-1 overflow-y-auto px-3 pb-3">
        {projects.length > 0 ? (
          <>
            <h2 className={heading}>Your models</h2>

            <ul className="flex flex-col gap-0.5">
              {projects.map((project) => {
                const active = project.id === projectId && pathname.startsWith("/p/");

                return (
                  <li key={project.id}>
                    {editing === project.id ? (
                      <RenameField
                        value={project.name}
                        className="my-2.5"
                        onCancel={() => setEditing(null)}
                        onCommit={(name) => {
                          setEditing(null);
                          onRename(project.id, name);
                        }}
                      />
                    ) : (
                      <div className="group/row relative">
                        <Link
                          href={`/p/${project.id}`}
                          className={cn(row, "pr-9", active && "bg-surface-raised")}
                        >
                          <CreatureRow
                            source={projectSource(project)}
                            detail={
                              project.animations.length > 0
                                ? plural(project.animations.length, "animation")
                                : "No animations yet"
                            }
                          />
                        </Link>

                        <ProjectMenu
                          name={project.name}
                          className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 transition-opacity focus-visible:opacity-100 group-hover/row:opacity-100 aria-expanded:opacity-100"
                          onRename={() => setEditing(project.id)}
                          onDelete={() => onDelete(project.id)}
                        />
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </>
        ) : null}

        {spare.length > 0 ? (
          <>
            <h2 className={cn(heading, projects.length > 0 && "pt-5")}>Examples</h2>

            <ul className="flex flex-col gap-0.5">
              {spare.map((example) => (
                <li key={example.id}>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => open(exampleSource(example))}
                    className={cn(row, "disabled:opacity-50")}
                  >
                    <CreatureRow source={exampleSource(example)} />
                  </button>
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </nav>

      <div className="px-3 pb-2">
        <EngineStatus />
      </div>

      <div className="px-2 pb-2">
        <UserMenu profile={profile} pending={pending} onLogout={onLogout} onAvatar={onAvatar} />
      </div>
    </aside>
  );
}
