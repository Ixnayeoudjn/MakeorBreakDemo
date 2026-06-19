import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { pusherServer } from "@/lib/pusher/server";
import { CLASS_CARDS, Card } from "@/lib/game/cards";
import { Player } from "@/lib/game/types";
import { Player as PrismaPlayer } from "@prisma/client";
import { getPuzzleById } from "@/lib/game/puzzles";
import { generatedPuzzlesCache } from "@/lib/game/puzzles/generator";
import { Puzzle } from "@/lib/game/puzzles/types";

interface ExtendedPlayer {
  id: string;
  roomId: string;
  sessionToken: string;
  displayName: string;
  avatarColor: string;
  classId: string;
  hp: number;
  ap: number;
  cardsRemaining: number;
  isCrashed: boolean;
  isHost: boolean;
  joinedAt: Date;
  cards?: string;
}

interface ExtendedGameState {
  id: string;
  roomId: string;
  sprintProgress: number;
  currentTicketRole: string | null;
  currentPuzzleId: string | null;
  turnPhase: string;
  bossActive: boolean;
  bossHp: number;
  globalTimerEndsAt: Date | null;
  ticketTimerEndsAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  activeEffects?: string;
  ticketsSolved: number;
  ticketsFailed: number;
}

function mapDbPlayerToPlayer(p: PrismaPlayer): Player {
  const dbPlayer = p as unknown as ExtendedPlayer;
  const cardIds = dbPlayer.cards ? dbPlayer.cards.split(",").filter(Boolean) : [];
  const cards = cardIds.map((id: string) => CLASS_CARDS.find((c) => c.id === id)).filter(Boolean) as Card[];
  return {
    id: p.id,
    roomId: p.roomId,
    sessionToken: p.sessionToken,
    displayName: p.displayName,
    avatarColor: p.avatarColor,
    classId: p.classId,
    hp: p.hp,
    ap: p.ap,
    cardsRemaining: p.cardsRemaining,
    cards,
    isCrashed: p.isCrashed,
    isHost: p.isHost,
    joinedAt: p.joinedAt instanceof Date ? p.joinedAt.toISOString() : p.joinedAt,
  };
}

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

    // Fetch room, players, and game state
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
      return NextResponse.json({ error: "Game state not found" }, { status: 404 });
    }

    const player = room.players.find((p) => p.id === playerId);
    if (!player) {
      return NextResponse.json({ error: "Player not found" }, { status: 404 });
    }

    const puzzleId = rawGameState.currentPuzzleId;
    if (!puzzleId) {
      return NextResponse.json({ error: "No active puzzle found" }, { status: 400 });
    }

    // Find the active puzzle definition
    let puzzle: Puzzle | null = getPuzzleById(puzzleId) ?? null;
    if (!puzzle) {
      puzzle = generatedPuzzlesCache.get(puzzleId) || null;
    }
    if (!puzzle) {
      const matchingLog = room.eventLogs.find((log) => {
        const payload = log.payload as Record<string, unknown>;
        const puzzleObj = payload?.puzzle as Record<string, unknown> | undefined;
        return puzzleObj?.id === puzzleId;
      });
      if (matchingLog) {
        const payload = matchingLog.payload as Record<string, unknown>;
        puzzle = payload.puzzle as unknown as Puzzle;
      }
    }

    if (!puzzle) {
      return NextResponse.json({ error: "Active puzzle definition not found" }, { status: 404 });
    }

    const hintCost = puzzle.hintCost;

    // Validate AP
    if (player.ap < hintCost) {
      return NextResponse.json({ error: "Insufficient AP for hint" }, { status: 400 });
    }

    // Deduct AP
    const nextAp = Math.max(0, player.ap - hintCost);
    await prisma.player.update({
      where: { id: playerId },
      data: { ap: nextAp },
    });

    // Generate Hint using Gemini API if configured
    let hintText = "";
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== "placeholder-api-key" && apiKey !== "your-gemini-api-key") {
      try {
        const systemInstructions = `You are a helpful coding game master assistant.
Generate a concise, highly helpful, and easy-to-understand hint for the player.
Rules:
1. Output ONLY the natural hint sentences. Do NOT include any prefixes like "HINT:", "SYSTEM HINT:", or command prompts.
2. Do NOT mention option identifiers (like "Option A", "A", "b", etc.) or correct/incorrect status labels.
3. Make the hint easy and direct: explain simply what needs to be fixed or what logic/concept the correct option represents. Point the player clearly to the right solution.
4. Keep the hint short (1-2 sentences).
5. Write in clear, standard English. Do NOT introduce any typos, abbreviations, leetspeak, or corrupted/glitched characters.`;

        const promptText = `Puzzle Title: ${puzzle.title}
Role: ${puzzle.role}
Loop: ${puzzle.loop}
Scenario: ${puzzle.scenario}
Task: ${puzzle.task}
Broken Code: ${puzzle.brokenCode || "None"}
Explanation: ${puzzle.explanation || "None"}
Options: ${JSON.stringify(puzzle.options.map((o) => ({ label: o.label, code: o.code, isCorrect: o.isCorrect })))}`;

        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ parts: [{ text: promptText }] }],
              systemInstruction: { parts: [{ text: systemInstructions }] },
              generationConfig: {
                responseMimeType: "text/plain",
                maxOutputTokens: 300,
              },
            }),
          }
        );

        if (response.ok) {
          const data = await response.json();
          hintText = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "";
        } else {
          console.warn(`Gemini hint generation API returned status ${response.status}`);
        }
      } catch (err) {
        console.error("Gemini hint generation failed:", err);
      }
    }

    if (!hintText) {
      // Fallback hint from explanation
      hintText = puzzle.explanation || "No hint details decrypted. Keep debugging!";
    }

    // Write EventLog entry
    const newEventLog = await prisma.eventLog.create({
      data: {
        roomId: room.id,
        eventType: "hint_used",
        payload: {
          playerId,
          playerName: player.displayName,
          hintCost,
        },
      },
    });

    // Fetch updated players and game state to broadcast
    const updatedPlayersFromDb = await prisma.player.findMany({
      where: { roomId: room.id },
      orderBy: { joinedAt: "asc" },
    });

    const mappedPlayers = updatedPlayersFromDb.map(mapDbPlayerToPlayer);

    const rawExt = rawGameState as unknown as ExtendedGameState;
    const mappedGameState = {
      id: rawGameState.id,
      roomId: rawGameState.roomId,
      sprintProgress: rawGameState.sprintProgress,
      currentTicketRole: rawGameState.currentTicketRole,
      currentPuzzleId: rawGameState.currentPuzzleId,
      turnPhase: rawGameState.turnPhase,
      bossActive: rawGameState.bossActive,
      bossHp: rawGameState.bossHp,
      activeEffects: rawExt.activeEffects ?? "",
      globalTimerEndsAt: rawGameState.globalTimerEndsAt?.toISOString() ?? null,
      ticketTimerEndsAt: rawGameState.ticketTimerEndsAt?.toISOString() ?? null,
      ticketsSolved: rawExt.ticketsSolved ?? 0,
      ticketsFailed: rawExt.ticketsFailed ?? 0,
      createdAt: rawGameState.createdAt.toISOString(),
      updatedAt: rawGameState.updatedAt.toISOString(),
    };

    // Broadcast updated player states
    try {
      await pusherServer.trigger(`room-${uppercaseCode}`, "game-state-updated", {
        players: mappedPlayers,
        gameState: mappedGameState,
        newEventLog: {
          id: newEventLog.id,
          eventType: "hint_used",
          payload: {
            playerName: player.displayName,
            hintCost,
          },
          createdAt: newEventLog.createdAt.toISOString(),
        },
      });
    } catch (pusherError) {
      console.warn("Pusher hint-used broadcast failed:", pusherError);
    }

    return NextResponse.json({
      success: true,
      hint: hintText,
      players: mappedPlayers,
      gameState: mappedGameState,
    });
  } catch (error) {
    console.error("Error processing hint request:", error);
    const message = error instanceof Error ? error.message : String(error);
    return NextResponse.json(
      { error: `Failed to process hint request: ${message}` },
      { status: 500 }
    );
  }
}
