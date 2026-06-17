import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { pusherServer } from "@/lib/pusher/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { code, displayName, avatarColor, classId, sessionToken, isHost } = body;

    if (!code || !displayName || !avatarColor || !classId || !sessionToken) {
      return NextResponse.json(
        { error: "Missing required fields: code, displayName, avatarColor, classId, sessionToken" },
        { status: 400 }
      );
    }

    const uppercaseCode = code.toUpperCase();

    // Find the room by code
    const room = await prisma.room.findUnique({
      where: { code: uppercaseCode },
    });

    if (!room) {
      return NextResponse.json(
        { error: "Room not found" },
        { status: 404 }
      );
    }

    if (room.status === "ended") {
      return NextResponse.json(
        { error: "This match session has already ended" },
        { status: 400 }
      );
    }

    // Fetch existing players to check room capacity and duplicate roles
    const existingPlayers = await prisma.player.findMany({
      where: { roomId: room.id },
    });

    // Enforce room capacity limits
    const isSolo = room.theme === "Solo Mode";
    const maxPlayers = isSolo ? 1 : 3;
    if (existingPlayers.length >= maxPlayers) {
      return NextResponse.json(
        { error: isSolo ? "Solo session is private and does not accept external connections." : "Room is full (maximum 3 players)." },
        { status: 400 }
      );
    }

    // Prevent duplicate class selection (skip for unassigned placeholder)
    if (classId !== "unassigned") {
      const isDuplicateClass = existingPlayers.some((p) => p.classId === classId);
      if (isDuplicateClass) {
        return NextResponse.json(
          { error: "Class already selected by another player in this lobby." },
          { status: 400 }
        );
      }
    }

    // Add player to the room
    const player = await prisma.player.create({
      data: {
        roomId: room.id,
        sessionToken,
        displayName,
        avatarColor,
        classId,
        hp: 100,
        ap: 3,
        cardsRemaining: 6,
        isCrashed: false,
        isHost: !!isHost,
      },
    });

    // Broadcast player joined via Pusher
    try {
      await pusherServer.trigger(`room-${uppercaseCode}`, "player-joined", {
        player,
      });
    } catch (pusherError) {
      console.warn("Pusher broadcast skipped or failed:", pusherError);
    }

    return NextResponse.json({ room, player });


  } catch (error) {
    console.error("Error joining room:", error);
    return NextResponse.json(
      { error: "Failed to join room session" },
      { status: 500 }
    );
  }
}
