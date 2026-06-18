"use client";

import { useEffect } from "react";
import { GameState, Player } from "@/lib/game/types";
import { getPusherClient } from "@/lib/pusher/client";
import { useGameStore } from "@/store/gameStore";
import { useRouter } from "next/navigation";

interface GameStateUpdatedPayload {
  gameState?: GameState;
  players?: Player[];
  activePlayerId?: string;
  newEventLog?: {
    id?: string;
    eventType: string;
    payload: Record<string, unknown>;
    createdAt?: string;
  } | null;
}

interface MatchStartedPayload {
  gameState: GameState;
  players: Player[];
  activePlayerId: string;
}


export function useGameState(roomCode: string) {
  const { hydrateFromServer, applyServerUpdate } = useGameStore();
  const router = useRouter();

  useEffect(() => {
    if (!roomCode) return;

    const pusher = getPusherClient();
    const channelName = `room-${roomCode}`;
    const channel = pusher.subscribe(channelName);

    // Initial hydration when match first starts
    channel.bind("match-started", (data: MatchStartedPayload) => {
      hydrateFromServer(data.gameState, data.players, data.activePlayerId);
    });

    // Every subsequent turn update
    channel.bind("game-state-updated", (data: GameStateUpdatedPayload) => {
      applyServerUpdate(
        data.gameState ?? null,
        data.players ?? [],
        data.activePlayerId ?? null,
        data.newEventLog
          ? {
              id: data.newEventLog.id ?? crypto.randomUUID(),
              eventType: data.newEventLog.eventType,
              payload: data.newEventLog.payload,
              createdAt: data.newEventLog.createdAt ?? new Date().toISOString(),
            }
          : null
      );
    });

    // Win condition
    channel.bind("match-won", () => {
      router.push(`/results?code=${roomCode}&outcome=won`);
    });

    // Fail condition (player crashed or deadline expired)
    channel.bind("match-failed", () => {
      router.push(`/results?code=${roomCode}&outcome=failed`);
    });

    return () => {
      channel.unbind("match-started");
      channel.unbind("game-state-updated");
      channel.unbind("match-won");
      channel.unbind("match-failed");
      pusher.unsubscribe(channelName);
    };
  }, [roomCode, hydrateFromServer, applyServerUpdate, router]);
}
