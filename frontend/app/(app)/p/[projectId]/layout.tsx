"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useMotionValue } from "motion/react";

import { useShell } from "@/lib/shell-context";
import { useWorkspaceContext } from "@/lib/workspace-context";
import { cn } from "@/lib/utils";
import { Composer } from "@/components/chat/composer";
import { EmptyChat } from "@/components/chat/empty-chat";
import { FloatingChat } from "@/components/chat/floating-chat";
import { Thread } from "@/components/chat/thread";
import { Theater } from "@/components/creature/theater";
import { Overview } from "@/components/project/overview";
import { Workbench } from "@/components/shell/workbench";

type View = "animations" | "chat";

const views: Array<{ id: View; label: string }> = [
  { id: "chat", label: "Chat" },
  { id: "animations", label: "Animations" },
];

export default function ProjectLayout({ children }: { children: React.ReactNode }) {
  const workspace = useWorkspaceContext();
  const { draft, setDraft, request, setRequest } = useShell();
  const params = useParams<{ projectId: string; name?: string }>();
  const router = useRouter();
  const loaded = useRef<string | null>(null);
  const time = useMotionValue(0);
  const [view, setView] = useState<View>("chat");
  const [take, setTake] = useState(0);
  const [chatOpen, setChatOpen] = useState(true);

  const projectId = params.projectId;
  const openProject = workspace.openProject;
  const ready = workspace.projectId === projectId;
  const { busy, practice, generate: send } = workspace;
  const rig = ready ? workspace.rig : null;
  const name = rig?.model_name ?? "Model";
  const blank = workspace.messages.length === 0 && !busy;
  const idle = practice ? "Practice mode, no AI" : "Ready to move";
  const status = busy ? "Thinking…" : idle;

  useEffect(() => {
    if (loaded.current === projectId) {
      return;
    }

    loaded.current = projectId;
    openProject(projectId);
  }, [openProject, projectId]);


  useEffect(() => {
    if (!ready || busy || request?.projectId !== projectId) {
      return;
    }

    setRequest(null);
    send(request.params);
  }, [busy, projectId, ready, request, send, setRequest]);

  function play(target: string) {
    workspace.setSelected(target);
    setTake((current) => current + 1);
  }

  async function remove(name: string) {
    await workspace.removeAnimation(name);

    if (params.name && decodeURIComponent(params.name) === name) {
      router.replace(`/p/${projectId}`);
    }
  }

  return (
    <>
      <Workbench
        title={name}
        tabs={
          <div className="flex gap-1 rounded-lg bg-surface-sunken p-0.5">
            {views.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={view === item.id}
                onClick={() => setView(item.id)}
                className={cn(
                  "h-7 rounded-md px-3 text-[12.5px] font-medium transition-colors",
                  view === item.id
                    ? "bg-surface-raised text-body shadow-[0_1px_2px_rgb(0_0_0/0.2)]"
                    : "text-muted hover:text-body",
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        }
      >
        {ready && view === "animations" ? <Overview onDelete={remove} /> : null}

        {view === "chat" ? (
          <div className="@container relative mx-2 mb-2 min-h-0 flex-1">
            {ready && rig ? (
              <Theater
                rig={rig}
                animations={workspace.animations}
                animation={workspace.current}
                busy={busy}
                time={time}
                take={take}
                shared={chatOpen}
                onPlay={play}
              />
            ) : null}

            <FloatingChat
              name={name}
              status={status}
              open={chatOpen}
              onToggle={() => setChatOpen(!chatOpen)}
            >
              {ready && blank ? (
                <EmptyChat
                  name={name}
                  notes={
                    workspace.projects.find((project) => project.id === projectId)?.notes ?? []
                  }
                  onSuggestion={setDraft}
                />
              ) : null}

              {ready && rig && !blank ? (
                <Thread
                  messages={workspace.messages}
                  formats={workspace.formats}
                  busy={busy}
                  selected={workspace.selected}
                  time={time}
                  onPlay={play}
                  onExport={(target, format) =>
                    workspace.exportAnimations(format, workspace.namespace, [target])
                  }
                />
              ) : null}

              {ready ? null : <div className="flex-1" />}

              <div className="p-2 pt-0">
                <Composer
                  value={draft}
                  modelName={name}
                  taken={workspace.animations.map((animation) => animation.name)}
                  onValueChange={setDraft}
                  disabled={!ready || busy}
                  busy={busy}
                  onGenerate={workspace.generate}
                />
              </div>
            </FloatingChat>
          </div>
        ) : null}
      </Workbench>

      {children}
    </>
  );
}
