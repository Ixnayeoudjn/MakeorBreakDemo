import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getPuzzleById } from "@/lib/game/puzzles";
import { generatedPuzzlesCache } from "@/lib/game/puzzles/generator";
import { Puzzle } from "@/lib/game/puzzles/types";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params;
    const { searchParams } = new URL(request.url);
    const puzzleId = searchParams.get("id");

    if (!code || !puzzleId) {
      return NextResponse.json(
        { error: "Missing required query parameters: code, id" },
        { status: 400 }
      );
    }

    // 1. Try static list lookup
    const staticPuzzle = getPuzzleById(puzzleId);
    if (staticPuzzle) {
      return NextResponse.json({ puzzle: staticPuzzle });
    }

    // 2. Try server-side memory cache
    const cachedPuzzle = generatedPuzzlesCache.get(puzzleId);
    if (cachedPuzzle) {
      return NextResponse.json({ puzzle: cachedPuzzle });
    }

    // 3. Fallback: Search historical EventLogs in the database
    const uppercaseCode = code.toUpperCase();
    const room = await prisma.room.findUnique({
      where: { code: uppercaseCode },
      include: { eventLogs: true },
    });

    if (room) {
      // Find any event log representing an AI generated puzzle that matches the ID
      const matchingLog = room.eventLogs.find((log) => {
        const payload = log.payload as Record<string, unknown>;
        const puzzle = payload?.puzzle as Record<string, unknown> | undefined;
        return puzzle?.id === puzzleId;
      });

      if (matchingLog) {
        const payload = matchingLog.payload as Record<string, unknown>;
        const puzzle = payload.puzzle as unknown as Puzzle;
        // Warm up cache for future lookups
        generatedPuzzlesCache.set(puzzleId, puzzle);
        return NextResponse.json({ puzzle });
      }
    }

    return NextResponse.json({ error: "Puzzle not found" }, { status: 404 });
  } catch (error) {
    console.error("Error retrieving active puzzle:", error);
    const message = error instanceof Error ? error.message : String(error);
    return NextResponse.json(
      { error: `Failed to retrieve active puzzle: ${message}` },
      { status: 500 }
    );
  }
}
