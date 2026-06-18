import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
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
