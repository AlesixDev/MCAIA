"use client";

import { useState } from "react";
import { Search } from "lucide-react";

import { plural } from "@/lib/format";
import { useWorkspaceContext } from "@/lib/workspace-context";
import { PixelWaves } from "@/components/creature/pixel-waves";
import { Dropzone } from "@/components/models/dropzone";
import { ModelTable } from "@/components/models/model-table";
import { Workbench } from "@/components/shell/workbench";
import { Panel } from "@/components/ui/panel";

export default function Page() {
  const { projects, loaded } = useWorkspaceContext();
  const [query, setQuery] = useState("");

  const needle = query.trim().toLowerCase();
  const found = projects.filter((project) =>
    [project.name, project.format, ...project.animations].some((text) =>
      text.toLowerCase().includes(needle),
    ),
  );

  return (
    <Workbench title="Library" backdrop={<PixelWaves />}>
      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        <div className="mx-auto max-w-[1280px]">
          {loaded && projects.length === 0 ? (
            <Panel className="p-4">
              <Dropzone className="py-20" />
            </Panel>
          ) : null}

          {projects.length > 0 ? (
            <Panel className="overflow-hidden">
              <div className="flex h-14 items-center gap-3 px-3">
                <label className="relative min-w-0 max-w-xs flex-1">
                  <Search size={14} className="absolute left-2.5 top-2.5 text-muted" />

                  <input
                    type="search"
                    value={query}
                    aria-label="Search models"
                    placeholder="Search models or animations"
                    onChange={(event) => setQuery(event.target.value)}
                    className="h-[34px] w-full rounded-lg bg-surface-sunken pl-8 pr-2 text-[13px] outline-none transition-colors placeholder:text-faint focus:ring-2 focus:ring-accent"
                  />
                </label>

                <span className="ml-auto whitespace-nowrap pr-1 text-[12.5px] text-muted">
                  {plural(found.length, "model")}
                </span>
              </div>

              {found.length > 0 ? (
                <ModelTable projects={found} />
              ) : (
                <p className="px-4 py-12 text-center text-[13px] text-muted">
                  No model matches “{query}”.
                </p>
              )}
            </Panel>
          ) : null}
        </div>
      </div>
    </Workbench>
  );
}
