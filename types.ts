export type TileType = "empty" | "wall" | "tower" | "farm";

export type Tile = {
  type: TileType;
  /** Remaining structural HP. Empty tiles have no HP; damage goes to the village. */
  health?: number;
};

export type Resources = {
  gold: number;
  food: number;
  /** Extra fields Person B is likely to use; ignored by the turn engine. */
  wood?: number;
  stone?: number;
};

export type Winner = "player" | "enemy" | null;

export type GameState = {
  grid: Tile[][];
  resources: Resources;
  villageHealth: number;
  turn: number;
  gameOver: boolean;
  winner: Winner;
  attackLog: string[];
};

export type Coord = {
  row: number;
  col: number;
};
