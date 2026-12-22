"use client";

import { Source, useCreature } from "@/lib/use-creature";
import { Portrait } from "@/components/creature/portrait";

export function CreatureRow({ source, detail }: { source: Source; detail?: string }) {
  const creature = useCreature(source);

  return (
    <>
      <Portrait rig={creature?.rig ?? null} className="size-10 rounded-sm" />

      <span className="min-w-0 flex-1">
        <span className="block truncate text-[13.5px] font-medium text-body">{source.name}</span>
        {detail ? <span className="block truncate text-[12px] text-muted">{detail}</span> : null}
      </span>
    </>
  );
}
