import { createMockState, GRID_SIZE } from "./mockState.ts";
import type { Coord, GameState, Tile, TileType } from "./types.ts";

/** Surviving this many turns with villageHealth > 0 is a player win. */
export const SURVIVAL_TURN_THRESHOLD = 15;

/** Base incoming damage before defense (scales slightly with turn). */
export const BASE_ENEMY_DAMAGE = 18;
export const DAMAGE_PER_TURN = 1;

/** Tower on the targeted cell halves incoming damage. */
export const TARGET_TOWER_REDUCTION = 0.5;

/** Each orthogonally adjacent tower reduces incoming damage. */
export const ADJACENT_TOWER_REDUCTION = 0.25;

/** Stacked tower reductions cannot exceed this (keeps walls+towers from going immortal). */
export const MAX_TOWER_REDUCTION = 0.75;

const ORTHO: Coord[] = [
  { row: -1, col: 0 },
  { row: 1, col: 0 },
  { row: 0, col: -1 },
  { row: 0, col: 1 },
];

const inBounds = (row: number, col: number): boolean =>
  row >= 0 && col >= 0 && row < GRID_SIZE && col < GRID_SIZE;

export function cloneState(state: GameState): GameState {
  return {
    ...state,
    grid: state.grid.map((row) => row.map((tile) => ({ ...tile }))),
    resources: { ...state.resources },
    attackLog: [...state.attackLog],
  };
}

function tileAt(state: GameState, row: number, col: number): Tile | undefined {
  return inBounds(row, col) ? state.grid[row][col] : undefined;
}

/** Higher = harder to crack. Empty cells are the weakest. */
export function defenseValue(tile: Tile): number {
  const hp = tile.health ?? 0;
  switch (tile.type) {
    case "wall":
      return 10 + hp;
    case "tower":
      return 6 + hp * 0.5;
    case "farm":
      return 2 + hp * 0.1;
    default:
      return 0;
  }
}

/** Farms (and any future resource buildings) raise the value of neighboring cells. */
function valueScore(state: GameState, row: number, col: number): number {
  let score = 0;
  const self = state.grid[row][col];
  // Hitting the resource building itself outranks merely standing next to it.
  if (self.type === "farm") score += 8;
  for (const d of ORTHO) {
    const n = tileAt(state, row + d.row, col + d.col);
    if (n?.type === "farm") score += 3;
  }
  return score;
}

export function countAdjacentTowers(state: GameState, target: Coord): number {
  let count = 0;
  for (const d of ORTHO) {
    const n = tileAt(state, target.row + d.row, target.col + d.col);
    if (n?.type === "tower") count += 1;
  }
  return count;
}

/**
 * Pick a target: highest farm-adjacency value, then lowest defense,
 * then first by row, then col (fully deterministic).
 */
export function selectTarget(state: GameState): Coord {
  let best: Coord = { row: 0, col: 0 };
  let bestValue = Number.NEGATIVE_INFINITY;
  let bestDefense = Number.POSITIVE_INFINITY;

  for (let row = 0; row < GRID_SIZE; row += 1) {
    for (let col = 0; col < GRID_SIZE; col += 1) {
      const value = valueScore(state, row, col);
      const defense = defenseValue(state.grid[row][col]);
      const better =
        value > bestValue ||
        (value === bestValue && defense < bestDefense) ||
        (value === bestValue &&
          defense === bestDefense &&
          (row < best.row || (row === best.row && col < best.col)));

      if (better) {
        best = { row, col };
        bestValue = value;
        bestDefense = defense;
      }
    }
  }

  return best;
}

export function calculateDamage(state: GameState, target: Coord): number {
  const base = BASE_ENEMY_DAMAGE + (state.turn - 1) * DAMAGE_PER_TURN;
  const tile = state.grid[target.row][target.col];

  let towerReduction = 0;
  if (tile.type === "tower") {
    towerReduction += TARGET_TOWER_REDUCTION;
  }
  towerReduction += countAdjacentTowers(state, target) * ADJACENT_TOWER_REDUCTION;
  towerReduction = Math.min(towerReduction, MAX_TOWER_REDUCTION);

  const incoming = Math.max(1, Math.round(base * (1 - towerReduction)));

  // Intact walls fully block village-bound damage; the number returned is
  // still applied to the wall's own health in resolveAttack.
  return incoming;
}

function cardinalLabel(target: Coord): string {
  const third = GRID_SIZE / 3;
  const ns = target.row < third ? "North" : target.row >= GRID_SIZE - third ? "South" : "";
  const ew = target.col < third ? "West" : target.col >= GRID_SIZE - third ? "East" : "";
  const dir = [ns, ew].filter(Boolean).join("-");
  return dir || "Central";
}

function buildingName(type: TileType): string {
  switch (type) {
    case "wall":
      return "Wall";
    case "tower":
      return "Tower";
    case "farm":
      return "Farm";
    default:
      return "village cell";
  }
}

export function generateLogEntry(
  state: GameState,
  target: Coord,
  damage: number,
  extras: { destroyed?: boolean; villageDamage?: number } = {},
): string {
  const tile = state.grid[target.row]?.[target.col];
  const type = tile?.type ?? "empty";
  const place = `${cardinalLabel(target)} ${buildingName(type)}`;
  const coords = `(${target.row},${target.col})`;
  let line = `Turn ${state.turn}: Enemy attacked the ${place} ${coords} for ${damage} damage.`;
  if (extras.destroyed) {
    line += ` ${buildingName(type)} destroyed!`;
  }
  if ((extras.villageDamage ?? 0) > 0) {
    line += ` Village took ${extras.villageDamage} damage.`;
  }
  return line;
}

