"use client";

import { useEffect, useState } from "react";
import { GameState } from "@/lib/game/types";
import { subscribeToRoom } from "@/lib/supabase/realtime";

export function useGameState(roomCode: string) {
  const [gameState, setGameState] = useState<GameState | null>(null);

  useEffect(() => {
    if (!roomCode) return;

    const channel = subscribeToRoom(roomCode, (payload) => {
      if (payload.new) {
        setGameState(payload.new as GameState);
      }
    });

    return () => {
      channel.unsubscribe();
    };
  }, [roomCode]);

  return gameState;
}
