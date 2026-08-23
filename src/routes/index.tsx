import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Castle } from "lucide-react";

import { AttackLog, type LogEntry } from "@/components/AttackLog";
import { BuildingPalette } from "@/components/BuildingPalette";
import { ResourceBar } from "@/components/ResourceBar";
import { VillageGrid } from "@/components/VillageGrid";
import {
  BUILDINGS,
  GRID_SIZE,
  canAfford,
  type BuildingType,
  type Resources,
} from "@/lib/game";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Ironhollow Keep — Turn-Based Village Defense" },
      {
        name: "description",
        content:
          "Place walls, towers and farms on an 8x8 grid, manage wood, stone and gold, and survive raids turn by turn.",
      },
      { property: "og:title", content: "Ironhollow Keep — Turn-Based Village Defense" },
      {
        property: "og:description",
        content:
          "Build your defenses on an 8x8 grid, spend wood, stone and gold, and hold the line each turn.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const RAIDS = [
  "Bandit scouts probed the north gate and withdrew.",
  "A wolf pack tore through the outer fields.",
  "Raiders struck the east wall and were driven back.",
  "Quiet night. The watch reports no movement.",
  "Marauders burned a grain cart on the south road.",
];

function Index() {
  const [turn, setTurn] = useState(1);
  const [resources, setResources] = useState<Resources>({ wood: 60, stone: 45, gold: 30 });
  const [tiles, setTiles] = useState<(BuildingType | null)[]>(
    Array(GRID_SIZE * GRID_SIZE).fill(null),
  );
  const [selected, setSelected] = useState<BuildingType | null>(null);
  const [log, setLog] = useState<LogEntry[]>([
    { id: 1, turn: 1, kind: "system", message: "Ironhollow Keep founded. Fortify before nightfall." },
  ]);

  const addLog = (entry: Omit<LogEntry, "id">) =>
    setLog((prev) => [{ id: prev.length + 1 + Date.now(), ...entry }, ...prev]);

  const handleTileClick = (index: number) => {
    if (!selected || tiles[index]) return;
    const def = BUILDINGS.find((b) => b.type === selected);
    if (!def) return;
    if (!canAfford(resources, def.cost)) return;

    setResources((prev) => ({
      wood: prev.wood - (def.cost.wood ?? 0),
      stone: prev.stone - (def.cost.stone ?? 0),
      gold: prev.gold - (def.cost.gold ?? 0),
    }));
    setTiles((prev) => prev.map((tile, i) => (i === index ? selected : tile)));
    addLog({
      turn,
      kind: "build",
      message: `${def.name} raised at row ${Math.floor(index / GRID_SIZE) + 1}, column ${(index % GRID_SIZE) + 1}.`,
    });
  };

  const handleEndTurn = () => {
    const farms = tiles.filter((t) => t === "farm").length;
    const nextTurn = turn + 1;

    setResources((prev) => ({
      wood: prev.wood + 8,
      stone: prev.stone + 5,
      gold: prev.gold + 2 + farms * 3,
    }));
    addLog({
      turn,
      kind: "income",
      message: `Harvest collected: +8 wood, +5 stone, +${2 + farms * 3} gold from ${farms} farm${farms === 1 ? "" : "s"}.`,
    });
    addLog({
      turn,
      kind: "attack",
      message: RAIDS[turn % RAIDS.length]!,
    });
    setTurn(nextTurn);
  };

  return (
    <main className="game-table min-h-screen px-3 py-4 sm:px-5 sm:py-7">
      <div className="mx-auto flex max-w-6xl flex-col gap-4">
        <div className="title-lockup flex items-end gap-3 border-b border-primary pb-3">
          <Castle className="keep-mark size-12 shrink-0 text-secondary" strokeWidth={1.5} aria-hidden="true" />
          <div>
          <h1 className="font-display text-2xl font-bold uppercase text-foreground sm:text-3xl">Ironhollow Keep</h1>
          <p className="text-xs text-muted-foreground sm:text-sm">
            Turn-based village defense. Build, gather, and hold the line.
          </p>
          </div>
        </div>

        <ResourceBar resources={resources} turn={turn} onEndTurn={handleEndTurn} />

        <div className="grid min-h-0 gap-4 lg:grid-cols-[minmax(0,1fr)_19rem]">
          <VillageGrid tiles={tiles} selected={selected} onTileClick={handleTileClick} />
          <div className="flex min-h-0 flex-col gap-4">
            <BuildingPalette selected={selected} onSelect={setSelected} resources={resources} />
            <AttackLog entries={log} />
          </div>
        </div>
      </div>
    </main>
  );
}
