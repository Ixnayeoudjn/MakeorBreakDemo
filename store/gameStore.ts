"use client";

import { create } from "zustand";
import { GameState, Player } from "@/lib/game/types";
import { resolveTurn, getZone, dealCardHand } from "@/lib/game/engine";
import { getRandomPuzzle } from "@/lib/game/puzzles";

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
  matchOutcome: "won" | "failed" | null;

  setGameState: (state: GameState) => void;
  setPlayers: (players: Player[]) => void;
  setActivePlayerId: (id: string | null) => void;
  setMatchOutcome: (outcome: "won" | "failed" | null) => void;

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
  matchOutcome: null,

  setGameState: (state) => set({ gameState: state }),
  setPlayers: (players) => set({ players }),
  setActivePlayerId: (id) => set({ activePlayerId: id }),
  setMatchOutcome: (outcome) => set({ matchOutcome: outcome }),

  // ─── Real Multiplayer Hydration ────────────────────────────────────────────

  hydrateFromServer: (gameState, players, activePlayerId) => {
    set({ gameState, players, activePlayerId, matchOutcome: null });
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

    const CLASS_TO_ROLE: Record<string, "webdev" | "pm" | "qa"> = {
      webdev: "webdev",
      pm: "pm",
      qa: "qa",
    };
    const role = CLASS_TO_ROLE[currentPlayerClass] ?? "webdev";
    const initialPuzzle = getRandomPuzzle(role, 1, []);
    const initialPuzzleId = initialPuzzle ? initialPuzzle.id : null;

    const initialGameState: GameState = {
      id: "match-1",
      roomId: "local-room",
      sprintProgress: 0,
      currentTicketRole: currentPlayerClass,
      currentPuzzleId: initialPuzzleId,
      turnPhase: "active_puzzle",
      bossActive: true,
      bossHp: 100,
      ticketsSolved: 0,
      ticketsFailed: 0,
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
      matchOutcome: null,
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

    // Get next active player and their puzzle loop
    const currentIdx = players.findIndex((p) => p.id === activePlayerId);
    const nextIdx = (currentIdx + 1) % players.length;
    const nextActivePlayer = players[nextIdx] ?? players[0];

    function getPuzzleLoop(progress: number): 1 | 2 | 3 | "subboss" | "finalboss" {
      if (progress >= 90) return "finalboss";
      if (progress >= 51) return 3;
      if (progress === 50) return "subboss";
      if (progress >= 25) return 2;
      return 1;
    }

    const CLASS_TO_ROLE: Record<string, "webdev" | "pm" | "qa"> = {
      webdev: "webdev",
      pm: "pm",
      qa: "qa",
    };
    const nextPlayerRole = CLASS_TO_ROLE[nextActivePlayer.classId] ?? "webdev";
    const nextLoop = getPuzzleLoop(nextState.sprintProgress);
    const nextPuzzle = getRandomPuzzle(nextPlayerRole, nextLoop, []);
    const nextPuzzleId = nextPuzzle ? nextPuzzle.id : null;

    const anyPlayerCrashed = nextPlayers.some((p) => p.isCrashed);
    const matchWon = nextState.sprintProgress >= 100;
    const matchFailed = anyPlayerCrashed;
    const outcome = matchWon ? "won" : matchFailed ? "failed" : null;

    const updatedNextState: GameState = {
      ...nextState,
      currentPuzzleId: nextPuzzleId,
      currentTicketRole: nextActivePlayer.classId,
    };

    set({
      gameState: updatedNextState,
      players: nextPlayers,
      activePlayerId: nextActivePlayer.id,
      matchOutcome: outcome,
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
