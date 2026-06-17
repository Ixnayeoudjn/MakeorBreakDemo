"use client";

import { useEffect, useState } from "react";
import { GameState } from "@/lib/game/types";
import { getPusherClient } from "@/lib/pusher/client";

export function useGameState(roomCode: string) {
  const [gameState, setGameState] = useState<GameState | null>(null);

  useEffect(() => {
    if (!roomCode) return;

    // Subscribe to Pusher channel for game state updates
    const pusher = getPusherClient();
    const channelName = `room-${roomCode}`;
    const channel = pusher.subscribe(channelName);

    // Listen for game-state-updated event
    channel.bind("game-state-updated", (data: { gameState: GameState }) => {
      setGameState(data.gameState);
    });

    return () => {
      channel.unbind("game-state-updated");
      pusher.unsubscribe(channelName);
    };
  }, [roomCode]);

  return gameState;
}

