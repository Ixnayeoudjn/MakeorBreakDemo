import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { pusherServer } from "@/lib/pusher/server";
import { resolveTurn, getZone } from "@/lib/game/engine";
import { GameState, Player } from "@/lib/game/types";
import { CLASS_CARDS, Card } from "@/lib/game/cards";
import { Player as PrismaPlayer } from "@prisma/client";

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
    const { playerId, isCorrect } = body as {
      playerId: string;
      isCorrect: boolean;
    };

    if (!code || !playerId || typeof isCorrect !== "boolean") {
      return NextResponse.json(
        { error: "Missing required fields: code, playerId, isCorrect" },
        { status: 400 }
      );
    }

    const uppercaseCode = code.toUpperCase();

    // Fetch room with players (ordered by join time = canonical turn order)
    const room = await prisma.room.findUnique({
      where: { code: uppercaseCode },
      include: {
        players: { orderBy: { joinedAt: "asc" } },
        gameState: true,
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

    // Map Prisma records to game types
    const players: Player[] = room.players.map(mapDbPlayerToPlayer);

    const rawExt = rawGameState as unknown as ExtendedGameState;

    const gameState: GameState = {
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

    // --- Deadline check ---
    if (
      gameState.globalTimerEndsAt &&
      new Date(gameState.globalTimerEndsAt) < new Date()
    ) {
      await pusherServer.trigger(`room-${uppercaseCode}`, "match-failed", {
        reason: "deadline_expired",
      });
      await prisma.room.update({
        where: { id: room.id },
        data: { status: "ended" },
      });
      return NextResponse.json({ success: true, result: "match_failed" });
    }

    // --- Resolve turn via game engine ---
    const { gameState: nextGameState, players: nextPlayers } = resolveTurn(
      gameState,
      players,
      playerId,
      isCorrect
    );

    // --- Derive updated counters ---
    const nextWithCounters: GameState = {
      ...nextGameState,
      ticketsSolved: gameState.ticketsSolved + (isCorrect ? 1 : 0),
      ticketsFailed: gameState.ticketsFailed + (!isCorrect ? 1 : 0),
    };

    // --- Persist updated GameState ---
    await prisma.gameState.update({
      where: { id: rawGameState.id },
      data: {
        sprintProgress: nextGameState.sprintProgress,
        bossHp: nextGameState.bossHp,
        bossActive: nextGameState.bossActive,
        activeEffects: nextGameState.activeEffects ?? "",
        turnPhase: "resolution",
        ticketsSolved: nextWithCounters.ticketsSolved,
        ticketsFailed: nextWithCounters.ticketsFailed,
        updatedAt: new Date(),
      },
    });

    // --- Persist all player HP/AP/Cards updates ---
    await Promise.all(
      nextPlayers.map((p) =>
        prisma.player.update({
          where: { id: p.id },
          data: {
            hp: p.hp,
            ap: p.ap,
            isCrashed: p.isCrashed,
            cards: p.cards ? p.cards.map((c) => c.id).join(",") : "",
            cardsRemaining: p.cards ? p.cards.length : 0,
          } as unknown as ExtendedPlayer,
        })
      )
    );

    // --- Write EventLog entry ---
    const eventType = isCorrect ? "puzzle_success" : "puzzle_fail";
    const submittingPlayer = players.find((p) => p.id === playerId);
    const newEventLog = await prisma.eventLog.create({
      data: {
        roomId: room.id,
        eventType,
        payload: {
          playerId,
          playerName: submittingPlayer?.displayName ?? "Unknown",
          isCorrect,
          sprintProgress: nextGameState.sprintProgress,
          bossHp: nextGameState.bossHp,
        },
      },
    });

    // Detect level transition
    const prevZone = getZone(gameState.sprintProgress);
    const nextZone = getZone(nextGameState.sprintProgress);
    const didAdvanceZone = nextGameState.sprintProgress > gameState.sprintProgress && prevZone !== nextZone;

    let transitionEventLog = null;
    if (didAdvanceZone) {
      transitionEventLog = await prisma.eventLog.create({
        data: {
          roomId: room.id,
          eventType: "level_transition",
          payload: {
            prevZone,
            nextZone,
            sprintProgress: nextGameState.sprintProgress,
          },
        },
      });
    }

    // --- Win / Loss condition check ---
    const anyPlayerCrashed = nextPlayers.some((p) => p.isCrashed);
    const matchWon = nextGameState.sprintProgress >= 100;
    const matchFailed = anyPlayerCrashed;

    if (matchWon || matchFailed) {
      await prisma.room.update({
        where: { id: room.id },
        data: { status: "ended" },
      });

      const endEvent = matchWon ? "match-won" : "match-failed";
      const reason = matchWon ? "sprint_complete" : "player_crashed";

      const finalEventLog = {
        id: newEventLog.id,
        eventType: newEventLog.eventType,
        payload: newEventLog.payload,
        createdAt: newEventLog.createdAt.toISOString(),
      };

      await pusherServer.trigger(`room-${uppercaseCode}`, endEvent, {
        reason,
        finalGameState: nextWithCounters,
        players: nextPlayers,
        newEventLog: finalEventLog,
      });

      return NextResponse.json({
        success: true,
        result: matchWon ? "match_won" : "match_failed",
        gameState: nextWithCounters,
        players: nextPlayers,
        activePlayerId: playerId,
        newEventLog: finalEventLog,
      });
    }

    // --- Broadcast updated state to all clients ---
    const updatedGameState: GameState = {
      ...nextWithCounters,
      currentTicketRole: rawGameState.currentTicketRole,
      currentPuzzleId: rawGameState.currentPuzzleId,
      turnPhase: "resolution",
    };

    try {
      await pusherServer.trigger(
        `room-${uppercaseCode}`,
        "game-state-updated",
        {
          gameState: updatedGameState,
          players: nextPlayers,
          activePlayerId: playerId,
          newEventLog: {
            id: newEventLog.id,
            eventType: newEventLog.eventType,
            payload: newEventLog.payload,
            createdAt: newEventLog.createdAt.toISOString(),
          },
        }
      );

      if (transitionEventLog) {
        await pusherServer.trigger(
          `room-${uppercaseCode}`,
          "game-state-updated",
          {
            gameState: updatedGameState,
            players: nextPlayers,
            activePlayerId: playerId,
            newEventLog: {
              id: transitionEventLog.id,
              eventType: transitionEventLog.eventType,
              payload: transitionEventLog.payload,
              createdAt: transitionEventLog.createdAt.toISOString(),
            },
          }
        );
      }
    } catch (pusherError) {
      console.warn("Pusher game-state-updated broadcast failed:", pusherError);
    }

    return NextResponse.json({
      success: true,
      gameState: updatedGameState,
      players: nextPlayers,
      activePlayerId: playerId,
      newEventLog: {
        id: newEventLog.id,
        eventType: newEventLog.eventType,
        payload: newEventLog.payload,
        createdAt: newEventLog.createdAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("Error processing turn submission:", error);
    const message = error instanceof Error ? error.message : String(error);
    return NextResponse.json(
      { error: `Failed to process turn: ${message}` },
      { status: 500 }
    );
  }
}
