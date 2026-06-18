"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import MatchTopBar from "./MatchTopBar";
import PlayerPanel from "./PlayerPanel";
import TeamPanel from "./TeamPanel";
import EventLogPanel from "./EventLogPanel";
import PuzzlePanel from "./PuzzlePanel";
import { ClassId } from "@/lib/game/characters";
import { getRandomPuzzle } from "@/lib/game/puzzles";
import type { Puzzle } from "@/lib/game/puzzles/types";
import type { PuzzleRole } from "@/lib/game/puzzles/types";
import { useGameStore } from "@/store/gameStore";
import { useGameState } from "@/hooks/useGameState";
import { CROSS_PLAYER_CARD_IDS } from "@/lib/game/constants";

interface GameClientProps {
  code: string;
  classId: string;
}

// Map character class → puzzle role
const CLASS_TO_ROLE: Record<string, PuzzleRole> = {
  webdev: "webdev",
  pm: "pm",
  qa: "qa",
};

export default function GameClient({ code, classId }: GameClientProps) {
  const role: PuzzleRole = CLASS_TO_ROLE[classId] ?? "webdev";

  // ── Subscribe to Pusher / store ───────────────────────────────────────────
  useGameState(code); // wires Pusher → Zustand store

  const {
    gameState,
    players,
    activePlayerId,
    hydrateFromServer,
    eventLogs,
  } = useGameStore();

  // ── Identify current player from DB roster via session_token ─────────────
  const [mySessionToken] = useState<string | null>(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("session_token");
    }
    return null;
  });

  const isMultiplayer = !!(mySessionToken && players.some((p) => p.sessionToken === mySessionToken));
  const mainPlayer = isMultiplayer
    ? players.find((p) => p.sessionToken === mySessionToken) ?? players[0]
    : players.find((p) => p.id === "player-1") ?? players[0];

  const teammates = mainPlayer
    ? players.filter((p) => p.id !== mainPlayer.id)
    : [];

  const isMyTurn = !!mainPlayer && activePlayerId === mainPlayer.id;

  // ── Hydrate from DB on first load (handles page refresh mid-match) ────────
  const hydrated = useRef(false);
  useEffect(() => {
    if (hydrated.current || !code || !mySessionToken) return;

    const fetchAndHydrate = async () => {
      try {
        const res = await fetch(`/api/room/${code}`);
        if (!res.ok) return;
        const data = await res.json();

        if (data.gameState && data.gameState.length > 0 && data.players?.length > 0) {
          const gs = data.gameState[0];
          hydrateFromServer(
            {
              id: gs.id,
              roomId: gs.roomId,
              sprintProgress: gs.sprintProgress,
              currentTicketRole: gs.currentTicketRole,
              turnPhase: gs.turnPhase,
              bossActive: gs.bossActive,
              bossHp: gs.bossHp,
              globalTimerEndsAt: gs.globalTimerEndsAt ?? null,
              ticketTimerEndsAt: gs.ticketTimerEndsAt ?? null,
              createdAt: gs.createdAt,
              updatedAt: gs.updatedAt,
            },
            data.players,
            // Use currentTicketRole to find who is active
            data.players.find((p: { classId: string }) => p.classId === gs.currentTicketRole)?.id
              ?? data.players[0].id
          );
          hydrated.current = true;
        }
      } catch (err) {
        // Silently fall through — Pusher match-started will hydrate if match just began
        console.warn("GameClient hydration fetch failed, waiting for Pusher:", err);
      }
    };

    fetchAndHydrate();
  }, [code, mySessionToken, hydrateFromServer]);

  // ── Solo / offline fallback init ─────────────────────────────────────────
  const { initMatch } = useGameStore();
  const soloInitDone = useRef(false);
  useEffect(() => {
    // Only run solo init if this is not a real multiplayer session AND store is empty
    if (soloInitDone.current || isMultiplayer || gameState) return;
    if (!mySessionToken) {
      initMatch(classId);
      soloInitDone.current = true;
    }
  }, [isMultiplayer, gameState, mySessionToken, initMatch, classId]);

  // ── Puzzle state ──────────────────────────────────────────────────────────
  const [seenIds, setSeenIds] = useState<string[]>([]);

  // Determine puzzle level from sprint progress
  function currentLevel(): 1 | 2 | 3 {
    if (!gameState) return 1;
    const p = gameState.sprintProgress;
    if (p >= 90) return 3;
    if (p >= 51) return 3;
    if (p >= 25) return 2;
    return 1;
  }

  // Active player's puzzle — derived from activePlayerId's classId
  const activePuzzleRole: PuzzleRole =
    CLASS_TO_ROLE[
      players.find((p) => p.id === activePlayerId)?.classId ?? classId
    ] ?? "webdev";

  const [currentPuzzle, setCurrentPuzzle] = useState<Puzzle | null>(() =>
    getRandomPuzzle(role, 1)
  );

  // Spectator puzzle — what the active player is currently solving (broadcast via Pusher)
  const [spectatorPuzzle, setSpectatorPuzzle] = useState<Puzzle | null>(null);

  // When turn rotates to a new player, load their puzzle
  useEffect(() => {
    if (!activePlayerId) return;
    const level = currentLevel();
    const puzzle = getRandomPuzzle(activePuzzleRole, level, seenIds);
    if (isMyTurn) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCurrentPuzzle(puzzle);
    } else {
      setSpectatorPuzzle(puzzle);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activePlayerId]);

  // ── Handlers ──────────────────────────────────────────────────────────────

  const handleSubmit = useCallback(
    async ({ isCorrect }: { isCorrect: boolean; score: number; selectedIds: string[] }) => {
      if (!mainPlayer) return;

      try {
        await fetch(`/api/room/${code}/submit-turn`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ playerId: mainPlayer.id, isCorrect }),
        });
        // State update comes back via Pusher game-state-updated → store
      } catch (err) {
        console.error("submit-turn failed:", err);
      }
    },
    [mainPlayer, code]
  );

  const handleHint = useCallback(() => {
    if (!currentPuzzle || !mainPlayer) return;
    if (currentPuzzle.hintCost === 0) return;

    // Self-only AP deduction — local for instant feedback
    useGameStore.setState((state) => ({
      players: state.players.map((p) =>
        p.id === mainPlayer.id
          ? { ...p, ap: Math.max(0, p.ap - currentPuzzle.hintCost) }
          : p
      ),
    }));
  }, [currentPuzzle, mainPlayer]);

  const handleTimeout = useCallback(async () => {
    if (!mainPlayer) return;
    try {
      await fetch(`/api/room/${code}/submit-turn`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ playerId: mainPlayer.id, isCorrect: false }),
      });
    } catch (err) {
      console.error("submit-turn (timeout) failed:", err);
    }
  }, [mainPlayer, code]);

  const handleNext = useCallback(() => {
    if (!currentPuzzle) return;
    const newSeen = [...seenIds, currentPuzzle.id];
    setSeenIds(newSeen);
    // Next puzzle loads via useEffect when activePlayerId changes after Pusher update
  }, [currentPuzzle, seenIds]);

  const handlePlayCard = useCallback(
    async (playerId: string, cardId: string, targetPlayerId?: string) => {
      const isCrossPlayer = CROSS_PLAYER_CARD_IDS.includes(cardId);

      if (isCrossPlayer) {
        // Cross-player card → server route
        try {
          await fetch(`/api/room/${code}/play-card`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ playerId, cardId, targetPlayerId }),
          });
        } catch (err) {
          console.error("play-card failed:", err);
        }
      } else {
        // Self-only card → local store mutation for instant feedback
        useGameStore.getState().playCard(playerId, cardId);
      }
    },
    [code]
  );

  // ── Render ────────────────────────────────────────────────────────────────

  if (!gameState || !mainPlayer) {
    return (
      <div className="min-h-screen bg-[#0D0D14] flex items-center justify-center font-mono text-zinc-500 text-xs">
        <div className="flex flex-col items-center gap-3">
          <div className="w-1 h-6 bg-cyan-primary animate-pulse" />
          <span>Syncing match pipeline...</span>
        </div>
      </div>
    );
  }

  const displayPuzzle = isMyTurn ? currentPuzzle : spectatorPuzzle;
  const activePlayer = players.find((p) => p.id === activePlayerId);

  return (
    <div className="min-h-screen bg-[#0D0D14] text-zinc-100 font-sans overflow-hidden crt-flicker selection:bg-cyan-primary selection:text-workspace relative">
      <div className="scanline-overlay" />

      {/* HUD: Top Bar */}
      <MatchTopBar code={code} />

      {/* Main Interface: Multi-Panel Grid (20 / 60 / 20) */}
      <main className="fixed inset-0 top-[88px] bottom-14 grid grid-cols-[20%_60%_20%] gap-4 p-4 overflow-hidden bg-[#0D0D14]">

        {/* Left Panel - Current Player */}
        <PlayerPanel
          classId={classId as ClassId}
          displayName={mainPlayer.displayName}
          hp={mainPlayer.hp}
          ap={mainPlayer.ap}
          cards={mainPlayer.cards || []}
          isActive={isMyTurn}
          onPlayCard={(cardId) => handlePlayCard(mainPlayer.id, cardId)}
        />

        {/* Center Panel: Puzzle */}
        <section className="flex-grow bg-[#0D0D14] border border-zinc-900 rounded-none flex flex-col overflow-hidden relative ambient-zone-1-border shadow-2xl">
          {isMyTurn ? (
            // ── Active player: interactive puzzle ──
            displayPuzzle ? (
              <PuzzlePanel
                key={displayPuzzle.id}
                puzzle={displayPuzzle}
                playerAP={mainPlayer.ap}
                ticketNumber={seenIds.length + 1}
                onSubmit={handleSubmit}
                onHint={handleHint}
                onTimeout={handleTimeout}
                onNext={handleNext}
              />
            ) : (
              <div className="flex-grow flex items-center justify-center">
                <p className="text-zinc-650 font-mono text-xs">No puzzle available</p>
              </div>
            )
          ) : (
            // ── Spectator: read-only view of active player's puzzle ──
            <SpectatorView
              activePlayerName={activePlayer?.displayName ?? "Teammate"}
              activePlayerClassId={activePlayer?.classId ?? "webdev"}
              puzzle={spectatorPuzzle}
            />
          )}
        </section>

        {/* Right Panel - Teammates */}
        <TeamPanel
          teammates={teammates}
          onPlayCard={(playerId, cardId) => handlePlayCard(playerId, cardId)}
        />
      </main>

      {/* HUD: Bottom Panel - Event Log */}
      <EventLogPanel logs={eventLogs} />
    </div>
  );
}

