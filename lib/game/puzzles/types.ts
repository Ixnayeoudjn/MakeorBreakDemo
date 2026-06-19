/** Role that a puzzle belongs to (or 'any' for cross-role sub/final boss tickets) */
export type PuzzleRole = "webdev" | "pm" | "qa" | "bizdev" | "operations" | "any";

/** Which loop / phase the puzzle appears in */
export type PuzzleLoop = 1 | 2 | 3 | "subboss" | "finalboss";

/**
 * single  – player picks exactly one correct option
 * multi   – player selects all correct options (e.g. QA edge-case hunts, PM block lists)
 */
export type PuzzleType = "single" | "multi";

export interface PuzzleOption {
  /** Short unique key within the puzzle, e.g. "a", "b", "c" */
  id: string;
  /** Human-readable label shown in the option card */
  label: string;
  /** Optional: raw code snippet rendered in a code block alongside the label */
  code?: string;
  /** Whether this option is (one of) the correct answer(s) */
  isCorrect: boolean;
}

export interface Puzzle {
  /** Unique ticket ID, e.g. "WD-L1-01", "SB-03", "FB-QA-01" */
  id: string;
  /** Short display title */
  title: string;
  /** Which class this puzzle targets */
  role: PuzzleRole;
  /** Loop / phase this puzzle belongs to */
  loop: PuzzleLoop;
  /** Timer in seconds */
  timer: number;
  /** AP cost to use a hint (0 = free) */
  hintCost: number;
  /** Narrative setup shown to the player */
  scenario: string;
  /** Optional broken code/state displayed in a code block */
  brokenCode?: string;
  /** Optional context clue displayed below broken code */
  context?: string;
  /** Instruction text telling the player what to do */
  task: string;
  /** Interaction model for this puzzle */
  type: PuzzleType;
  /** All selectable options */
  options: PuzzleOption[];
  /** Explanation revealed after the puzzle resolves */
  explanation: string;
  /** Whether bug-disruption overlays are active during this puzzle */
  hasBugDisruption: boolean;
}
