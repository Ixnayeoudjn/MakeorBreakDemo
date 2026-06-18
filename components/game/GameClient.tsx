"use client";

import { useState, useCallback } from "react";
import MatchTopBar from "./MatchTopBar";
import PlayerPanel from "./PlayerPanel";
import TeamPanel from "./TeamPanel";
import EventLogPanel from "./EventLogPanel";
import PuzzlePanel from "./PuzzlePanel";
import { ClassId } from "@/lib/game/characters";
import { getRandomPuzzle } from "@/lib/game/puzzles";
import type { Puzzle } from "@/lib/game/puzzles/types";
import type { PuzzleRole } from "@/lib/game/puzzles/types";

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

  // Track which puzzles have been seen to avoid immediate repeats
  const [seenIds, setSeenIds] = useState<string[]>([]);
  const [playerAP, setPlayerAP] = useState(3);
  const [velocity, setVelocity] = useState(0);

  // Start with a Loop 1 puzzle
  const [currentPuzzle, setCurrentPuzzle] = useState<Puzzle | null>(
    () => getRandomPuzzle(role, 1)
  );

  // Determine loop level from current velocity
  function currentLoop(): 1 | 2 | 3 {
    if (velocity >= 70) return 3;
    if (velocity >= 35) return 2;
    return 1;
  }

  const handleSubmit = useCallback(
    ({
      isCorrect,
      score,
    }: {
      isCorrect: boolean;
      score: number;
      selectedIds: string[];
    }) => {
      if (isCorrect) {
        setVelocity((v) => Math.min(100, v + Math.round(score * 20)));
      }
    },
    []
  );

  const handleHint = useCallback(() => {
    if (!currentPuzzle) return;
    if (currentPuzzle.hintCost === 0) return; // free hint
    setPlayerAP((ap) => Math.max(0, ap - currentPuzzle.hintCost));
  }, [currentPuzzle]);

  const handleTimeout = useCallback(() => {
    // No velocity gain; just move to next
  }, []);

  const handleNext = useCallback(() => {
    if (!currentPuzzle) return;
    const newSeen = [...seenIds, currentPuzzle.id];
    setSeenIds(newSeen);
    const loop = currentLoop();
    const next = getRandomPuzzle(role, loop, newSeen);
    setCurrentPuzzle(next);
  }, [currentPuzzle, seenIds, role, velocity]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="min-h-screen bg-[#0c0c0e] text-zinc-100 font-sans overflow-hidden crt-flicker selection:bg-cyan-primary selection:text-workspace relative">
      <div className="scanline-overlay" />

      {/* HUD: Top Bar */}
      <MatchTopBar code={code} />

      {/* Main Interface: Multi-Panel */}
      <main className="fixed inset-0 top-[104px] bottom-32 flex gap-4 p-4 overflow-hidden bg-[#0c0c0e]">

        {/* HUD: Left Panel */}
        <PlayerPanel classId={classId as ClassId} />

        {/* Center Panel: Live Puzzle */}
        <section className="flex-grow bg-panel-dark border border-zinc-800 rounded-sm flex flex-col overflow-hidden relative">
          {currentPuzzle ? (
            <PuzzlePanel
              key={currentPuzzle.id}
              puzzle={currentPuzzle}
              playerAP={playerAP}
              onSubmit={handleSubmit}
              onHint={handleHint}
              onTimeout={handleTimeout}
              onNext={handleNext}
            />
          ) : (
            <div className="flex-grow flex items-center justify-center">
              <p className="text-zinc-600 font-mono text-xs">No puzzle available</p>
            </div>
          )}
        </section>

        {/* HUD: Right Panel */}
        <TeamPanel />

      </main>

      {/* HUD: Bottom Panel */}
      <EventLogPanel />
    </div>
  );
}
