import { webdevPuzzles } from "./webdev";
import { pmPuzzles } from "./pm";
import { qaPuzzles } from "./qa";
import { subbossPuzzles, finalbossPuzzles } from "./special";
import type { Puzzle, PuzzleLoop, PuzzleRole } from "./types";

export type { Puzzle, PuzzleLoop, PuzzleRole, PuzzleType, PuzzleOption } from "./types";

// ─── Aggregated collections ─────────────────────────────────────────────────

/** All regular loop puzzles (Loop 1, 2, 3+) */
export const allLoopPuzzles: Puzzle[] = [
  ...webdevPuzzles,
  ...pmPuzzles,
  ...qaPuzzles,
];

/** All sub-boss puzzles (triggered at 50% gauge) */
export { subbossPuzzles } from "./special";

/** All final boss puzzles (triggered at 90% gauge) */
export { finalbossPuzzles } from "./special";

// ─── Selector utilities ──────────────────────────────────────────────────────

/**
 * Returns all puzzles for a given role and loop.
 * For 'subboss' and 'finalboss', role filtering is applied (role === target || role === 'any').
 */
export function getPuzzlesForRole(
  role: PuzzleRole,
  loop: PuzzleLoop
): Puzzle[] {
  const pool: Puzzle[] =
    loop === "subboss"
      ? subbossPuzzles
      : loop === "finalboss"
      ? finalbossPuzzles
      : allLoopPuzzles;

  return pool.filter(
    (p) => p.loop === loop && (p.role === role || p.role === "any")
  );
}

/**
 * Returns a random puzzle for the given role and loop.
 * Optionally excludes already-seen puzzle IDs to avoid repetition.
 */
export function getRandomPuzzle(
  role: PuzzleRole,
  loop: PuzzleLoop,
  excludeIds: string[] = []
): Puzzle | null {
  const candidates = getPuzzlesForRole(role, loop).filter(
    (p) => !excludeIds.includes(p.id)
  );

  if (candidates.length === 0) {
    // All puzzles seen — reset and allow repeats
    const fallback = getPuzzlesForRole(role, loop);
    if (fallback.length === 0) {
      // If no static puzzles exist for this role (e.g. bizdev/operations), fall back to 'any'
      if (role !== "any") {
        return getRandomPuzzle("any", loop, excludeIds);
      }
      // If 'any' pool is also empty for this loop, fall back to 'webdev'
      return getRandomPuzzle("webdev", loop, excludeIds);
    }
    return fallback[Math.floor(Math.random() * fallback.length)];
  }

  return candidates[Math.floor(Math.random() * candidates.length)];
}

/**
 * Returns a puzzle by its exact ID. Searches all pools.
 */
export function getPuzzleById(id: string): Puzzle | undefined {
  return [
    ...allLoopPuzzles,
    ...subbossPuzzles,
    ...finalbossPuzzles,
  ].find((p) => p.id === id);
}

/**
 * Validates a player's answer submission against the puzzle's correct options.
 *
 * For 'single' type: selectedIds should have exactly one entry.
 * For 'multi' type: selectedIds should match all correct option IDs.
 *
 * Returns { isCorrect, score } where score is a 0–1 partial credit ratio
 * (for multi-select: correct selections / total correct options).
 */
export function evaluateAnswer(
  puzzle: Puzzle,
  selectedIds: string[]
): { isCorrect: boolean; score: number } {
  const correctIds = puzzle.options
    .filter((o) => o.isCorrect)
    .map((o) => o.id);

  if (puzzle.type === "single") {
    const isCorrect =
      selectedIds.length === 1 && correctIds.includes(selectedIds[0]);
    return { isCorrect, score: isCorrect ? 1 : 0 };
  }

  // Multi-select: calculate partial credit
  const correctSelected = selectedIds.filter((id) => correctIds.includes(id));
  const incorrectSelected = selectedIds.filter(
    (id) => !correctIds.includes(id)
  );

  const score = Math.max(
    0,
    (correctSelected.length - incorrectSelected.length) / correctIds.length
  );

  const isCorrect =
    correctSelected.length === correctIds.length &&
    incorrectSelected.length === 0;

  return { isCorrect, score };
}

/** Total puzzle counts for reference / analytics */
export const PUZZLE_COUNTS = {
  webdev: webdevPuzzles.length,
  pm: pmPuzzles.length,
  qa: qaPuzzles.length,
  subboss: subbossPuzzles.length,
  finalboss: finalbossPuzzles.length,
  total:
    webdevPuzzles.length +
    pmPuzzles.length +
    qaPuzzles.length +
    subbossPuzzles.length +
    finalbossPuzzles.length,
} as const;
