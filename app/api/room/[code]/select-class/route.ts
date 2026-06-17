import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { pusherServer } from "@/lib/pusher/server";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params;
    const body = await request.json();
    const { sessionToken, classId } = body;

    if (!code || !sessionToken || !classId) {
      return NextResponse.json(
        { error: "Missing required fields: code, sessionToken, classId" },
        { status: 400 }
      );
    }

    const uppercaseCode = code.toUpperCase();

    // Verify room
    const room = await prisma.room.findUnique({
      where: { code: uppercaseCode },
    });

    if (!room) {
      return NextResponse.json({ error: "Room not found" }, { status: 404 });
    }

    // Check if class is already taken by another player in the room (unless it's 'unassigned')
    if (classId !== "unassigned") {
      const existingPlayerWithClass = await prisma.player.findFirst({
        where: {
          roomId: room.id,
          classId,
          sessionToken: { not: sessionToken },
        },
      });

      if (existingPlayerWithClass) {
        return NextResponse.json(
          { error: "This role has already been locked in by another operator." },
          { status: 400 }
        );
      }
    }

    // Find current player
    const currentPlayer = await prisma.player.findFirst({
      where: {
        roomId: room.id,
        sessionToken,
      },
    });

    if (!currentPlayer) {
      return NextResponse.json(
        { error: "Player session not found in this room" },
        { status: 404 }
      );
    }

    // Update classId
    const updatedPlayer = await prisma.player.update({
      where: { id: currentPlayer.id },
      data: { classId },
    });

    // Broadcast player update via Pusher
    try {
      await pusherServer.trigger(`room-${uppercaseCode}`, "player-updated", {
        player: updatedPlayer,
      });
    } catch (pusherError) {
      console.warn("Pusher player-updated broadcast failed:", pusherError);
    }

    return NextResponse.json({ success: true, player: updatedPlayer });
  } catch (error) {
    console.error("Error selecting class:", error);
    return NextResponse.json(
      { error: "Failed to lock in class" },
      { status: 500 }
    );
  }
}
