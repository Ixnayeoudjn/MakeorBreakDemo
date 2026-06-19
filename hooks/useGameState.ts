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

interface MatchEndedPayload {
  reason: string;
  finalGameState: GameState;
  players: Player[];
  newEventLog?: {
    id?: string;
    eventType: string;
    payload: Record<string, unknown>;
    createdAt?: string;
  } | null;
}


export function useGameState(roomCode: string) {
  const { hydrateFromServer, applyServerUpdate, setMatchOutcome } = useGameStore();
  const router = useRouter();

  useEffect(() => {
    if (!roomCode) return;

    const controller = new AbortController();
    let active = true;

    const fetchGameState = async () => {
      try {
        const res = await fetch(`/api/room/${roomCode}`, { signal: controller.signal });
        if (!res.ok || !active) return;
        const data = await res.json();
        if (!active) return;
        if (data.gameState && data.gameState.length > 0 && data.players?.length > 0) {
          const gs = data.gameState[0];
          
          // Win/loss check from API data
          if (data.status === "ended") {
            const matchWon = gs.sprintProgress >= 100;
            setMatchOutcome(matchWon ? "won" : "failed");
            return;
          }

          applyServerUpdate(
            {
              id: gs.id,
              roomId: gs.roomId,
              sprintProgress: gs.sprintProgress,
              currentTicketRole: gs.currentTicketRole,
              currentPuzzleId: gs.currentPuzzleId ?? null,
              turnPhase: gs.turnPhase,
              bossActive: gs.bossActive,
              bossHp: gs.bossHp,
              globalTimerEndsAt: gs.globalTimerEndsAt ?? null,
              ticketTimerEndsAt: gs.ticketTimerEndsAt ?? null,
              ticketsSolved: gs.ticketsSolved ?? 0,
              ticketsFailed: gs.ticketsFailed ?? 0,
              createdAt: gs.createdAt,
              updatedAt: gs.updatedAt,
            },
            data.players,
            data.players.find((p: { classId: string }) => p.classId === gs.currentTicketRole)?.id
              ?? data.players[0].id
          );
        }
      } catch (err) {
        if (!active) return;
        if (err instanceof Error && err.name === "AbortError") return;
        console.warn("Polling game state failed:", err);
      }
    };

    // Poll every 3 seconds as a fallback for offline Pusher keys
    const pollInterval = setInterval(fetchGameState, 3000);

    const pusher = getPusherClient();
    const channelName = `room-${roomCode}`;
    const channel = pusher.subscribe(channelName);

    // Initial hydration when match first starts
    channel.bind("match-started", (data: MatchStartedPayload) => {
      if (!active) return;
      hydrateFromServer(data.gameState, data.players, data.activePlayerId);
    });

    // Every subsequent turn update
    channel.bind("game-state-updated", (data: GameStateUpdatedPayload) => {
      if (!active) return;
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
    channel.bind("match-won", (data: MatchEndedPayload) => {
      if (!active) return;
      if (data.finalGameState && data.players) {
        const activeId = data.players[0]?.id ?? null;
        applyServerUpdate(
          data.finalGameState,
          data.players,
          activeId,
          data.newEventLog
            ? {
                id: data.newEventLog.id ?? crypto.randomUUID(),
                eventType: data.newEventLog.eventType,
                payload: data.newEventLog.payload,
                createdAt: data.newEventLog.createdAt ?? new Date().toISOString(),
              }
            : null
        );
      }
      setMatchOutcome("won");
    });

    // Fail condition (player crashed or deadline expired)
    channel.bind("match-failed", (data: MatchEndedPayload) => {
      if (!active) return;
      if (data.finalGameState && data.players) {
        const activeId = data.players[0]?.id ?? null;
        applyServerUpdate(
          data.finalGameState,
          data.players,
          activeId,
          data.newEventLog
            ? {
                id: data.newEventLog.id ?? crypto.randomUUID(),
                eventType: data.newEventLog.eventType,
                payload: data.newEventLog.payload,
                createdAt: data.newEventLog.createdAt ?? new Date().toISOString(),
              }
            : null
        );
      }
      setMatchOutcome("failed");
    });

    return () => {
      active = false;
      controller.abort();
      clearInterval(pollInterval);
      channel.unbind("match-started");
      channel.unbind("game-state-updated");
      channel.unbind("match-won");
      channel.unbind("match-failed");
      pusher.unsubscribe(channelName);
    };
  }, [roomCode, hydrateFromServer, applyServerUpdate, setMatchOutcome, router]);
}
