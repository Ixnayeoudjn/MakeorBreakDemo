"use client";

import { useState, useCallback, useEffect } from "react";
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

  const {
    gameState,
    players,
    activePlayerId,
    initMatch,
    applyPuzzleResult,
    playCard,
  } = useGameStore();

  // Initialize local match state on component mount
  useEffect(() => {
    initMatch(classId);
  }, [classId, initMatch]);

  // Track which puzzles have been seen to avoid immediate repeats
  const [seenIds, setSeenIds] = useState<string[]>([]);

  // Start with a Loop 1 puzzle
  const [currentPuzzle, setCurrentPuzzle] = useState<Puzzle | null>(() =>
    getRandomPuzzle(role, 1)
  );

  // Determine loop level from current sprint progress
  function currentLoop(): 1 | 2 | 3 {
    if (!gameState) return 1;
    const progress = gameState.sprintProgress;
    if (progress >= 90) return 3; // final boss / level 3
    if (progress >= 51) return 3;
    if (progress >= 25) return 2;
    return 1;
  }

  const handleSubmit = useCallback(
    ({
      isCorrect,
    }: {
      isCorrect: boolean;
      score: number;
      selectedIds: string[];
    }) => {
      applyPuzzleResult(isCorrect);
    },
    [applyPuzzleResult]
  );

  const handleHint = useCallback(() => {
    if (!currentPuzzle || !gameState) return;
    const mainPlayer = players.find((p) => p.id === "player-1");
    if (!mainPlayer) return;
    if (currentPuzzle.hintCost === 0) return;

    // Locally deduct AP for hint using store playCard or customize
    useGameStore.setState((state) => ({
      players: state.players.map((p) =>
        p.id === "player-1" ? { ...p, ap: Math.max(0, p.ap - currentPuzzle.hintCost) } : p
      ),
    }));
  }, [currentPuzzle, gameState, players]);

  const handleTimeout = useCallback(() => {
    applyPuzzleResult(false);
  }, [applyPuzzleResult]);

  const handleNext = useCallback(() => {
    if (!currentPuzzle || !gameState) return;
    const newSeen = [...seenIds, currentPuzzle.id];
    setSeenIds(newSeen);
    const loop = currentLoop();
    const next = getRandomPuzzle(role, loop, newSeen);
    setCurrentPuzzle(next);
  }, [currentPuzzle, seenIds, role, gameState]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!gameState) {
    return (
      <div className="min-h-screen bg-[#0D0D14] flex items-center justify-center font-mono text-zinc-650 text-xs">
        Initializing simulator pipeline...
      </div>
    );
  }

  const mainPlayer = players.find((p) => p.id === "player-1") || players[0];
  const teammates = players.filter((p) => p.id !== "player-1");

  return (
    <div className="min-h-screen bg-[#0D0D14] text-zinc-100 font-sans overflow-hidden crt-flicker selection:bg-cyan-primary selection:text-workspace relative">
      <div className="scanline-overlay" />

      {/* HUD: Top Bar */}
      <MatchTopBar code={code} />

      {/* Main Interface: Multi-Panel Grid (20 / 60 / 20) */}
      <main className="fixed inset-0 top-[88px] bottom-14 grid grid-cols-[20%_60%_20%] gap-4 p-4 overflow-hidden bg-[#0D0D14]">
        
        {/* HUD: Left Panel - Player Info (semi-transparent, no hard borders) */}
        <PlayerPanel
          classId={classId as ClassId}
          displayName={mainPlayer.displayName}
          hp={mainPlayer.hp}
          ap={mainPlayer.ap}
          cards={mainPlayer.cards || []}
          isActive={activePlayerId === mainPlayer.id}
          onPlayCard={(cardId) => playCard(mainPlayer.id, cardId)}
        />

        {/* Center Panel: Live Puzzle - Full brightness/contrast, ambient cyan glow border */}
        <section className="flex-grow bg-[#0D0D14] border border-zinc-900 rounded-none flex flex-col overflow-hidden relative ambient-zone-1-border shadow-2xl">
          {currentPuzzle ? (
            <PuzzlePanel
              key={currentPuzzle.id}
              puzzle={currentPuzzle}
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
          )}
        </section>

        {/* HUD: Right Panel - Teammate Info (semi-transparent, no hard borders) */}
        <TeamPanel
          teammates={teammates}
          onPlayCard={(playerId, cardId) => playCard(playerId, cardId)}
        />
      </main>

      {/* HUD: Bottom Panel */}
      <EventLogPanel />
    </div>
  );
}
