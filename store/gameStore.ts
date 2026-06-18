"use client";

import { create } from "zustand";
import { GameState, Player } from "@/lib/game/types";
import { resolveTurn, getZone, dealCardHand } from "@/lib/game/engine";

interface EventLogEntry {
  id: string;
  eventType: string;
  payload: Record<string, unknown>;
  createdAt: string;
}

interface LocalGameState {
  gameState: GameState | null;
  players: Player[];
  activePlayerId: string | null;
  eventLogs: EventLogEntry[];

  setGameState: (state: GameState) => void;
  setPlayers: (players: Player[]) => void;
  setActivePlayerId: (id: string | null) => void;

  // Real multiplayer hydration — called once on match start / on reconnect
  hydrateFromServer: (
    gameState: GameState,
    players: Player[],
    activePlayerId: string
  ) => void;

  // Called by useGameState hook whenever Pusher fires game-state-updated
  applyServerUpdate: (
    gameState: GameState | null,
    players: Player[],
    activePlayerId: string | null,
    newEventLog?: EventLogEntry | null
  ) => void;

  // Append a single event log entry (used by EventLogPanel)
  appendEventLog: (entry: EventLogEntry) => void;

  // Local Match Actions (kept for solo/offline fallback)
  initMatch: (currentPlayerClass: string) => void;
  applyPuzzleResult: (success: boolean) => void;
  playCard: (playerId: string, cardId: string) => void;
  drawCardsForZone: () => void;
}

export const useGameStore = create<LocalGameState>((set, get) => ({
  gameState: null,
  players: [],
  activePlayerId: null,
  eventLogs: [],

  setGameState: (state) => set({ gameState: state }),
  setPlayers: (players) => set({ players }),
  setActivePlayerId: (id) => set({ activePlayerId: id }),

  // ─── Real Multiplayer Hydration ────────────────────────────────────────────

  hydrateFromServer: (gameState, players, activePlayerId) => {
    set({ gameState, players, activePlayerId });
  },

  applyServerUpdate: (gameState, players, activePlayerId, newEventLog) => {
    set((prev) => ({
      gameState: gameState ?? prev.gameState,
      players: players.length > 0 ? players : prev.players,
      activePlayerId: activePlayerId ?? prev.activePlayerId,
      eventLogs: newEventLog
        ? [...prev.eventLogs, newEventLog]
        : prev.eventLogs,
    }));
  },

  appendEventLog: (entry) => {
    set((prev) => ({ eventLogs: [...prev.eventLogs, entry] }));
  },

  // ─── Solo / Offline Fallback ───────────────────────────────────────────────

  initMatch: (currentPlayerClass) => {
    const mainPlayer: Player = {
      id: "player-1",
      roomId: "local-room",
      sessionToken: "local-token",
      displayName: "You (Intern)",
      avatarColor: "cyan",
      classId: currentPlayerClass,
      hp: 100,
      ap: 3,
      cardsRemaining: 2,
      cards: dealCardHand(currentPlayerClass),
      isCrashed: false,
      isHost: true,
      joinedAt: new Date().toISOString(),
    };

    const teammates: Player[] = [];
    const classesList = ["webdev", "pm", "qa"];
    let idx = 2;
    classesList.forEach((cls) => {
      if (cls !== currentPlayerClass) {
        teammates.push({
          id: `player-${idx}`,
          roomId: "local-room",
          sessionToken: `token-${idx}`,
          displayName: `Teammate ${idx}`,
          avatarColor: cls === "pm" ? "amber" : "purple",
          classId: cls,
          hp: 100,
          ap: 3,
          cardsRemaining: 2,
          cards: dealCardHand(cls),
          isCrashed: false,
          isHost: false,
          joinedAt: new Date().toISOString(),
        });
        idx++;
      }
    });

    const initialPlayers = [mainPlayer, ...teammates];

    const initialGameState: GameState = {
      id: "match-1",
      roomId: "local-room",
      sprintProgress: 0,
      currentTicketRole: currentPlayerClass,
      turnPhase: "active_puzzle",
      bossActive: true,
      bossHp: 100,
      globalTimerEndsAt: null,
      ticketTimerEndsAt: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    set({
      gameState: initialGameState,
      players: initialPlayers,
      activePlayerId: "player-1",
      eventLogs: [],
    });
  },

  applyPuzzleResult: (success) => {
    const { gameState, players, activePlayerId } = get();
    if (!gameState || !activePlayerId) return;

    const prevZone = getZone(gameState.sprintProgress);
    const { gameState: nextState, players: nextPlayers } = resolveTurn(
      gameState,
      players,
      activePlayerId,
      success
    );

    const nextZone = getZone(nextState.sprintProgress);

    set({
      gameState: nextState,
      players: nextPlayers,
    });

    if (prevZone !== nextZone) {
      get().drawCardsForZone();
    }
  },

  playCard: (playerId, cardId) => {
    const { players } = get();
    const nextPlayers = players.map((p) => {
      if (p.id !== playerId) return p;
      if (!p.cards) return p;
      const card = p.cards.find((c) => c.id === cardId);
      if (!card || p.ap < card.cost) return p;

      return {
        ...p,
        ap: p.ap - card.cost,
        cards: p.cards.filter((c) => c.id !== cardId),
      };
    });

    set({ players: nextPlayers });
  },

  drawCardsForZone: () => {
    const { players } = get();
    const nextPlayers = players.map((p) => {
      const newCards = dealCardHand(p.classId);
      return {
        ...p,
        cards: [...(p.cards || []), ...newCards],
      };
    });
    set({ players: nextPlayers });
  },
}));
