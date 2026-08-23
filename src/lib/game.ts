export type BuildingType = "wall" | "tower" | "farm";

export interface Resources {
  wood: number;
  stone: number;
  gold: number;
}

export interface BuildingDef {
  type: BuildingType;
  name: string;
  glyph: string;
  description: string;
  cost: Partial<Resources>;
}

export const GRID_SIZE = 8;

export const BUILDINGS: BuildingDef[] = [
  {
    type: "wall",
    name: "Wall",
    glyph: "▛",
    description: "Blocks raiders for one extra turn.",
    cost: { wood: 5, stone: 10 },
  },
  {
    type: "tower",
    name: "Tower",
    glyph: "♜",
    description: "Fires on attackers each turn.",
    cost: { wood: 15, stone: 20, gold: 5 },
  },
  {
    type: "farm",
    name: "Farm",
    glyph: "❦",
    description: "Adds 3 gold of income per turn.",
    cost: { wood: 10, gold: 5 },
  },
];

export function canAfford(resources: Resources, cost: Partial<Resources>) {
  return (Object.keys(cost) as (keyof Resources)[]).every(
    (key) => resources[key] >= (cost[key] ?? 0),
  );
}

export function formatCost(cost: Partial<Resources>) {
  return (Object.keys(cost) as (keyof Resources)[])
    .map((key) => `${cost[key]} ${key}`)
    .join(" · ");
}
