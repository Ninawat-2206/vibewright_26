import { BUILDINGS, GRID_SIZE, type BuildingType } from "@/lib/game";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface VillageGridProps {
  tiles: (BuildingType | null)[];
  selected: BuildingType | null;
  onTileClick: (index: number) => void;
}

const glyphOf = (type: BuildingType) => BUILDINGS.find((b) => b.type === type);

export function VillageGrid({ tiles, selected, onTileClick }: VillageGridProps) {
  return (
    <section className="map-panel p-3 sm:p-5">
      <div className="mb-4 flex items-baseline justify-between">
        <h2 className="font-display text-sm font-bold uppercase text-foreground">
          Village Grounds
        </h2>
        <p className="text-xs text-muted-foreground">
          {selected ? `Placing: ${glyphOf(selected)?.name ?? selected}` : "Awaiting build order"}
        </p>
      </div>

      <div className={cn("terrain-grid grid grid-cols-8 gap-1", selected && "is-placing")}>
        {tiles.map((tile, index) => {
          const row = Math.floor(index / GRID_SIZE) + 1;
          const col = (index % GRID_SIZE) + 1;
          const building = tile ? glyphOf(tile) : null;
          return (
            <Button
              key={index}
              type="button"
              variant="ghost"
              onClick={() => onTileClick(index)}
              aria-label={
                building
                  ? `Row ${row}, column ${col}: ${building.name}`
                  : `Row ${row}, column ${col}: empty tile`
              }
              className={cn(
                "terrain-tile h-auto aspect-square min-w-0 rounded-sm border p-0 text-xl sm:text-2xl",
                building
                  ? `built building-${building.type} border-secondary bg-secondary/15 text-secondary`
                  : "empty border-border text-muted-foreground",
                !building && selected && "placeable",
              )}
            >
              <span aria-hidden="true">{building?.glyph ?? ""}</span>
            </Button>
          );
        })}
      </div>
    </section>
  );
}
