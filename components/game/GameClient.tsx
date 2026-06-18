"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import MatchTopBar from "./MatchTopBar";
import PlayerPanel from "./PlayerPanel";
import TeamPanel from "./TeamPanel";
import EventLogPanel from "./EventLogPanel";
import PuzzlePanel from "./PuzzlePanel";
import { ClassId } from "@/lib/game/characters";
import { getPuzzleById } from "@/lib/game/puzzles";
import type { Puzzle } from "@/lib/game/puzzles/types";
import { useGameStore } from "@/store/gameStore";
import { useGameState } from "@/hooks/useGameState";
import { BossBar } from "./BossBar";

interface GameClientProps {
  code: string;
  classId: string;
}

export default function GameClient({ code, classId }: GameClientProps) {

  // ── Subscribe to Pusher / store ───────────────────────────────────────────
  useGameState(code); // wires Pusher → Zustand store

  const {
    gameState,
    players,
    activePlayerId,
    hydrateFromServer,
    applyServerUpdate,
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

  // ── Level-up banner state ──────────────────────────────────────────────────
  const [showLevelAlert, setShowLevelAlert] = useState<{
    zone: string;
    title: string;
    details: string;
  } | null>(null);

  const prevProgressRef = useRef<number | null>(null);

  useEffect(() => {
    if (gameState?.sprintProgress !== undefined) {
      const prevProgress = prevProgressRef.current;
      const currentProgress = gameState.sprintProgress;
      prevProgressRef.current = currentProgress;

      if (prevProgress !== null && currentProgress > prevProgress) {
        const getZoneLocal = (p: number) => {
          if (p >= 90) return "finalboss";
          if (p >= 51) return "level3";
          if (p === 50) return "subboss";
          if (p >= 25) return "level2";
          return "level1";
        };
        const prevZone = getZoneLocal(prevProgress);
        const currentZone = getZoneLocal(currentProgress);

        if (prevZone !== currentZone) {
          const zoneDetails: Record<string, { title: string; details: string }> = {
            level2: {
              title: "LEVEL 2 UNLOCKED: INTEGRATION TEST",
              details: "⚠️ Miss Penalty is now active (5% sprint reduction per failure). All active interns dealt +2 cards.",
            },
            subboss: {
              title: "WARNING: SUB-BOSS ENCOUNTER",
              details: "⚠️ A critical server disruption has been detected! Teammates can spend AP to attack or assist.",
            },
            level3: {
              title: "LEVEL 3 UNLOCKED: PRODUCTION RUN",
              details: "⚠️ Advanced ticket difficulty active. All active interns dealt +2 cards.",
            },
            finalboss: {
              title: "ALERT: MICROMANAGER DEPLOYMENT GATE",
              details: "🔥 Final boss defenses active. Eliminate the bug before energy/morale reaches 0!",
            },
          };

          const alertData = zoneDetails[currentZone];
          if (alertData) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setShowLevelAlert({
              zone: currentZone,
              title: alertData.title,
              details: alertData.details,
            });

            // Auto-dismiss after 3.5 seconds
            const timer = setTimeout(() => {
              setShowLevelAlert(null);
            }, 3500);
            return () => clearTimeout(timer);
          }
        }
      }
    }
  }, [gameState?.sprintProgress]);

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
              currentPuzzleId: gs.currentPuzzleId ?? null,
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
  const staticPuzzle = gameState?.currentPuzzleId ? getPuzzleById(gameState.currentPuzzleId) ?? null : null;
  const [dynamicPuzzle, setDynamicPuzzle] = useState<Puzzle | null>(null);

  useEffect(() => {
    if (!gameState?.currentPuzzleId || staticPuzzle) {
      if (dynamicPuzzle !== null) {
        const timer = setTimeout(() => setDynamicPuzzle(null), 0);
        return () => clearTimeout(timer);
      }
      return;
    }

    // It's an AI-generated/cached puzzle. Fetch from the server!
    let active = true;
    const fetchPuzzle = async () => {
      try {
        const res = await fetch(`/api/room/${code}/active-puzzle?id=${gameState.currentPuzzleId}`);
        if (res.ok) {
          const data = await res.json();
          if (active && data.puzzle) {
            setDynamicPuzzle(data.puzzle);
          }
        }
      } catch (err) {
        console.error("Failed to fetch dynamic puzzle details:", err);
      }
    };
    fetchPuzzle();

    return () => {
      active = false;
    };
  }, [gameState?.currentPuzzleId, code, staticPuzzle, dynamicPuzzle]);

  const displayPuzzle = staticPuzzle || dynamicPuzzle;



  // ── Handlers ──────────────────────────────────────────────────────────────

  const handleSubmit = useCallback(
    async ({ isCorrect }: { isCorrect: boolean; score: number; selectedIds: string[] }) => {
      if (!mainPlayer) return;

      try {
        const res = await fetch(`/api/room/${code}/submit-turn`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ playerId: mainPlayer.id, isCorrect }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.gameState) {
            applyServerUpdate(data.gameState, data.players, data.activePlayerId);
          }
        }
      } catch (err) {
        console.error("submit-turn failed:", err);
      }
    },
    [mainPlayer, code, applyServerUpdate]
  );

  const handleHint = useCallback(() => {
    if (!displayPuzzle || !mainPlayer) return;
    if (displayPuzzle.hintCost === 0) return;

    // Self-only AP deduction — local for instant feedback
    useGameStore.setState((state) => ({
      players: state.players.map((p) =>
        p.id === mainPlayer.id
          ? { ...p, ap: Math.max(0, p.ap - displayPuzzle.hintCost) }
          : p
      ),
    }));
  }, [displayPuzzle, mainPlayer]);

  const handleTimeout = useCallback(async () => {
    if (!mainPlayer) return;
    try {
      const res = await fetch(`/api/room/${code}/submit-turn`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ playerId: mainPlayer.id, isCorrect: false }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.gameState) {
          applyServerUpdate(data.gameState, data.players, data.activePlayerId);
        }
      }
    } catch (err) {
      console.error("submit-turn (timeout) failed:", err);
    }
  }, [mainPlayer, code, applyServerUpdate]);

  const handleNext = useCallback(async () => {
    if (!mainPlayer || !displayPuzzle) return;
    const newSeen = [...seenIds, displayPuzzle.id];
    setSeenIds(newSeen);
    try {
      const res = await fetch(`/api/room/${code}/next-ticket`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ playerId: mainPlayer.id }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.gameState) {
          applyServerUpdate(data.gameState, data.players, data.activePlayerId);
        }
      }
    } catch (err) {
      console.error("next-ticket failed:", err);
    }
  }, [mainPlayer, code, displayPuzzle, seenIds, applyServerUpdate]);

  const handlePlayCard = useCallback(
    async (playerId: string, cardId: string, targetPlayerId?: string) => {
      if (isMultiplayer) {
        // Multiplayer -> always route through server to synchronize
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
        // Solo/offline fallback -> local store mutation
        useGameStore.getState().playCard(playerId, cardId);
      }
    },
    [code, isMultiplayer]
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
          teammates={teammates}
          onPlayCard={(cardId, targetPlayerId) => handlePlayCard(mainPlayer.id, cardId, targetPlayerId)}
        />

        {/* Center Panel: Puzzle */}
        <section className="flex-grow bg-[#0D0D14] border border-zinc-900 rounded-none flex flex-col overflow-hidden relative ambient-zone-1-border shadow-2xl">
          {isMyTurn ? (
            // ── Active player: interactive puzzle ──
            <>
              {(gameState.sprintProgress === 50 || gameState.sprintProgress >= 90) && (
                <div className="shrink-0 p-4 border-b border-zinc-900 bg-[#0C0D1B]">
                  <BossBar hp={gameState.bossHp} comboCount={0} />
                </div>
              )}
              {displayPuzzle ? (
                <PuzzlePanel
                  key={displayPuzzle.id}
                  puzzle={displayPuzzle}
                  playerAP={mainPlayer.ap}
                  ticketNumber={seenIds.length + 1}
                  onSubmit={handleSubmit}
                  onHint={handleHint}
                  onTimeout={handleTimeout}
                  onNext={handleNext}
                  activeEffects={gameState.activeEffects}
                  classId={classId}
                  playerId={mainPlayer.id}
                />
              ) : (
                <div className="flex-grow flex items-center justify-center">
                  <p className="text-zinc-650 font-mono text-xs">No puzzle available</p>
                </div>
              )}
            </>
          ) : (
            // ── Spectator: read-only view of active player's puzzle ──
            <SpectatorView
              activePlayerName={activePlayer?.displayName ?? "Teammate"}
              activePlayerClassId={activePlayer?.classId ?? "webdev"}
              puzzle={displayPuzzle}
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

      {/* Premium level-up banner overlay */}
      {showLevelAlert && (
        <div className="fixed inset-0 flex items-center justify-center z-[9999] bg-black/80 backdrop-blur-md transition-all duration-500 animate-fade-in">
          <div className="border border-cyan-primary/40 bg-[#16161a] p-8 max-w-lg w-full mx-4 relative shadow-[0_0_50px_rgba(91,255,181,0.1)] text-center">
            {/* Retro scanlines & frame effect */}
            <div className="absolute inset-0 pointer-events-none border border-zinc-900/60 m-1" />
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#0D0D14] px-4 font-mono text-[10px] text-cyan-primary tracking-widest font-bold uppercase whitespace-nowrap">
              SYSTEM NOTIFICATION
            </div>

            <div className="space-y-4">
              <div className="inline-flex p-3 bg-cyan-primary/10 rounded-full border border-cyan-primary/20 animate-pulse">
                <svg className="w-8 h-8 text-cyan-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>

              <h2 className="font-display text-lg md:text-xl font-extrabold text-white tracking-wide uppercase leading-tight drop-shadow-[0_0_12px_rgba(255,255,255,0.1)]">
                {showLevelAlert.title}
              </h2>

              <p className="font-mono text-xs text-zinc-400 leading-relaxed max-w-sm mx-auto">
                {showLevelAlert.details}
              </p>

              <div className="pt-2 font-mono text-[9px] text-zinc-650 uppercase tracking-widest animate-pulse">
                Click anywhere or wait to dismiss...
              </div>
            </div>

            {/* Custom dismiss overlay button */}
            <button 
              onClick={() => setShowLevelAlert(null)}
              className="absolute inset-0 w-full h-full cursor-pointer opacity-0"
              aria-label="Dismiss alert"
            />
          </div>
        </div>
      )}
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
