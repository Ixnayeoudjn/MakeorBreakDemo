import { Puzzle, PuzzleRole, PuzzleLoop } from "./types";
import { getRandomPuzzle } from "./index";

// In-memory cache for generated puzzles so that multiple clients can look them up by ID
export const generatedPuzzlesCache = new Map<string, Puzzle>();

/**
 * Generates a puzzle dynamically using Gemini API.
 * Falls back to a random static puzzle if API key is missing, invalid, or query fails.
 */
export async function generateAIPuzzle(
  role: PuzzleRole,
  loop: PuzzleLoop
): Promise<Puzzle> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "placeholder-api-key" || apiKey === "your-gemini-api-key") {
    console.warn("GEMINI_API_KEY is not configured. Falling back to a random static puzzle.");
    return getFallbackPuzzle(role, loop);
  }

  const systemInstructions = `You are a coding game designer. Generate a retro-themed, developer-oriented puzzle for 'Make or Break: The Intern Trials'.
The puzzle MUST be for the role '${role}' and level '${loop}'.
Make it extremely engaging, with real technical scenarios.
Rules:
- For 'webdev': syntax issues, logic bugs, React lifecycle mistakes, database queries.
- For 'pm': prioritisation, scope control, stakeholder alignment, agile team dynamics.
- For 'qa': boundary checking, API payload flaws, security risks (SQLi, XSS), duplicate checkouts.
- Options must have clear descriptions. If the option includes code, provide it in the 'code' property.
- For type='single', exactly one option must have isCorrect=true.
- For type='multi', multiple options must have isCorrect=true.`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `Create a unique puzzle for the role: ${role} and level: ${loop}. Make sure the title is catchy.`,
                },
              ],
            },
          ],
          systemInstruction: {
            parts: [{ text: systemInstructions }],
          },
          generationConfig: {
            responseMimeType: "application/json",
            responseSchema: {
              type: "OBJECT",
              properties: {
                id: { type: "STRING" },
                title: { type: "STRING" },
                role: { type: "STRING", enum: ["webdev", "pm", "qa", "any"] },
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

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      throw new Error("Empty response from Gemini model");
    }

    const puzzle = JSON.parse(text) as Puzzle;
    
    // Ensure loop is typed properly (can be numeric or string)
    if (typeof loop === "number") {
      puzzle.loop = Number(puzzle.loop) as PuzzleLoop;
    } else {
      puzzle.loop = String(puzzle.loop) as PuzzleLoop;
    }

    // Prefix ID to avoid collision and keep it clearly marked as AI-generated
    puzzle.id = `ai-puz-${Date.now()}-${puzzle.id}`;

    // Cache the puzzle in server memory
    generatedPuzzlesCache.set(puzzle.id, puzzle);

    return puzzle;
  } catch (err) {
    console.error("AI Puzzle Generation failed:", err);
    return getFallbackPuzzle(role, loop);
  }
}

function getFallbackPuzzle(role: PuzzleRole, loop: PuzzleLoop): Puzzle {
  const puzzle = getRandomPuzzle(role, loop, []);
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
