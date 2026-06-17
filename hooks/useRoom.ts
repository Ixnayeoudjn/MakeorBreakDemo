"use client";

import { useState, useEffect, useCallback } from "react";
import { Player } from "@/lib/game/types";
import { getPusherClient } from "@/lib/pusher/client";

export function useRoom(roomCode: string) {
  const [players, setPlayers] = useState<Player[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRoster = useCallback(async () => {
    if (!roomCode) return;
    try {
      setIsLoading(true);
      setError(null);
      const res = await fetch(`/api/room/${roomCode}`);
      if (!res.ok) {
        throw new Error(await res.text() || "Failed to fetch room roster");
      }
      const data = await res.json();
      
      // Map database players to state
      setPlayers(data.players || []);
    } catch (err) {
      console.error("Error fetching room roster:", err);
      setError(err instanceof Error ? err.message : "Failed to load players");
    } finally {
      setIsLoading(false);
    }
  }, [roomCode]);

  useEffect(() => {
    if (!roomCode) return;

    // Fetch initial player list asynchronously to avoid synchronous setState inside render/effect cycles
    const timer = setTimeout(() => {
      fetchRoster();
    }, 0);

    // Subscribe to Pusher channel for real-time joins
    const pusher = getPusherClient();
    const channelName = `room-${roomCode}`;
    const channel = pusher.subscribe(channelName);

    // Listen for player-joined event
    channel.bind("player-joined", (data: { player: Player }) => {
      setPlayers((prev) => {
        // Prevent duplicate player records
        if (prev.some((p) => p.id === data.player.id)) return prev;
        return [...prev, data.player];
      });
    });

    return () => {
      clearTimeout(timer);
      channel.unbind("player-joined");
      pusher.unsubscribe(channelName);
    };
  }, [roomCode, fetchRoster]);

  return { players, isLoading, error, refresh: fetchRoster };
}


