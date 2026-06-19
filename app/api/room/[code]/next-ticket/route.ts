import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { pusherServer } from "@/lib/pusher/server";
import { GameState, Player } from "@/lib/game/types";
import { CLASS_CARDS } from "@/lib/game/cards";
import { getPuzzlesForRole } from "@/lib/game/puzzles";
import { generateAIPuzzle } from "@/lib/game/puzzles/generator";
import { Puzzle } from "@/lib/game/puzzles/types";
import { Prisma } from "@prisma/client";



export async function POST(
  request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params;
    const body = await request.json();
    const { playerId } = body as { playerId: string };

    if (!code || !playerId) {
      return NextResponse.json(
        { error: "Missing required fields: code, playerId" },
        { status: 400 }
      );
    }

    const uppercaseCode = code.toUpperCase();

    // Fetch room with players (ordered by join time = canonical turn order) and eventLogs
    const room = await prisma.room.findUnique({
      where: { code: uppercaseCode },
      include: {
        players: { orderBy: { joinedAt: "asc" } },
        gameState: true,
        eventLogs: true,
      },
    });

    if (!room) {
      return NextResponse.json({ error: "Room not found" }, { status: 404 });
    }

    const rawGameState = room.gameState[0];
    if (!rawGameState) {
      return NextResponse.json(
        { error: "No active game state found" },
        { status: 400 }
      );
    }

    // Verify requesting player is the current active role
    const requestingPlayer = room.players.find((p) => p.id === playerId);
    if (!requestingPlayer) {
      return NextResponse.json({ error: "Player not in room" }, { status: 403 });
    }

    if (rawGameState.currentTicketRole !== requestingPlayer.classId) {
      return NextResponse.json(
        { error: "Not your turn or class role mismatch" },
        { status: 403 }
      );
    }

    // Verify we are in the resolution phase
    if (rawGameState.turnPhase !== "resolution") {
      return NextResponse.json(
        { error: "Cannot transition ticket, turn is not in resolution phase" },
        { status: 400 }
      );
    }

    // Map Prisma records to game types
    const players: Player[] = room.players.map((p) => ({
      id: p.id,
      roomId: p.roomId,
      sessionToken: p.sessionToken,
      displayName: p.displayName,
      avatarColor: p.avatarColor,
      classId: p.classId,
      hp: p.hp,
      ap: p.ap,
      cardsRemaining: p.cardsRemaining,
      cards: CLASS_CARDS.filter((c) => c.classId === p.classId),
      isCrashed: p.isCrashed,
      isHost: p.isHost,
      joinedAt: p.joinedAt.toISOString(),
    }));

    // --- Rotate active player ---
    const currentIdx = players.findIndex((p) => p.id === playerId);
    const nextIdx = (currentIdx + 1) % players.length;
    const nextActivePlayer = players[nextIdx];
    const nextActivePlayerId = nextActivePlayer.id;

    // Determine puzzle level from sprint progress
    function getPuzzleLoop(progress: number): 1 | 2 | 3 | "subboss" | "finalboss" {
      if (progress >= 90) return "finalboss";
      if (progress >= 51) return 3;
      if (progress === 50) return "subboss";
      if (progress >= 25) return 2;
      return 1;
    }

    const CLASS_TO_ROLE: Record<string, "webdev" | "pm" | "qa"> = {
      webdev: "webdev",
      pm: "pm",
      qa: "qa",
    };
    const nextPlayerRole = CLASS_TO_ROLE[nextActivePlayer.classId] ?? "webdev";
    const nextLoop = getPuzzleLoop(rawGameState.sprintProgress);

    // Filter candidates by excluding already encountered puzzles in this match/room
    const encounteredIds = room.eventLogs
      .filter((el) => el.eventType === "puzzle_success" || el.eventType === "puzzle_fail")
      .map((el) => {
        const payload = el.payload as Record<string, unknown>;
        return payload?.puzzleId;
      })
      .filter(Boolean) as string[];

    // Include the current puzzle in the exclusions if any
    if (rawGameState.currentPuzzleId) {
      encounteredIds.push(rawGameState.currentPuzzleId);
    }

    const staticPool = getPuzzlesForRole(nextPlayerRole, nextLoop);
    const candidates = staticPool.filter((p) => !encounteredIds.includes(p.id));

    let nextPuzzle: Puzzle | null = null;
    if (candidates.length === 0) {
      // Static pool exhausted! Let's generate an AI puzzle
      console.warn(`Static pool exhausted for role ${nextPlayerRole} at loop ${nextLoop}. Generating AI puzzle...`);
      nextPuzzle = await generateAIPuzzle(nextPlayerRole, nextLoop);
      
      // Persist the AI-generated puzzle details in the room's EventLog
      await prisma.eventLog.create({
        data: {
          roomId: room.id,
          eventType: "ai_puzzle_generated",
          payload: {
            puzzle: nextPuzzle as unknown as Prisma.InputJsonValue,
          },
        },
      });
    } else {
      // Pick a random static puzzle from remaining candidates
      nextPuzzle = candidates[Math.floor(Math.random() * candidates.length)];
    }

    const nextPuzzleId = nextPuzzle ? nextPuzzle.id : null;


    // --- Persist updated GameState ---
    const updatedState = await prisma.gameState.update({
      where: { id: rawGameState.id },
      data: {
        currentTicketRole: nextActivePlayer.classId,
        currentPuzzleId: nextPuzzleId,
        turnPhase: "active_puzzle",
        updatedAt: new Date(),
      },
    });

    const rawExt = updatedState as unknown as { ticketsSolved?: number; ticketsFailed?: number; activeEffects?: string };

    const updatedGameState: GameState = {
      id: updatedState.id,
      roomId: updatedState.roomId,
      sprintProgress: updatedState.sprintProgress,
      currentTicketRole: updatedState.currentTicketRole,
      currentPuzzleId: updatedState.currentPuzzleId,
      turnPhase: updatedState.turnPhase,
      bossActive: updatedState.bossActive,
      bossHp: updatedState.bossHp,
      activeEffects: rawExt.activeEffects ?? "",
      globalTimerEndsAt: updatedState.globalTimerEndsAt?.toISOString() ?? null,
      ticketTimerEndsAt: updatedState.ticketTimerEndsAt?.toISOString() ?? null,
      ticketsSolved: rawExt.ticketsSolved ?? 0,
      ticketsFailed: rawExt.ticketsFailed ?? 0,
      createdAt: updatedState.createdAt.toISOString(),
      updatedAt: updatedState.updatedAt.toISOString(),
    };

    // --- Broadcast updated state to all clients ---
    try {
      await pusherServer.trigger(
        `room-${uppercaseCode}`,
        "game-state-updated",
        {
          gameState: updatedGameState,
          players,
          activePlayerId: nextActivePlayerId,
          newEventLog: null,
        }
      );
    } catch (pusherError) {
      console.warn("Pusher next-ticket broadcast failed:", pusherError);
    }

    return NextResponse.json({
      success: true,
      gameState: updatedGameState,
      players,
      activePlayerId: nextActivePlayerId,
    });
  } catch (error) {
    console.error("Error processing next-ticket transition:", error);
    const message = error instanceof Error ? error.message : String(error);
    return NextResponse.json(
      { error: `Failed to process next ticket: ${message}` },
      { status: 500 }
    );
  }
}
