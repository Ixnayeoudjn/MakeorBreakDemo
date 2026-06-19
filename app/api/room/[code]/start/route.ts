import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { pusherServer } from "@/lib/pusher/server";
import { GLOBAL_MATCH_DURATION_MS } from "@/lib/game/constants";
import { getRandomPuzzle } from "@/lib/game/puzzles";
import { dealCardHand } from "@/lib/game/engine";
import { CLASS_CARDS, Card } from "@/lib/game/cards";
import { Player } from "@/lib/game/types";
import { Player as PrismaPlayer } from "@prisma/client";

function mapDbPlayerToPlayer(p: PrismaPlayer): Player {
  const cardIds = p.cards ? p.cards.split(",").filter(Boolean) : [];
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
    if (!code) {
      return NextResponse.json(
        { error: "Room code is required" },
        { status: 400 }
      );
    }

    const uppercaseCode = code.toUpperCase();

    // Fetch room with all players (ordered by join time = turn order)
    const room = await prisma.room.findUnique({
      where: { code: uppercaseCode },
      include: {
        players: { orderBy: { joinedAt: "asc" } },
      },
    });

    if (!room) {
      return NextResponse.json(
        { error: "Room session not found" },
        { status: 404 }
      );
    }

    const players = room.players;
    if (players.length === 0) {
      return NextResponse.json(
        { error: "No players in room" },
        { status: 400 }
      );
    }

    const firstPlayer = players[0];
    const globalTimerEndsAt = new Date(Date.now() + GLOBAL_MATCH_DURATION_MS);

    // Deal initial cards to each player and save to database
    const dealPromises = players.map((p) => {
      const initialHand = dealCardHand(p.classId);
      const cardIds = initialHand.map((c) => c.id).join(",");
      return prisma.player.update({
        where: { id: p.id },
        data: {
          cards: cardIds,
          cardsRemaining: initialHand.length,
        },
      });
    });
    await Promise.all(dealPromises);

    // Fetch updated players
    const updatedPlayers = await prisma.player.findMany({
      where: { roomId: room.id },
      orderBy: { joinedAt: "asc" },
    });

    const mappedPlayers = updatedPlayers.map(mapDbPlayerToPlayer);

    // Update room status to 'active'
    await prisma.room.update({
      where: { id: room.id },
      data: { status: "active" },
    });

    const CLASS_TO_ROLE: Record<string, "webdev" | "pm" | "qa"> = {
      webdev: "webdev",
      pm: "pm",
      qa: "qa",
    };
    const firstPlayerRole = CLASS_TO_ROLE[firstPlayer.classId] ?? "webdev";
    const initialPuzzle = getRandomPuzzle(firstPlayerRole, 1, []);
    const initialPuzzleId = initialPuzzle ? initialPuzzle.id : null;

    // Upsert GameState row — create if not exists, reset if re-starting
    const gameState = await prisma.gameState.upsert({
      where: {
        // Use a unique field — roomId with first record
        id: (await prisma.gameState.findFirst({ where: { roomId: room.id } }))?.id ?? "new",
      },
      create: {
        roomId: room.id,
        sprintProgress: 0,
        currentTicketRole: firstPlayer.classId,
        currentPuzzleId: initialPuzzleId,
        turnPhase: "active_puzzle",
        bossActive: true,
        bossHp: 100,
        ticketsSolved: 0,
        ticketsFailed: 0,
        globalTimerEndsAt,
        ticketTimerEndsAt: null,
      },
      update: {
        sprintProgress: 0,
        currentTicketRole: firstPlayer.classId,
        currentPuzzleId: initialPuzzleId,
        turnPhase: "active_puzzle",
        bossActive: true,
        bossHp: 100,
        ticketsSolved: 0,
        ticketsFailed: 0,
        globalTimerEndsAt,
        ticketTimerEndsAt: null,
        updatedAt: new Date(),
      },
    });

    // Write match-started event log
    await prisma.eventLog.create({
      data: {
        roomId: room.id,
        eventType: "match_started",
        payload: {
          activePlayerId: firstPlayer.id,
          playerCount: players.length,
        },
      },
    });

    // Broadcast match-started with full initial state
    try {
      await pusherServer.trigger(`room-${uppercaseCode}`, "match-started", {
        gameState,
        players: mappedPlayers,
        activePlayerId: firstPlayer.id,
      });
    } catch (pusherError) {
      console.warn("Pusher match-started broadcast failed:", pusherError);
    }

    return NextResponse.json({
      success: true,
      gameState,
      players: mappedPlayers,
      activePlayerId: firstPlayer.id,
    });
  } catch (error) {
    console.error("Error starting match:", error);
    const message = error instanceof Error ? error.message : String(error);
    return NextResponse.json(
      { error: `Failed to transition match to active: ${message}` },
      { status: 500 }
    );
  }
}
