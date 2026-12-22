"use client";

import { useWorkspaceContext } from "@/lib/workspace-context";
import { Header } from "@/components/shell/header";
import { NoticeBar } from "@/components/notice-bar";

export function Workbench({
  title,
  tabs,
  backdrop,
  children,
}: {
  title?: string;
  tabs?: React.ReactNode;
  backdrop?: React.ReactNode;
  children: React.ReactNode;
}) {
  const workspace = useWorkspaceContext();

  return (
    <div className="relative isolate flex min-w-0 flex-1 flex-col">
      {backdrop ? <div className="absolute inset-0 -z-10">{backdrop}</div> : null}

      <Header title={title} tabs={tabs} />

      {workspace.notice ? (
        <div className="px-4 pt-4">
          <NoticeBar notice={workspace.notice} onDismiss={() => workspace.setNotice(null)} />
        </div>
      ) : null}

      {children}
    </div>
  );
}
