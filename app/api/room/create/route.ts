import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { pusherServer } from "@/lib/pusher/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { hostId, theme } = body;

    if (!hostId || !theme) {
      return NextResponse.json(
        { error: "Host ID and Theme are required" },
        { status: 400 }
      );
    }

    // Generate a unique 6-character room code (alphanumeric uppercase)
    let code = "";
    let isUnique = false;
    let attempts = 0;

    while (!isUnique && attempts < 10) {
      code = Math.random().toString(36).substring(2, 8).toUpperCase();
      const existing = await prisma.room.findUnique({
        where: { code },
      });
      if (!existing) {
        isUnique = true;
      }
      attempts++;
    }

    if (!isUnique) {
      throw new Error("Could not generate a unique room code");
    }

    // Create the room and initialize the game state in a transaction
    const result = await prisma.$transaction(async (tx) => {
      const room = await tx.room.create({
        data: {
          code,
          hostId,
          status: "lobby",
          theme,
        },
      });

      const gameState = await tx.gameState.create({
        data: {
          roomId: room.id,
          sprintProgress: 0,
          turnPhase: "draw",
          bossActive: true,
          bossHp: 100,
        },
      });

      return { room, gameState };
    });

    // Broadcast room initialization via Pusher
    try {
      await pusherServer.trigger(`room-${code}`, "room-created", {
        roomId: result.room.id,
        code,
        status: "lobby",
      });
    } catch (pusherError) {
      console.warn("Pusher broadcast skipped or failed:", pusherError);
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error creating room:", error);
    return NextResponse.json(
      { error: "Failed to create room instance" },
      { status: 500 }
    );
  }
}
