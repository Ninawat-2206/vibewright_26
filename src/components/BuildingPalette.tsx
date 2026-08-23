import { BUILDINGS, canAfford, formatCost, type BuildingType, type Resources } from "@/lib/game";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface BuildingPaletteProps {
  selected: BuildingType | null;
  onSelect: (type: BuildingType | null) => void;
  resources: Resources;
}

export function BuildingPalette({ selected, onSelect, resources }: BuildingPaletteProps) {
  return (
    <section className="vellum-panel p-4 sm:p-5">
      <h2 className="font-display text-sm font-bold uppercase text-foreground">
        Build Orders
      </h2>
      <p className="mt-1 text-xs text-muted-foreground">
        Pick a building, then click an empty tile to place it.
      </p>

      <ul className="mt-4 space-y-2">
        {BUILDINGS.map((building) => {
          const affordable = canAfford(resources, building.cost);
          const isSelected = selected === building.type;
          return (
            <li key={building.type}>
              <Button
                type="button"
                variant="outline"
                aria-pressed={isSelected}
                disabled={!affordable}
                onClick={() => onSelect(isSelected ? null : building.type)}
                className={cn(
                  "palette-card h-auto w-full items-start justify-start gap-3 whitespace-normal rounded-sm border p-3 text-left",
                  isSelected
                    ? "is-selected border-primary bg-primary/10"
                    : "border-border bg-background/60 hover:bg-accent",
                  !affordable && "opacity-45",
                )}
              >
                <span aria-hidden="true" className="text-2xl leading-none text-foreground">
                  {building.glyph}
                </span>
                <span className="flex-1">
                  <span className="font-display block text-sm font-bold text-foreground">
                    {building.name}
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    {building.description}
                  </span>
                  <span className="mt-1 block text-xs font-medium tabular-nums text-foreground">
                    {formatCost(building.cost)}
                  </span>
                </span>
              </Button>
            </li>
          );
        })}
      </ul>

      {selected && (
        <Button
          type="button"
          variant="ghost"
          onClick={() => onSelect(null)}
          className="mt-4 w-full rounded-sm border border-border text-xs text-muted-foreground"
        >
          Clear selection
        </Button>
      )}
    </section>
  );
}
