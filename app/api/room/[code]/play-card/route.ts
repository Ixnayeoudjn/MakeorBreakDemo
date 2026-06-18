import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { pusherServer } from "@/lib/pusher/server";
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
      },
    });

    if (!room) {
      return NextResponse.json({ error: "Room not found" }, { status: 404 });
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

    // Deduct AP and remove card from caster's hand in DB
    const casterCardIds = caster.cards ? caster.cards.split(",").filter(Boolean) : [];
    const nextCasterCardIds = casterCardIds.filter((id) => id !== cardId);

    updates.push(
      prisma.player.update({
        where: { id: playerId },
        data: {
          ap: Math.max(0, caster.ap - effect.apCostOnCaster),
          cards: nextCasterCardIds.join(","),
          cardsRemaining: nextCasterCardIds.length,
        },
      })
    );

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

    // Broadcast updated player states
    try {
      await pusherServer.trigger(`room-${uppercaseCode}`, "game-state-updated", {
        players: mappedPlayers,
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

    return NextResponse.json({ success: true, players: mappedPlayers });
  } catch (error) {
    console.error("Error processing card play:", error);
    return NextResponse.json(
      { error: "Failed to process card effect" },
      { status: 500 }
    );
  }
}
