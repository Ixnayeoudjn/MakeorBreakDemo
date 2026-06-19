"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import Link from "next/link";
import MatchTopBar from "./MatchTopBar";
import PlayerPanel from "./PlayerPanel";
import TeamPanel from "./TeamPanel";
import EventLogPanel from "./EventLogPanel";
import PuzzlePanel from "./PuzzlePanel";
import { ClassId } from "@/lib/game/characters";
import { getPuzzleById } from "@/lib/game/puzzles";
import type { Puzzle } from "@/lib/game/puzzles/types";
import { Player } from "@/lib/game/types";
import { useGameStore } from "@/store/gameStore";
import { useGameState } from "@/hooks/useGameState";
import { BossBar } from "./BossBar";
import HintModal from "./HintModal";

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
    matchOutcome,
    setMatchOutcome,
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

  // ── Hint Modal State ──────────────────────────────────────────────────────
  const [hintText, setHintText] = useState<string | null>(null);
  const [showHintModal, setShowHintModal] = useState(false);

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

  // ── Monitor global timer expiration ─────────────────────────────────────────
  useEffect(() => {
    if (!gameState?.globalTimerEndsAt || matchOutcome) return;

    const checkTimer = () => {
      const remaining = Math.floor(
        (new Date(gameState.globalTimerEndsAt!).getTime() - Date.now()) / 1000
      );
      if (remaining <= 0) {
        if (isMultiplayer) {
          fetch(`/api/room/${code}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
          }).catch((err) => console.error("Failed to trigger match failure:", err));
        } else {
          setMatchOutcome("failed");
        }
      }
    };

    checkTimer();
    const interval = setInterval(checkTimer, 1000);
    return () => clearInterval(interval);
  }, [gameState?.globalTimerEndsAt, matchOutcome, isMultiplayer, code, setMatchOutcome]);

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

  const handleHint = useCallback(async () => {
    if (!displayPuzzle || !mainPlayer) return;

    if (isMultiplayer) {
      try {
        const res = await fetch(`/api/room/${code}/hint`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ playerId: mainPlayer.id }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.hint) {
            setHintText(data.hint);
            setShowHintModal(true);
          }
          if (data.gameState) {
            applyServerUpdate(data.gameState, data.players, data.activePlayerId);
          }
        }
      } catch (err) {
        console.error("hint request failed:", err);
      }
    } else {
      // Solo/offline fallback: deduct AP and show explanation/fallback hint locally
      if (mainPlayer.ap >= displayPuzzle.hintCost) {
        useGameStore.setState((state) => ({
          players: state.players.map((p) =>
            p.id === mainPlayer.id
              ? { ...p, ap: Math.max(0, p.ap - displayPuzzle.hintCost) }
              : p
          ),
        }));
        setHintText(displayPuzzle.explanation || "No hint details decrypted. Keep debugging!");
        setShowHintModal(true);
      }
    }
  }, [displayPuzzle, mainPlayer, isMultiplayer, code, applyServerUpdate]);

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

      {/* Main Interface: Multi-Panel Grid (25% / 75%) */}
      <main className="fixed inset-0 top-[88px] bottom-14 grid grid-cols-[25%_75%] gap-4 p-4 overflow-hidden bg-[#0D0D14]">

        {/* Left Section - Unified Team Sidebar */}
        <aside className="h-full flex flex-col bg-[#0D0D14]/40 backdrop-blur-md border-r border-zinc-900/50 transition-all duration-300 overflow-hidden">
          {/* Player stats section */}
          <div className="flex-shrink-0 overflow-y-auto border-b border-zinc-900/50 max-h-[60%]">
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
          </div>

          {/* Team status section */}
          <div className="flex-grow overflow-y-auto">
            <TeamPanel
              mainPlayer={mainPlayer}
              teammates={teammates}
              onPlayCard={(playerId, cardId) => handlePlayCard(playerId, cardId)}
            />
          </div>
        </aside>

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

      {/* Results Overlay Modal */}
      {matchOutcome && (
        <ResultsOverlay
          outcome={matchOutcome}
          players={players}
          eventLogs={eventLogs}
          code={code}
        />
      )}

      {/* Hint Decryptor Modal */}
      {showHintModal && hintText && (
        <HintModal
          key={hintText}
          hint={hintText}
          onClose={() => {
            setShowHintModal(false);
            setHintText(null);
          }}
        />
      )}

      {/* Dev Tools (Development Mode Only) */}
      {process.env.NODE_ENV === "development" && (
        <div className="fixed bottom-16 right-4 z-[9999] bg-zinc-950/90 backdrop-blur border border-zinc-800 p-2 flex gap-1.5 text-[9px] font-mono shadow-xl">
          <span className="text-zinc-650 uppercase self-center px-1 font-bold">DEV:</span>
          <button 
            onClick={() => useGameStore.getState().setMatchOutcome("won")}
            className="px-2 py-1 bg-cyan-primary/10 border border-cyan-primary/30 text-cyan-primary hover:bg-cyan-primary/20 cursor-pointer"
          >
            Trigger Win
          </button>
          <button 
            onClick={() => useGameStore.getState().setMatchOutcome("failed")}
            className="px-2 py-1 bg-coral-primary/10 border border-coral-primary/30 text-coral-primary hover:bg-coral-primary/20 cursor-pointer"
          >
            Trigger Fail
          </button>
          {matchOutcome && (
            <button 
              onClick={() => useGameStore.getState().setMatchOutcome(null)}
              className="px-2 py-1 bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white cursor-pointer"
            >
              Reset UI
            </button>
          )}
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
            <p className="font-mono text-[10px] text-zinc-650 uppercase tracking-wider">
              Answer options hidden — submit is locked until your turn
            </p>
          </div>
        </div>
      ) : (
        <div className="flex-grow flex items-center justify-center">
          <div className="text-center space-y-2">
            <div className="w-1 h-8 bg-zinc-850 mx-auto animate-pulse" />
            <p className="font-mono text-[10px] text-zinc-650 uppercase tracking-wider">
              Waiting for {activePlayerName}...
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Results Overlay ───────────────────────────────────────────────────────────

interface ResultsLogEntry {
  eventType: string;
  payload?: {
    playerId?: string;
    [key: string]: unknown;
  } | null;
}

interface ResultsOverlayProps {
  outcome: "won" | "failed";
  players: Player[];
  eventLogs: ResultsLogEntry[];
  code: string;
}

function ResultsOverlay({ outcome, players, eventLogs, code }: ResultsOverlayProps) {
  const isWon = outcome === "won";

  return (
    <div className="fixed inset-0 z-[100000] flex items-center justify-center bg-black/85 backdrop-blur-md p-4 md:p-6 overflow-y-auto animate-fade-in font-mono">
      <div className="scanline-overlay" />
      <div className={`w-full max-w-3xl bg-[#16161a] border ${
        isWon ? "border-cyan-primary/50 shadow-[0_0_50px_rgba(91,255,181,0.15)]" : "border-coral-primary/50 shadow-[0_0_50px_rgba(255,115,115,0.15)]"
      } p-6 md:p-8 relative`}>
        
        {/* Frame corner highlights */}
        <div className={`absolute top-0 left-0 w-6 h-px ${isWon ? "bg-cyan-primary" : "bg-coral-primary"}`} />
        <div className={`absolute top-0 left-0 w-px h-6 ${isWon ? "bg-cyan-primary" : "bg-coral-primary"}`} />
        <div className={`absolute bottom-0 right-0 w-6 h-px ${isWon ? "bg-cyan-primary" : "bg-coral-primary"}`} />
        <div className={`absolute bottom-0 right-0 w-px h-6 ${isWon ? "bg-cyan-primary" : "bg-coral-primary"}`} />

        <div className="text-center space-y-6">
          <div>
            <span className={`text-[10px] font-bold uppercase tracking-widest px-3 py-1 bg-zinc-950 border ${
              isWon ? "border-cyan-primary/30 text-cyan-primary" : "border-coral-primary/30 text-coral-primary"
            }`}>
              Match Concluded — Room Code: {code}
            </span>
          </div>

          <h1 className={`text-3xl md:text-5xl font-extrabold tracking-tighter uppercase ${
            isWon ? "text-cyan-primary drop-shadow-[0_0_12px_rgba(91,255,181,0.3)]" : "text-coral-primary drop-shadow-[0_0_12px_rgba(255,115,115,0.3)]"
          }`}>
            {isWon ? "DEPLOYMENT SUCCESS" : "DEPLOYMENT FAILURE"}
          </h1>

          <p className="text-xs text-zinc-400 max-w-lg mx-auto font-sans leading-relaxed">
            {isWon 
              ? "Congratulations! The team has successfully resolved all tickets, pushed the release build, and bypassed the Micromanager's validation gates."
              : "Warning: Critical team destabilization. Morale depleted, or player terminal crashed under stress. Sprint aborted."
            }
          </p>

          {/* Performance Grid */}
          <div className="border border-zinc-900 bg-zinc-950/80 p-4 md:p-6 space-y-6 text-left">
            <div className="flex items-center justify-between border-b border-zinc-900 pb-3">
              <span className="text-xs uppercase text-zinc-450 font-bold tracking-wider">intern performance stats</span>
              <span className="text-[10px] text-zinc-650">Metric breakdown</span>
            </div>

            <div className="space-y-4">
              {players.map((player) => {
                // Calculate individual player metrics
                const solvedCount = eventLogs.filter(
                  (log) => log.eventType === "puzzle_success" && log.payload?.playerId === player.id
                ).length;
                const failedCount = eventLogs.filter(
                  (log) => log.eventType === "puzzle_fail" && log.payload?.playerId === player.id
                ).length;
                const cardsPlayedCount = eventLogs.filter(
                  (log) => log.eventType === "card_played" && log.payload?.playerId === player.id
                ).length;

                const roleColors: Record<string, { text: string; bg: string; border: string }> = {
                  webdev: { text: "text-cyan-primary", bg: "bg-cyan-primary/5", border: "border-cyan-primary/20" },
                  pm: { text: "text-amber-primary", bg: "bg-amber-primary/5", border: "border-amber-primary/20" },
                  qa: { text: "text-purple-400", bg: "bg-purple-400/5", border: "border-purple-500/20" },
                };
                const classColors = roleColors[player.classId] || { text: "text-zinc-400", bg: "bg-zinc-900", border: "border-zinc-800" };

                return (
                  <div key={player.id} className="border border-zinc-900 p-3 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#111115]">
                    {/* Left side: player info */}
                    <div className="flex items-center gap-3">
                      <div className={`w-3 h-3 rounded-full ${player.isCrashed ? "bg-coral-primary animate-pulse" : "bg-emerald-500"} `} />
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-bold text-zinc-200">{player.displayName}</span>
                          {player.isHost && (
                            <span className="text-[8px] bg-zinc-850 px-1 border border-zinc-800 text-zinc-550 uppercase">Host</span>
                          )}
                        </div>
                        <span className={`text-[10px] uppercase font-bold tracking-wider ${classColors.text}`}>
                          {player.classId === "webdev" ? "Web Developer" : player.classId === "pm" ? "Product Manager" : "Quality Assurance"}
                        </span>
                      </div>
                    </div>

                    {/* Middle: stats */}
                    <div className="grid grid-cols-3 gap-2 md:gap-4 text-center">
                      <div className="px-2 py-1 bg-zinc-950 border border-zinc-900/60 rounded">
                        <div className="text-[9px] uppercase text-zinc-550">Solved</div>
                        <div className="text-xs font-extrabold text-cyan-primary">{solvedCount}</div>
                      </div>
                      <div className="px-2 py-1 bg-zinc-950 border border-zinc-900/60 rounded">
                        <div className="text-[9px] uppercase text-zinc-550">Failed</div>
                        <div className="text-xs font-extrabold text-coral-primary">{failedCount}</div>
                      </div>
                      <div className="px-2 py-1 bg-zinc-950 border border-zinc-900/60 rounded">
                        <div className="text-[9px] uppercase text-zinc-550">Cards</div>
                        <div className="text-xs font-extrabold text-amber-primary">{cardsPlayedCount}</div>
                      </div>
                    </div>

                    {/* Right side: status label */}
                    <div className="text-right flex items-center md:flex-col justify-between md:justify-center border-t md:border-t-0 pt-2 md:pt-0 border-zinc-900">
                      <div className="text-[9px] uppercase text-zinc-550 md:block hidden mb-1">Status</div>
                      <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${
                        player.isCrashed ? "bg-coral-primary/10 border-coral-primary/20 text-coral-primary" : "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                      }`}>
                        {player.isCrashed ? "CRASHED" : `ACTIVE (${player.hp} HP)`}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row justify-center items-center gap-4 pt-4">
            <Link href="/lobby" className="w-full sm:w-auto px-8 py-3.5 bg-brand-neon hover:bg-brand-neon/90 text-bg-darkest font-extrabold uppercase tracking-widest text-[10px] border border-brand-neon shadow-[0_0_20px_rgba(93,202,165,0.2)] transition-all active:scale-[0.98] text-center">
              Play Again / Lobby
            </Link>
            <Link href="/" className="w-full sm:w-auto px-8 py-3.5 bg-zinc-950 border border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-white uppercase tracking-widest text-[10px] transition-all text-center">
              Exit to Terminal
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
}