// ── Spectator View ────────────────────────────────────────────────────────────

interface SpectatorViewProps {
  activePlayerName: string;
  activePlayerClassId: string;
  puzzle: Puzzle | null;
}

function SpectatorView({ activePlayerName, activePlayerClassId, puzzle }: SpectatorViewProps) {
  const roleColors: Record<string, string> = {
    webdev: "text-cyan-primary border-cyan-primary",
    pm: "text-amber-primary border-amber-primary",
    qa: "text-purple-400 border-purple-500",
  };
  const color = roleColors[activePlayerClassId] ?? "text-zinc-400 border-zinc-600";

  return (
    <div className="flex flex-col h-full">
      {/* Spectator header */}
      <div className={`shrink-0 px-5 py-3 border-b border-zinc-900 flex items-center gap-3`}>
        <div className={`w-2 h-2 rounded-full bg-current animate-pulse ${color.split(" ")[0]}`} />
        <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
          LIVE: Watching
        </span>
        <span className={`font-display font-bold text-sm uppercase tracking-wide ${color.split(" ")[0]}`}>
          {activePlayerName}
        </span>
        <span className="font-mono text-[9px] text-zinc-600 ml-auto">
          Read-only — your turn next
        </span>
      </div>

      {/* Spectator puzzle display (read-only) */}
      {puzzle ? (
        <div className="flex-grow px-5 py-4 overflow-y-auto space-y-4">
          <h2 className="font-display font-bold text-base text-zinc-200 leading-tight">
            {puzzle.title}
          </h2>
          <p className="text-zinc-400/70 text-xs leading-relaxed font-sans">
            {puzzle.scenario}
          </p>
          {puzzle.brokenCode && (
            <div className="bg-[#16161a] border border-[#2d2d34] rounded-lg overflow-hidden">
              <div className="flex items-center gap-1.5 px-4 py-2 bg-[#212128] border-b border-[#2d2d34]">
                <div className="w-2.5 h-2.5 rounded-full bg-[#FF5F56]" />
                <div className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E]" />
                <div className="w-2.5 h-2.5 rounded-full bg-[#27C93F]" />
              </div>
              <pre className="p-4 font-mono text-[11px] text-zinc-400 overflow-x-auto whitespace-pre-wrap leading-relaxed opacity-60 select-none">
                {puzzle.brokenCode}
              </pre>
            </div>
          )}
          <div className="mt-4 p-3 border border-dashed border-zinc-800 text-center">
            <p className="font-mono text-[10px] text-zinc-600 uppercase tracking-wider">
              Answer options hidden — submit is locked until your turn
            </p>
          </div>
        </div>
      ) : (
        <div className="flex-grow flex items-center justify-center">
          <div className="text-center space-y-2">
            <div className="w-1 h-8 bg-zinc-800 mx-auto animate-pulse" />
            <p className="font-mono text-[10px] text-zinc-600 uppercase tracking-wider">
              Waiting for {activePlayerName}...
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
