import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { pusherServer } from "@/lib/pusher/server";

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

    const body = await request.json();
    const { sessionToken } = body;

    if (!sessionToken) {
      return NextResponse.json(
        { error: "Session token is required" },
        { status: 400 }
      );
    }

    const uppercaseCode = code.toUpperCase();

    // Find the room
    const room = await prisma.room.findUnique({
      where: { code: uppercaseCode },
      include: {
        players: {
          orderBy: { joinedAt: "asc" },
        },
      },
    });

    if (!room) {
      return NextResponse.json(
        { error: "Room not found" },
        { status: 404 }
      );
    }

    // Find the leaving player
    const leavingPlayer = room.players.find(
      (p) => p.sessionToken.toLowerCase() === sessionToken.toLowerCase()
    );

    if (!leavingPlayer) {
      return NextResponse.json(
        { error: "Player not found in this room" },
        { status: 404 }
      );
    }

    const isLeavingHost = leavingPlayer.isHost;
    const remainingPlayers = room.players.filter((p) => p.id !== leavingPlayer.id);

    // Perform database updates
    await prisma.$transaction(async (tx) => {
      // 1. Delete leaving player
      await tx.player.delete({
        where: { id: leavingPlayer.id },
      });

      // 2. Handle host migration or room end
      if (isLeavingHost) {
        if (remainingPlayers.length > 0) {
          // Promote the oldest player to host
          const newHost = remainingPlayers[0];
          await tx.player.update({
            where: { id: newHost.id },
            data: { isHost: true },
          });
        } else {
          // No players left, end the room session
          await tx.room.update({
            where: { id: room.id },
            data: { status: "ended" },
          });
        }
      }
    });

    // Broadcast event via Pusher
    try {
      const newHost = isLeavingHost && remainingPlayers.length > 0 ? remainingPlayers[0] : null;
      await pusherServer.trigger(`room-${uppercaseCode}`, "player-left", {
        playerId: leavingPlayer.id,
        newHostId: newHost ? newHost.id : null,
        roomEnded: isLeavingHost && remainingPlayers.length === 0,
      });
    } catch (pusherError) {
      console.warn("Pusher player-left broadcast failed:", pusherError);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error leaving room:", error);
    return NextResponse.json(
      { error: "Failed to leave room session" },
      { status: 500 }
    );
  }
}
