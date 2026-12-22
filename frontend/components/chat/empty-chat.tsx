import { promptIdeas } from "@/lib/prompts";
import AISuggestions from "@/components/smoothui/ai-suggestions";

export function EmptyChat({
  name,
  notes,
  onSuggestion,
}: {
  name: string;
  notes: string[];
  onSuggestion: (label: string) => void;
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col justify-end gap-4 overflow-y-auto px-4 pb-4">
      <div>
        <h2 className="text-[19px] font-bold tracking-[-0.02em]">How should {name} move?</h2>
        <p className="mt-1 text-[13.5px] text-muted">Pick one of these or write your own.</p>
      </div>

      <AISuggestions
        className="[&_ul]:justify-start"
        suggestions={promptIdeas}
        onSelect={(suggestion) => onSuggestion(suggestion.label)}
      />

      {notes.length > 0 ? (
        <ul className="grid gap-1 text-[12.5px] text-muted">
          {notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
