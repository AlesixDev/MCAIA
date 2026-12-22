"use client";

import { createContext, useContext, useEffect, useState } from "react";

import { GenerateParams } from "@/lib/use-workspace";

// A prompt written before its chat was open.
type Request = { projectId: string; params: GenerateParams };

type ShellValue = {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  draft: string;
  setDraft: (draft: string) => void;
  request: Request | null;
  setRequest: (request: Request | null) => void;
};

const ShellContext = createContext<ShellValue | null>(null);

export function ShellProvider({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [draft, setDraft] = useState("");
  const [request, setRequest] = useState<Request | null>(null);

  useEffect(() => {
    if (window.innerWidth < 768) {
      setSidebarOpen(false);
    }
  }, []);

  return (
    <ShellContext
      value={{ sidebarOpen, setSidebarOpen, draft, setDraft, request, setRequest }}
    >
      {children}
    </ShellContext>
  );
}

export function useShell() {
  const value = useContext(ShellContext);

  if (!value) {
    throw new Error("useShell must be used inside ShellProvider");
  }

  return value;
}
