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

    const uppercaseCode = code.toUpperCase();

    // Verify room exists
    const room = await prisma.room.findUnique({
      where: { code: uppercaseCode },
    });

    if (!room) {
      return NextResponse.json(
        { error: "Room session not found" },
        { status: 404 }
      );
    }

    // Update room status to 'active'
    const updatedRoom = await prisma.room.update({
      where: { id: room.id },
      data: { status: "active" },
    });

    // Broadcast match-started event via Pusher
    try {
      await pusherServer.trigger(`room-${uppercaseCode}`, "match-started", {
        code: uppercaseCode,
        status: "active",
      });
    } catch (pusherError) {
      console.warn("Pusher match-started broadcast failed:", pusherError);
    }

    return NextResponse.json({ success: true, room: updatedRoom });
  } catch (error) {
    console.error("Error starting match:", error);
    return NextResponse.json(
      { error: "Failed to transition match to active" },
      { status: 500 }
    );
  }
}
