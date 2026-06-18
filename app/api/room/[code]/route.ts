import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { CLASS_CARDS, Card } from "@/lib/game/cards";
import { Player } from "@/lib/game/types";
import { Player as PrismaPlayer } from "@prisma/client";
import { pusherServer } from "@/lib/pusher/server";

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

export async function GET(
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

    // Fetch room details along with associated players and game state
    const room = await prisma.room.findUnique({
      where: { code: uppercaseCode },
      include: {
        players: {
          orderBy: { joinedAt: "asc" },
        },
        gameState: true,
      },
    });

    if (!room) {
      return NextResponse.json(
        { error: "Room session not found" },
        { status: 404 }
      );
    }

    // Auto-detect global timer expiration and update room status to ended
    if (room.status === "active") {
      const gs = room.gameState[0];
      if (gs && gs.globalTimerEndsAt && new Date(gs.globalTimerEndsAt) < new Date()) {
        await prisma.room.update({
          where: { id: room.id },
          data: { status: "ended" },
        });
        room.status = "ended";
        
        try {
          await pusherServer.trigger(`room-${uppercaseCode}`, "match-failed", {
            reason: "deadline_expired",
          });
        } catch (pusherError) {
          console.warn("Pusher match-failed broadcast failed on GET auto-end:", pusherError);
        }
      }
    }

    const mappedPlayers = room.players.map(mapDbPlayerToPlayer);

    return NextResponse.json({
      ...room,
      players: mappedPlayers,
    });
  } catch (error) {
    console.error("Error fetching room details:", error);
    return NextResponse.json(
      { error: "Failed to retrieve room details" },
      { status: 500 }
    );
  }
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

    const room = await prisma.room.findUnique({
      where: { code: uppercaseCode },
      include: {
        gameState: true,
      },
    });

    if (!room) {
      return NextResponse.json(
        { error: "Room session not found" },
        { status: 404 }
      );
    }

    if (room.status === "active") {
      await prisma.room.update({
        where: { id: room.id },
        data: { status: "ended" },
      });

      try {
        await pusherServer.trigger(`room-${uppercaseCode}`, "match-failed", {
          reason: "deadline_expired",
        });
      } catch (pusherError) {
        console.warn("Pusher match-failed broadcast failed on POST:", pusherError);
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error ending match on deadline expired:", error);
    return NextResponse.json(
      { error: "Failed to end match" },
      { status: 500 }
    );
  }
}

