"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Player, Room } from "@/lib/game/types";
import { getPusherClient } from "@/lib/pusher/client";

export function useRoom(roomCode: string) {
  const [players, setPlayers] = useState<Player[]>([]);
  const [room, setRoom] = useState<Room | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isInitialFetch = useRef(true);

  const fetchRoster = useCallback(async () => {
    if (!roomCode) return;
    try {
      // Only show the loading spinner on the very first fetch — not on polls
      if (isInitialFetch.current) {
        setIsLoading(true);
      }
      setError(null);
      const res = await fetch(`/api/room/${roomCode}`);
      if (!res.ok) {
        throw new Error(await res.text() || "Failed to fetch room roster");
      }
      const data = await res.json();

      setRoom(data);
      // Map database players to state
      setPlayers(data.players || []);
    } catch (err) {
      console.error("Error fetching room roster:", err);
      setError(err instanceof Error ? err.message : "Failed to load players");
    } finally {
      if (isInitialFetch.current) {
        setIsLoading(false);
        isInitialFetch.current = false;
      }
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

    // Named handlers so we can unbind precisely
    const onPlayerJoined = (data: { player: Player }) => {
      setPlayers((prev) => {
        // Prevent duplicate player records
        if (prev.some((p) => p.id === data.player.id)) return prev;
        return [...prev, data.player];
      });
    };

    const onPlayerUpdated = (data: { player: Player }) => {
      setPlayers((prev) => {
        return prev.map((p) => (p.id === data.player.id ? data.player : p));
      });
    };

    const onPlayerLeft = (data: { playerId: string; newHostId?: string; roomEnded?: boolean }) => {
      if (data.roomEnded) {
        setPlayers([]);
        return;
      }
      setPlayers((prev) => {
        return prev
          .filter((p) => p.id !== data.playerId)
          .map((p) => {
            if (data.newHostId && p.id === data.newHostId) {
              return { ...p, isHost: true };
            }
            return p;
          });
      });
    };

    // Listen for player-joined event
    channel.bind("player-joined", onPlayerJoined);

    // Listen for player-updated event (class selection, HP/AP changes, etc.)
    channel.bind("player-updated", onPlayerUpdated);

    // Listen for player-left event
    channel.bind("player-left", onPlayerLeft);

    // Add a polling fallback interval every 2.5 seconds
    const pollInterval = setInterval(() => {
      fetchRoster();
    }, 2500);

    return () => {
      clearTimeout(timer);
      clearInterval(pollInterval);
      channel.unbind("player-joined", onPlayerJoined);
      channel.unbind("player-updated", onPlayerUpdated);
      channel.unbind("player-left", onPlayerLeft);
      pusher.unsubscribe(channelName);
    };
  }, [roomCode, fetchRoster]);

  return { players, room, isLoading, error, refresh: fetchRoster };
}


