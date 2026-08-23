import { useCallback, useState } from "react";
export type CellType = "empty" | "wall" | "tower" | "farm";
export type BuildingType = "wall" | "tower" | "farm";
export type GameResult = "win" | "loss" | null;
export type Cell = { type: CellType };
export type Resources = {
  wood: number;
  stone: number;
  gold: number;
};
export type GameState = {
  resources: Resources;
  grid: Cell[][];
  turn: number;
  villageHealth: number;
  gameOver: boolean;
  gameResult: GameResult;
  attackLog: string[];
};
export const BUILDING_COSTS: Record<BuildingType, Resources> = {
  wall: { wood: 20, stone: 0, gold: 0 },
  tower: { wood: 0, stone: 30, gold: 10 },
  farm: { wood: 15, stone: 0, gold: 0 },
};
const GRID_SIZE = 8;
function createEmptyGrid(): Cell[][] {
  return Array.from({ length: GRID_SIZE }, () =>
    Array.from({ length: GRID_SIZE }, () => ({ type: "empty" as const })),
  );
}
export function createInitialGameState(): GameState {
  return {
    resources: { wood: 50, stone: 30, gold: 10 },
    grid: createEmptyGrid(),
    turn: 1,
    villageHealth: 100,
    gameOver: false,
    gameResult: null,
    attackLog: [],
  };
}
function canAfford(resources: Resources, cost: Resources): boolean {
  return (
    resources.wood >= cost.wood &&
    resources.stone >= cost.stone &&
    resources.gold >= cost.gold
  );
}
export function applyPlaceBuilding(
  state: GameState,
  row: number,
  col: number,
  type: BuildingType,
): GameState | false {
  if (state.gameOver) return false;
  if (row < 0 || row >= GRID_SIZE || col < 0 || col >= GRID_SIZE) return false;
  const cell = state.grid[row]?.[col];
  if (!cell || cell.type !== "empty") return false;
  const cost = BUILDING_COSTS[type];
  if (!cost || !canAfford(state.resources, cost)) return false;
  const grid = state.grid.map((gridRow, r) =>
    gridRow.map((gridCell, c) =>
      r === row && c === col ? { type } : gridCell,
    ),
  );
  return {
    ...state,
    grid,
    resources: {
      wood: state.resources.wood - cost.wood,
      stone: state.resources.stone - cost.stone,
      gold: state.resources.gold - cost.gold,
    },
  };
}
export function applyEndTurn(state: GameState): GameState {
  if (state.gameOver) return state;
  let farmCount = 0;
  for (const row of state.grid) {
    for (const cell of row) {
      if (cell.type === "farm") farmCount += 1;
    }
  }
  return {
    ...state,
    turn: state.turn + 1,
    resources: {
      ...state.resources,
      wood: state.resources.wood + farmCount * 5,
    },
  };
}
export function useGameState() {
  const [gameState, setGameState] = useState<GameState>(createInitialGameState);
  const placeBuilding = useCallback(
    (row: number, col: number, type: BuildingType): boolean => {
      let placed = false;
      setGameState((prev) => {
        const next = applyPlaceBuilding(prev, row, col, type);
        if (!next) return prev;
        placed = true;
        return next;
      });
      return placed;
    },
    [],
  );
  const endTurn = useCallback(() => {
    setGameState((prev) => applyEndTurn(prev));
  }, []);
  return { gameState, placeBuilding, endTurn };
}