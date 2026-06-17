import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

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

    return NextResponse.json(room);
  } catch (error) {
    console.error("Error fetching room details:", error);
    return NextResponse.json(
      { error: "Failed to retrieve room details" },
      { status: 500 }
    );
  }
}
