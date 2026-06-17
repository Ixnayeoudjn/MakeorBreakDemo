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

    // Verify room
    const room = await prisma.room.findUnique({
      where: { code: uppercaseCode },
    });

    if (!room) {
      return NextResponse.json({ error: "Room not found" }, { status: 404 });
    }

    // Update room status to 'selecting'
    const updatedRoom = await prisma.room.update({
      where: { id: room.id },
      data: { status: "selecting" },
    });

    // Broadcast event to all players in the room to navigate to the character selection screen
    try {
      await pusherServer.trigger(`room-${uppercaseCode}`, "role-selection-started", {
        code: uppercaseCode,
      });
    } catch (pusherError) {
      console.warn("Pusher role-selection-started broadcast failed:", pusherError);
    }

    return NextResponse.json({ success: true, room: updatedRoom });
  } catch (error) {
    console.error("Error starting role selection:", error);
    return NextResponse.json(
      { error: "Failed to initiate role selection" },
      { status: 500 }
    );
  }
}
