"use client";

import { useState, useEffect, useCallback } from "react";
import { Player } from "@/lib/game/types";

export function useRoom(roomCode: string) {
  const [players, setPlayers] = useState<Player[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchRoster = useCallback(() => {
    // In V1 boilerplate, fetch current roster Mock data
    setTimeout(() => {
      setPlayers([
        {
          id: "1",
          room_id: "test-room",
          session_token: "mock-token",
          display_name: "Mock Host",
          avatar_color: "#5DCAA5",
          class_id: "webdev",
          hp: 100,
          ap: 3,
          cards_remaining: 6,
          is_crashed: false,
          is_host: true,
          joined_at: new Date().toISOString(),
        },
      ]);
      setIsLoading(false);
    }, 0);
  }, []);

  useEffect(() => {
    if (!roomCode) return;
    fetchRoster();
  }, [roomCode, fetchRoster]);

  return { players, isLoading, refresh: fetchRoster };
}
