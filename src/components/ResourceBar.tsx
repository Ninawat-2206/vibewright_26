import { Bell, Coins, Mountain, Trees } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Resources } from "@/lib/game";

interface ResourceBarProps {
  resources: Resources;
  turn: number;
  onEndTurn: () => void;
}

const items = [
  { key: "wood", label: "Wood", Icon: Trees },
  { key: "stone", label: "Stone", Icon: Mountain },
  { key: "gold", label: "Gold", Icon: Coins },
] as const;

export function ResourceBar({ resources, turn, onEndTurn }: ResourceBarProps) {
  return (
    <header className="carved-frame flex flex-wrap items-center justify-between gap-4 bg-card px-4 py-3 sm:px-6">
      <div className="flex min-w-0 flex-wrap items-center gap-4 sm:gap-7">
        <div className="border-r border-border pr-4 sm:pr-7">
          <p className="font-display text-[0.65rem] font-bold uppercase text-muted-foreground">Turn</p>
          <p key={turn} className="resource-tick font-display text-2xl font-bold tabular-nums text-foreground">{turn}</p>
        </div>
        <ul className="flex flex-wrap items-center gap-4 sm:gap-7">
          {items.map(({ key, label, Icon }) => (
            <li key={key} className="flex items-center gap-2">
              <span className="resource-seal" aria-hidden="true"><Icon /></span>
              <div>
                <p className="text-[0.65rem] font-semibold uppercase text-muted-foreground">{label}</p>
                <p key={resources[key]} className="resource-tick text-lg font-semibold tabular-nums text-foreground">
                  {resources[key]}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <Button
        type="button"
        onClick={onEndTurn}
        className="gate-button h-11 rounded-sm border border-primary px-5 font-display text-xs font-bold uppercase text-primary-foreground"
      >
        <Bell aria-hidden="true" />
        End Turn
      </Button>
    </header>
  );
}
