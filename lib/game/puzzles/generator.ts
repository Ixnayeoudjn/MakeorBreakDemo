import { Puzzle, PuzzleRole, PuzzleLoop } from "./types";
import { getRandomPuzzle } from "./index";

// ─── Context ──────────────────────────────────────────────────────────────────

/**
 * Runtime context passed to the Gemini generator so questions are
 * fully connected to the live match situation.
 */
export interface PuzzleContext {
  /** The intern who will answer this puzzle */
  activePlayer: {
    displayName: string;
    classId: string;
  };
  /** All interns currently in the session (including the active one) */
  allPlayers: {
    displayName: string;
    classId: string;
    hp: number;
  }[];
  /** 0–100 — how far through the sprint the team is */
  sprintProgress: number;
  /** 0–100 — remaining boss health */
  bossHp: number;
  /**
   * Current game zone, one of:
   * "level1" | "level2" | "subboss" | "level3" | "finalboss"
   */
  zone: string;
  /** Active card effect IDs in play (e.g. ["scope_wall", "fault_line"]) */
  activeEffects: string[];
  /** Titles of the last few puzzles seen — so Gemini avoids repeating them */
  recentPuzzleTitles: string[];
  /** Puzzle IDs already seen this session — used by the static fallback to avoid repeats */
  excludeIds?: string[];
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

/** Maps classId to the human-facing intern title used in lore/flavour text. */
const CLASS_LABEL: Record<string, string> = {
  webdev: "Web Dev Intern",
  pm: "PM Intern",
  qa: "QA Intern",
  bizdev: "Biz Dev Intern",
  operations: "Operations Intern",
  mobile: "Mobile Dev Intern",
  devops: "DevOps Intern",
  design: "Design Intern",
  productowner: "Product Owner",
};

function classLabel(classId: string): string {
  return CLASS_LABEL[classId] ?? classId;
}

/** Converts the zone key to a dramatic in-world description for the prompt. */
function zoneNarrative(zone: string, sprintProgress: number): string {
  switch (zone) {
    case "finalboss":
      return `FINAL BOSS PHASE — sprint at ${sprintProgress}%, the Micromanager is raging. Every mistake could end the session.`;
    case "subboss":
      return `SUB-BOSS ENCOUNTER — sprint at ${sprintProgress}%, the Micromanager has appeared mid-sprint. Tension is high.`;
    case "level3":
      return `Late sprint (Level 3) — sprint at ${sprintProgress}%, pressure is intense. Puzzles must be hard and technically precise.`;
    case "level2":
      return `Mid sprint (Level 2) — sprint at ${sprintProgress}%, the team is finding their rhythm. Intermediate difficulty.`;
    default:
      return `Early sprint (Level 1) — sprint at ${sprintProgress}%, the team is just warming up. Puzzles should be approachable but real.`;
  }
}

/** Converts active effect IDs into flavour sentences for the prompt. */
function effectsNarrative(effects: string[]): string {
  if (effects.length === 0) return "No active card effects are in play.";
  const descriptions: Record<string, string> = {
    scope_wall:
      "A Scope Wall card is active — the team is shielded from splash damage on this ticket.",
    milestone_marker:
      "A Milestone Marker is active — a successful solve grants bonus sprint progress.",
    fault_line:
      "A Fault Line card is active — any bug dealt this ticket hits harder.",
  };
  return effects
    .map((e) => descriptions[e] ?? `Effect "${e}" is active.`)
    .join(" ");
}

// ─── Generator ────────────────────────────────────────────────────────────────

// In-memory cache for generated puzzles so that multiple clients can look them up by ID
export const generatedPuzzlesCache = new Map<string, Puzzle>();

// Short-lived per-role+loop cache: prevents hammering the API when a puzzle is requested
// multiple times in quick succession (e.g. on page refresh mid-generation).
// Entries expire after 60 seconds so a fresh puzzle can be generated next turn.
const inFlightCache = new Map<string, { puzzle: Puzzle; expiresAt: number }>();
const IN_FLIGHT_TTL_MS = 60_000;

/**
 * Generates a puzzle dynamically using Gemini API.
 * Falls back to a random static puzzle if API key is missing, invalid, or query fails.
 *
 * @param role      - Which intern class this puzzle is for
 * @param loop      - Which game loop/phase this puzzle belongs to
 * @param context   - Optional live match context that enriches the prompt
 */
export async function generateAIPuzzle(
  role: PuzzleRole,
  loop: PuzzleLoop,
  context?: PuzzleContext
): Promise<Puzzle> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "placeholder-api-key" || apiKey === "your-gemini-api-key") {
    console.warn("GEMINI_API_KEY is not configured. Falling back to a random static puzzle.");
    return getFallbackPuzzle(role, loop, context?.excludeIds);
  }

  // Return a cached recent puzzle if the same role+loop was just generated
  const cacheKey = `${role}-${loop}`;
  const cached = inFlightCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    // Clone with a fresh timestamp so IDs don’t collide
    const clone: Puzzle = { ...cached.puzzle, id: `ai-puz-${Date.now()}-cached` };
    generatedPuzzlesCache.set(clone.id, clone);
    return clone;
  }

  // ── Build context-aware narrative sections ──────────────────────────────────

  const activeName = context?.activePlayer.displayName ?? "the active intern";
  const activeClass = context ? classLabel(context.activePlayer.classId) : classLabel(role);

  const teammatesSentence =
    context && context.allPlayers.length > 1
      ? `Their teammates are: ${context.allPlayers
          .filter((p) => p.displayName !== context.activePlayer.displayName)
          .map((p) => `${p.displayName} (${classLabel(p.classId)}, ${p.hp} HP)`)
          .join(", ")}.`
      : "They are playing solo.";

  const zoneSentence = context
    ? zoneNarrative(context.zone, context.sprintProgress)
    : `The puzzle is for loop ${loop}.`;

  const bossSentence = context
    ? `The Micromanager boss currently has ${context.bossHp} HP remaining.`
    : "";

  const effectsSentence = context ? effectsNarrative(context.activeEffects) : "";

  const recentSentence =
    context && context.recentPuzzleTitles.length > 0
      ? `Recent puzzles the team has already faced (DO NOT repeat these scenarios): ${context.recentPuzzleTitles.join(", ")}.`
      : "This is the first AI-generated puzzle of the session.";

  // ── Role-specific puzzle rules ──────────────────────────────────────────────

  const roleRules: Record<string, string> = {
    webdev:
      "For 'webdev': focus on syntax issues, logic bugs, React lifecycle mistakes, async/await pitfalls, database queries, HTTP methods, CORS, or Git conflicts.",
    pm:
      "For 'pm': focus on prioritisation, scope control, stakeholder alignment, sprint planning, agile dynamics, or resource allocation.",
    qa:
      "For 'qa': focus on boundary checking, API payload flaws, security risks (SQLi, XSS, IDOR), test coverage gaps, or duplicate/edge-case detection.",
    bizdev:
      "For 'bizdev': focus on market research insights, stakeholder buy-in, monetization strategies, competitor analysis, business development, client relations, or synthesizing data/insights.",
    operations:
      "For 'operations': focus on process optimization, automation sequences, pipeline configuration, disaster recovery/backups, resource scaling, system stability, or security compliance.",
    any:
      "This is a cross-role challenge. Make it broadly applicable to the whole team.",
  };
  const roleRule = roleRules[role] ?? roleRules["any"];

  // ── System instruction ──────────────────────────────────────────────────────

  const systemInstruction = `You are a coding game designer for 'Make or Break: The Intern Trials', a retro multiplayer survival game for developer onboarding.

MATCH SITUATION RIGHT NOW:
- Active player: ${activeName} (${activeClass})
- ${teammatesSentence}
- ${zoneSentence}
- ${bossSentence}
- ${effectsSentence}
- ${recentSentence}

YOUR TASK:
Generate a single puzzle ticket for ${activeName} that is:
1. Thematically connected to the current match situation described above.
2. Appropriate for the role '${role}' and difficulty level '${loop}'.
3. Technically accurate — correct answers must genuinely be correct.
4. Written in the game's retro, high-stakes intern-survival flavour.
5. NOT a repeat of the recent puzzle titles listed above.

ROLE GUIDANCE:
${roleRule}

ANSWER OPTION RULES:
- For type='single', exactly one option must have isCorrect=true.
- For type='multi', multiple options can have isCorrect=true.
- If an option includes code, put it in the 'code' property.
- Options must be meaningfully distinct — no trick duplicates.

DIFFICULTY CALIBRATION:
- level1 / loop 1: straightforward, clear symptom → fix. Timer ~75–90s.
- level2 / loop 2: slightly subtle, requires understanding of the root cause. Timer ~50–70s.
- level3 / loop 3: nuanced, advanced pattern recognition required. Timer ~30–50s.
- subboss: dramatic scenario, multiple angles to consider. Timer ~60s.
- finalboss: hardest possible question for this role. Extremely high stakes narrative. Timer ~45s.`;

  // ── User prompt ─────────────────────────────────────────────────────────────

  const userPrompt = `Create a unique puzzle ticket for ${activeName} (${activeClass}).

The scenario should feel grounded in the current match situation: ${zoneSentence.toLowerCase()} ${context?.activeEffects.length ? effectsSentence : ""}

Make the title punchy and memorable. The scenario should pull the player into the moment — make it feel like something that could go wrong RIGHT NOW in this sprint.`;

  // ── API call (with one retry on transient failures) ───────────────────────

  const attemptRequest = async (): Promise<Response> => {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: userPrompt }],
            },
          ],
          systemInstruction: {
            parts: [{ text: systemInstruction }],
          },
          generationConfig: {
            responseMimeType: "application/json",
            responseSchema: {
              type: "OBJECT",
              properties: {
                id: { type: "STRING" },
                title: { type: "STRING" },
                role: { type: "STRING", enum: ["webdev", "pm", "qa", "bizdev", "operations", "any"] },
                loop: { type: "STRING" },
                timer: { type: "INTEGER" },
                hintCost: { type: "INTEGER" },
                scenario: { type: "STRING" },
                brokenCode: { type: "STRING" },
                context: { type: "STRING" },
                task: { type: "STRING" },
                type: { type: "STRING", enum: ["single", "multi"] },
                options: {
                  type: "ARRAY",
                  items: {
                    type: "OBJECT",
                    properties: {
                      id: { type: "STRING" },
                      label: { type: "STRING" },
                      code: { type: "STRING" },
                      isCorrect: { type: "BOOLEAN" },
                    },
                    required: ["id", "label", "isCorrect"],
                  },
                },
                explanation: { type: "STRING" },
                hasBugDisruption: { type: "BOOLEAN" },
              },
              required: [
                "id",
                "title",
                "role",
                "loop",
                "timer",
                "hintCost",
                "scenario",
                "task",
                "type",
                "options",
                "explanation",
                "hasBugDisruption",
              ],
            },
          },
        }),
      }
    );
    return res;
  };

  try {
    let response = await attemptRequest();

    // On rate-limit or server error: wait 1s and retry once
    if (response.status === 429 || response.status >= 500) {
      console.warn(`[AI Puzzle Generation] ${response.status} — retrying in 1s...`);
      await new Promise((r) => setTimeout(r, 1000));
      response = await attemptRequest();
    }

    if (!response.ok) {
      const errBody = await response.text().catch(() => "(could not read body)");
      throw new Error(`Gemini API error: ${response.status} ${response.statusText} — ${errBody.slice(0, 300)}`);
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      throw new Error("Empty response from Gemini model");
    }

    const puzzle = JSON.parse(text) as Puzzle;

    // Ensure loop is typed properly (can be numeric or string)
    if (puzzle.loop === undefined || puzzle.loop === null || (typeof loop === "number" && isNaN(Number(puzzle.loop)))) {
      puzzle.loop = loop;
    } else if (typeof loop === "number") {
      puzzle.loop = Number(puzzle.loop) as PuzzleLoop;
    } else {
      puzzle.loop = String(puzzle.loop) as PuzzleLoop;
    }

    // Prefix ID to avoid collision and keep it clearly marked as AI-generated
    puzzle.id = `ai-puz-${Date.now()}-${puzzle.id}`;

    // Store in both caches
    generatedPuzzlesCache.set(puzzle.id, puzzle);
    inFlightCache.set(cacheKey, { puzzle, expiresAt: Date.now() + IN_FLIGHT_TTL_MS });

    return puzzle;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[AI Puzzle Generation] FAILED —", msg);
    return getFallbackPuzzle(role, loop, context?.excludeIds);
  }
}

// ─── Fallback ─────────────────────────────────────────────────────────────────

function getFallbackPuzzle(
  role: PuzzleRole,
  loop: PuzzleLoop,
  excludeIds: string[] = []
): Puzzle {
  const puzzle = getRandomPuzzle(role, loop, excludeIds);
  if (!puzzle) {
    throw new Error(`No fallback puzzle available for role: ${role}, loop: ${loop}`);
  }
  // Clone the static puzzle and give it a dynamic ID to simulate AI generation
  const cloned: Puzzle = {
    ...puzzle,
    id: `ai-fallback-${Date.now()}-${puzzle.id}`,
    title: `[AI Fallback] ${puzzle.title}`,
  };
  generatedPuzzlesCache.set(cloned.id, cloned);
  return cloned;
}
