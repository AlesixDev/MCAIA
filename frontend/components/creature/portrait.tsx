import { Rig } from "@/lib/api";
import { cn } from "@/lib/utils";
import { Creature } from "@/components/creature/creature";

export function Portrait({ rig, className }: { rig: Rig | null; className?: string }) {
  return (
    <span className={cn("block shrink-0 overflow-hidden bg-surface-sunken", className)}>
      {rig ? <Creature rig={rig} className="scale-[0.76]" /> : null}
    </span>
  );
}
