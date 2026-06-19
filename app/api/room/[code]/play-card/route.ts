import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { pusherServer } from "@/lib/pusher/server";
import { CLASS_CARDS, Card } from "@/lib/game/cards";
import { Player } from "@/lib/game/types";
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

// AP and HP effects per card — maps cardId → effect descriptor
const CARD_EFFECTS: Record<
  string,
  {
    targetType: "teammate" | "self";
    apCostOnCaster: number;
    hpRestoreOnTarget: number;
    apRestoreOnTarget: number;
  }
> = {
  "wd-card-5": {
    // API Reroute: transfer 1 AP to a teammate
    targetType: "teammate",
    apCostOnCaster: 1,
    hpRestoreOnTarget: 0,
    apRestoreOnTarget: 1,
  },
  "wd-card-6": {
    // Surge Recovery: restore 15 HP to a teammate
    targetType: "teammate",
    apCostOnCaster: 1,
    hpRestoreOnTarget: 15,
    apRestoreOnTarget: 0,
  },
  "pm-card-5": {
    // Immovable Deadline: timer extension — tracked client-side, still persisted
    targetType: "teammate",
    apCostOnCaster: 1,
    hpRestoreOnTarget: 0,
    apRestoreOnTarget: 0,
  },
  "qa-card-3": {
    // Cryo Patch: stabilize crashed teammate, prevent further HP drain (HP restore 10)
    targetType: "teammate",
    apCostOnCaster: 1,
    hpRestoreOnTarget: 10,
    apRestoreOnTarget: 0,
  },
};

