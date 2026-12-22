import { cn } from "@/lib/utils";

export function Panel({ className, ...rest }: React.ComponentProps<"section">) {
  return (
    <section
      className={cn("min-w-0 rounded-md bg-surface-raised", className)}
      {...rest}
    />
  );
}

export function PanelHeader({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="flex h-12 items-center gap-3 px-4">
      <h2 className="min-w-0 flex-1 truncate text-[15px] font-semibold">{title}</h2>

      {children}
    </div>
  );
}
