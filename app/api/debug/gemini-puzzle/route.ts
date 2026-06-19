import { NextResponse } from "next/server";
import { generateAIPuzzle } from "@/lib/game/puzzles/generator";

/**
 * Runs the actual generateAIPuzzle function used in production
 * so you can see exactly what succeeds or fails.
 * Visit: GET /api/debug/gemini-puzzle
 */
export async function GET() {
  const start = Date.now();
  try {
    const puzzle = await generateAIPuzzle("webdev", 1, {
      activePlayer: { displayName: "Debug Player", classId: "webdev" },
      allPlayers: [{ displayName: "Debug Player", classId: "webdev", hp: 100 }],
      sprintProgress: 20,
      bossHp: 100,
      zone: "level1",
      activeEffects: [],
      recentPuzzleTitles: [],
      excludeIds: [],
    });

    return NextResponse.json({
      success: true,
      elapsedMs: Date.now() - start,
      isFallback: puzzle.id.startsWith("ai-fallback-"),
      isAI: puzzle.id.startsWith("ai-puz-"),
      puzzleId: puzzle.id,
      puzzleTitle: puzzle.title,
      optionCount: puzzle.options.length,
    });
  } catch (err) {
    return NextResponse.json({
      success: false,
      elapsedMs: Date.now() - start,
      error: err instanceof Error ? err.message : String(err),
    });
  }
}
