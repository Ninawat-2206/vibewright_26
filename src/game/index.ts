export type {
  Coord,
  GameState,
  Resources,
  Tile,
  TileType,
  Winner,
} from "./types.ts";

export { createMockState, GRID_SIZE, makeTile, mockState } from "./mockState.ts";

export {
  ADJACENT_TOWER_REDUCTION,
  BASE_ENEMY_DAMAGE,
  DAMAGE_PER_TURN,
  MAX_TOWER_REDUCTION,
  SURVIVAL_TURN_THRESHOLD,
  TARGET_TOWER_REDUCTION,
  calculateDamage,
  checkGameOver,
  cloneState,
  countAdjacentTowers,
  defenseValue,
  endTurn,
  generateLogEntry,
  resolveAttack,
  runSanityChecks,
  selectTarget,
} from "./turnEngine.ts";