export async function POST(
  request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params;
    const body = await request.json();
    const { playerId, cardId, targetPlayerId } = body as {
      playerId: string;
      cardId: string;
      targetPlayerId?: string;
    };

    if (!code || !playerId || !cardId) {
      return NextResponse.json(
        { error: "Missing required fields: code, playerId, cardId" },
        { status: 400 }
      );
    }

    const uppercaseCode = code.toUpperCase();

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

    const gameState = room.gameState[0];
    if (!gameState) {
      return NextResponse.json({ error: "Game state not found" }, { status: 404 });
    }

    const card = CLASS_CARDS.find((c) => c.id === cardId);
    if (!card) {
      return NextResponse.json({ error: "Card not found" }, { status: 404 });
    }

    const caster = room.players.find((p) => p.id === playerId);
    if (!caster) {
      return NextResponse.json({ error: "Player not found" }, { status: 404 });
    }

    let effect = CARD_EFFECTS[cardId];
    if (!effect) {
      // Default fallback for self-only cards
      effect = {
        targetType: "self",
        apCostOnCaster: card.cost,
        hpRestoreOnTarget: 0,
        apRestoreOnTarget: 0,
      };
    }

    // Validate AP
    if (caster.ap < effect.apCostOnCaster) {
      return NextResponse.json(
        { error: "Insufficient AP to play this card" },
        { status: 400 }
      );
    }

    // Apply effects
    const updates: Promise<unknown>[] = [];

    // Deduct AP and remove one instance of the cast card from caster's hand in DB
    const dbCaster = caster as unknown as ExtendedPlayer;
    const casterCardIds = dbCaster.cards ? dbCaster.cards.split(",").filter(Boolean) : [];
    const cardIndex = casterCardIds.indexOf(cardId);
    if (cardIndex > -1) {
      casterCardIds.splice(cardIndex, 1);
    }

    updates.push(
      prisma.player.update({
        where: { id: playerId },
        data: {
          ap: Math.max(0, caster.ap - effect.apCostOnCaster),
          cards: casterCardIds.join(","),
          cardsRemaining: casterCardIds.length,
        } as Record<string, unknown>,
      })
    );

    // Map card plays to active effects
    const statusEffectsMap: Record<string, string> = {
      "pm-card-1": "scope_wall",
      "pm-card-2": "bedrock_stance",
      "pm-card-3": "milestone_marker",
      "pm-card-4": "fault_line",
      "wd-card-1": "bug_cleared",
      "wd-card-2": "bug_cleared",
      "wd-card-3": `static_shield:${playerId}`,
      "qa-card-1": "freeze_frame",
      "qa-card-2": "boundary_breach",
      "qa-card-5": "bug_cleared",
    };

    const addedEffect = statusEffectsMap[cardId];
    if (addedEffect) {
      const dbGameState = gameState as unknown as ExtendedGameState;
      const currentEffects = dbGameState.activeEffects ? dbGameState.activeEffects.split(",").filter(Boolean) : [];
      if (!currentEffects.includes(addedEffect)) {
        currentEffects.push(addedEffect);
        updates.push(
          prisma.gameState.update({
            where: { id: gameState.id },
            data: { activeEffects: currentEffects.join(",") } as Record<string, unknown>,
          })
        );
      }
    }

    // Apply effect to target if applicable
    if (targetPlayerId && (effect.hpRestoreOnTarget > 0 || effect.apRestoreOnTarget > 0)) {
      const target = room.players.find((p) => p.id === targetPlayerId);
      if (target) {
        updates.push(
          prisma.player.update({
            where: { id: targetPlayerId },
            data: {
              hp: Math.min(100, target.hp + effect.hpRestoreOnTarget),
              ap: Math.min(3, target.ap + effect.apRestoreOnTarget),
            },
          })
        );
      }
    }

    await Promise.all(updates);

    // Write EventLog
    const casterPlayer = room.players.find((p) => p.id === playerId);
    const targetPlayer = targetPlayerId
      ? room.players.find((p) => p.id === targetPlayerId)
      : null;

    await prisma.eventLog.create({
      data: {
        roomId: room.id,
        eventType: "card_played",
        payload: {
          playerId,
          playerName: casterPlayer?.displayName ?? "Unknown",
          cardId,
          cardName: card.name,
          targetPlayerId: targetPlayerId ?? null,
          targetName: targetPlayer?.displayName ?? null,
        },
      },
    });

    // Fetch updated players to broadcast
    const updatedPlayers = await prisma.player.findMany({
      where: { roomId: room.id },
      orderBy: { joinedAt: "asc" },
    });

    const mappedPlayers = updatedPlayers.map(mapDbPlayerToPlayer);

    // Fetch updated game state
    const nextRawGameState = await prisma.gameState.findFirst({
      where: { roomId: room.id },
    });
    const rawExt = nextRawGameState as unknown as ExtendedGameState;
    const mappedGameState = nextRawGameState ? {
      id: nextRawGameState.id,
      roomId: nextRawGameState.roomId,
      sprintProgress: nextRawGameState.sprintProgress,
      currentTicketRole: nextRawGameState.currentTicketRole,
      currentPuzzleId: nextRawGameState.currentPuzzleId,
      turnPhase: nextRawGameState.turnPhase,
      bossActive: nextRawGameState.bossActive,
      bossHp: nextRawGameState.bossHp,
      activeEffects: rawExt.activeEffects ?? "",
      globalTimerEndsAt: nextRawGameState.globalTimerEndsAt?.toISOString() ?? null,
      ticketTimerEndsAt: nextRawGameState.ticketTimerEndsAt?.toISOString() ?? null,
      ticketsSolved: rawExt.ticketsSolved ?? 0,
      ticketsFailed: rawExt.ticketsFailed ?? 0,
      createdAt: nextRawGameState.createdAt.toISOString(),
      updatedAt: nextRawGameState.updatedAt.toISOString(),
    } : undefined;

    // Broadcast updated player states
    try {
      await pusherServer.trigger(`room-${uppercaseCode}`, "game-state-updated", {
        players: mappedPlayers,
        gameState: mappedGameState,
        newEventLog: {
          eventType: "card_played",
          payload: {
            playerName: casterPlayer?.displayName,
            cardName: card.name,
            targetName: targetPlayer?.displayName ?? null,
          },
        },
      });
    } catch (pusherError) {
      console.warn("Pusher card-played broadcast failed:", pusherError);
    }

    return NextResponse.json({ success: true, players: mappedPlayers, gameState: mappedGameState });
  } catch (error) {
    console.error("Error processing card play:", error);
    return NextResponse.json(
      { error: "Failed to process card effect" },
      { status: 500 }
    );
  }
}
