import type { GameState, Tile, TileType } from "./types.ts";

export const GRID_SIZE = 8;

const DEFAULT_TILE_HEALTH: Record<TileType, number | undefined> = {
  empty: undefined,
  wall: 40,
  tower: 25,
  farm: 15,
};

export function makeTile(type: TileType, health?: number): Tile {
  const hp = health ?? DEFAULT_TILE_HEALTH[type];
  return hp === undefined ? { type } : { type, health: hp };
}

function emptyGrid(): Tile[][] {
  return Array.from({ length: GRID_SIZE }, () =>
    Array.from({ length: GRID_SIZE }, () => makeTile("empty")),
  );
}

/**
 * Standalone mock matching the GameState Person B will eventually produce.
 * Layout is deterministic so targeting / damage tests stay repeatable.
 *
 *   row 2: walls shielding the farms
 *   row 3: two farms (high-value targets)
 *   row 4: one tower covering the farms from the south
 */
export function createMockState(overrides: Partial<GameState> = {}): GameState {
  const grid = emptyGrid();
  grid[2][3] = makeTile("wall");
  grid[2][4] = makeTile("wall");
  grid[3][3] = makeTile("farm");
  grid[3][4] = makeTile("farm");
  grid[4][3] = makeTile("tower");

  return {
    grid,
    resources: { gold: 40, food: 20, wood: 50, stone: 30 },
    villageHealth: 100,
    turn: 1,
    gameOver: false,
    winner: null,
    attackLog: [],
    ...overrides,
    grid: overrides.grid ?? grid,
    resources: { gold: 40, food: 20, wood: 50, stone: 30, ...overrides.resources },
    attackLog: overrides.attackLog ? [...overrides.attackLog] : [],
  };
}

export const mockState: GameState = createMockState();
