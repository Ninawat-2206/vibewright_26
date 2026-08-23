export interface LogEntry {
  id: number;
  turn: number;
  kind: "attack" | "build" | "income" | "system";
  message: string;
}

interface AttackLogProps {
  entries: LogEntry[];
}

const kindStyles: Record<LogEntry["kind"], string> = {
  attack: "text-destructive",
  build: "text-foreground",
  income: "text-muted-foreground",
  system: "text-muted-foreground",
};

export function AttackLog({ entries }: AttackLogProps) {
  return (
    <section className="vellum-panel flex min-h-0 flex-col p-4 sm:p-5">
      <h2 className="font-display text-sm font-bold uppercase text-foreground">
        Keep Chronicle
      </h2>
      <ol className="mt-3 max-h-80 flex-1 space-y-2 overflow-y-auto pr-1">
        {entries.length === 0 && (
          <li className="text-sm text-muted-foreground">No events yet. End a turn to begin.</li>
        )}
        {entries.map((entry) => (
          <li key={entry.id} className="animate-fade-in border-b border-border/70 pb-2 last:border-0">
            <p className="text-[0.65rem] font-semibold uppercase text-muted-foreground">
              Turn {entry.turn}
            </p>
            <p className={`text-sm ${kindStyles[entry.kind]}`}>{entry.message}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