export function resolveAttack(state: GameState): GameState {
  if (state.gameOver) return cloneState(state);

  const next = cloneState(state);
  const target = selectTarget(next);
  const damage = calculateDamage(next, target);
  const tile = next.grid[target.row][target.col];
  const originalType = tile.type;

  let remaining = damage;
  let destroyed = false;

  if (tile.type === "wall" && (tile.health ?? 0) > 0) {
    const hp = tile.health ?? 0;
    const absorbed = Math.min(hp, remaining);
    tile.health = hp - absorbed;
    remaining -= absorbed;
    if ((tile.health ?? 0) <= 0) {
      next.grid[target.row][target.col] = { type: "empty" };
      destroyed = true;
    }
    // Leftover after a wall falls hits the village.
  } else if (tile.type !== "empty" && (tile.health ?? 0) > 0) {
    const hp = tile.health ?? 0;
    const absorbed = Math.min(hp, remaining);
    tile.health = hp - absorbed;
    remaining -= absorbed;
    if ((tile.health ?? 0) <= 0) {
      next.grid[target.row][target.col] = { type: "empty" };
      destroyed = true;
    }
  }

  // Empty (or just-destroyed) cells pass remaining damage to village health.
  const villageDamage = remaining;
  next.villageHealth = Math.max(0, next.villageHealth - villageDamage);

  const logState: GameState = {
    ...next,
    grid: next.grid.map((row, r) =>
      row.map((t, c) =>
        r === target.row && c === target.col && destroyed
          ? { type: originalType, health: 0 }
          : t,
      ),
    ),
  };
  next.attackLog.push(
    generateLogEntry(logState, target, damage, { destroyed, villageDamage }),
  );

  return next;
}

export function checkGameOver(state: GameState): GameState {
  const next = cloneState(state);
  if (next.gameOver) return next;

  if (next.villageHealth <= 0) {
    next.villageHealth = 0;
    next.gameOver = true;
    next.winner = "enemy";
    next.attackLog = [
      ...next.attackLog,
      `Turn ${next.turn}: Village health reached 0. The enemy wins.`,
    ];
    return next;
  }

  if (next.turn >= SURVIVAL_TURN_THRESHOLD) {
    next.gameOver = true;
    next.winner = "player";
    next.attackLog = [
      ...next.attackLog,
      `Turn ${next.turn}: Village held the line. The player survives.`,
    ];
  }

  return next;
}

/**
 * End-turn pipeline: enemy attack on the current turn, then win/loss check,
 * then advance the turn counter if the match is still live.
 */
export function endTurn(state: GameState): GameState {
  if (state.gameOver) return cloneState(state);

  let next = resolveAttack(state);
  next = checkGameOver(next);
  if (next.gameOver) return next;

  next = { ...next, turn: next.turn + 1 };
  return next;
}

function printTurnSnapshot(label: string, state: GameState): void {
  console.log(`\n--- ${label} ---`);
  console.log(`turn=${state.turn} villageHealth=${state.villageHealth} gameOver=${state.gameOver} winner=${state.winner}`);
  if (state.attackLog.length === 0) {
    console.log("(attackLog empty)");
  } else {
    for (const line of state.attackLog) console.log(`  ${line}`);
  }
}

function assert(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(`Sanity check failed: ${message}`);
  }
}

export function runSanityChecks(): void {
  console.log("Village Defense turn engine — sanity checks");

  let state = createMockState();
  printTurnSnapshot("initial mock", state);

  for (let i = 0; i < 5; i += 1) {
    const before = state;
    state = endTurn(state);
    assert(before !== state, "endTurn must return a new object");
    assert(before.grid !== state.grid, "endTurn must not mutate the input grid");
    printTurnSnapshot(`after endTurn #${i + 1}`, state);
  }

  assert(state.attackLog.length >= 5, "five attacks should append five log lines");
  assert(state.turn === 6, `expected turn 6 after 5 endTurns, got ${state.turn}`);
  assert(state.gameOver === false, "healthy mock should still be alive after 5 turns");

  const enemyWin = checkGameOver(
    createMockState({ villageHealth: 0, turn: 3, attackLog: [] }),
  );
  assert(enemyWin.gameOver === true && enemyWin.winner === "enemy", "villageHealth 0 => enemy win");
  console.log("\n[ok] enemy win path:", enemyWin.attackLog.at(-1));

  const almostDead = createMockState({
    villageHealth: 1,
    turn: 1,
    grid: createMockState().grid.map((row) => row.map(() => ({ type: "empty" as const }))),
  });
  const afterKill = endTurn(almostDead);
  assert(afterKill.gameOver === true && afterKill.winner === "enemy", "overflow damage should finish the village");
  console.log("[ok] enemy win via attack:", afterKill.attackLog.at(-1));

  const lastTurn = createMockState({ turn: SURVIVAL_TURN_THRESHOLD, villageHealth: 80 });
  const playerWin = endTurn(lastTurn);
  assert(playerWin.gameOver === true && playerWin.winner === "player", "surviving turn 15 => player win");
  console.log("[ok] player win path:", playerWin.attackLog.at(-1));

  const frozen = endTurn(playerWin);
  assert(frozen.turn === playerWin.turn, "endTurn is a no-op after gameOver");
  assert(frozen.villageHealth === playerWin.villageHealth, "gameOver state must not keep taking damage");

  const targetA = selectTarget(createMockState());
  const targetB = selectTarget(createMockState());
  assert(targetA.row === targetB.row && targetA.col === targetB.col, "selectTarget must be deterministic");
  console.log(`[ok] deterministic target: (${targetA.row},${targetA.col})`);

  console.log("\nAll sanity checks passed.");
}

const isDirectRun =
  typeof process !== "undefined" &&
  Boolean(process.argv[1]?.includes("turnEngine"));

if (isDirectRun) {
  runSanityChecks();
}
