"use client";

import { AlertTriangle } from "lucide-react";
import { useGameStore } from "@/store/gameStore";
import { useState, useEffect } from "react";
import { getZone } from "@/lib/game/engine";

const ZONE_LABELS: Record<string, string> = {
  level1: "LEVEL 1: INITIAL STAGING",
  level2: "LEVEL 2: INTEGRATION TEST",
  subboss: "50% SUB-BOSS EVENT",
  level3: "LEVEL 3: PRODUCTION RUN",
  finalboss: "90% DEPLOYMENT GATE",
};

interface MatchTopBarProps {
  code: string;
}

export default function MatchTopBar({ code }: MatchTopBarProps) {
  const gameState = useGameStore((state) => state.gameState);
  const players = useGameStore((state) => state.players);
  const activePlayerId = useGameStore((state) => state.activePlayerId);

  const bossHp = gameState ? gameState.bossHp : 100;
  const sprintProgress = gameState ? gameState.sprintProgress : 0;

  // ── Global deadline timer ─────────────────────────────────────────────────
  const [timeLeft, setTimeLeft] = useState<number>(() => {
    // Derive from gameState if available
    if (gameState?.globalTimerEndsAt) {
      return Math.max(
        0,
        Math.floor((new Date(gameState.globalTimerEndsAt).getTime() - Date.now()) / 1000)
      );
    }
    return 522; // fallback: 8:42 (cosmetic, pre-match)
  });

  // Recalculate when gameState changes (hydration / reconnect)
  useEffect(() => {
    if (gameState?.globalTimerEndsAt) {
      const remaining = Math.max(
        0,
        Math.floor((new Date(gameState.globalTimerEndsAt).getTime() - Date.now()) / 1000)
      );
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setTimeLeft(remaining);
    }
  }, [gameState?.globalTimerEndsAt]);

  // Tick every second, computing from system clock relative to the end date
  useEffect(() => {
    if (!gameState?.globalTimerEndsAt) return;

    const updateTime = () => {
      const remaining = Math.max(
        0,
        Math.floor((new Date(gameState.globalTimerEndsAt!).getTime() - Date.now()) / 1000)
      );
      setTimeLeft(remaining);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, [gameState?.globalTimerEndsAt]);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const isDeadlineUrgent = timeLeft > 0 && timeLeft <= 120; // last 2 minutes
  const isDeadlineExpired = timeLeft === 0;

  // Active player display name for the HUD
  const activePlayer = players.find((p) => p.id === activePlayerId);
  const activePlayerName = activePlayer?.displayName ?? null;

  return (
    <header className="fixed top-0 left-0 w-full z-50 flex flex-col bg-[#0D0D14] border-b border-zinc-800 ambient-zone-1-gradient">
      {/* Row 1: navigation/context */}
      <div className="flex items-center justify-between px-6 h-12">
        <div className="flex items-center gap-3 text-xs text-zinc-400 font-mono flex-wrap">
          <span className="font-display text-sm text-cyan-primary tracking-tighter uppercase font-bold">
            THE DARK REPOSITORY
          </span>
          <span className="text-zinc-750">|</span>
          <span>ROOM: {code}</span>
          <span className="text-zinc-750">|</span>
          <div className="flex items-center gap-1.5 text-coral-primary">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Threat: Micromanager</span>
          </div>
          <span className="text-zinc-750">|</span>
          <span className="text-cyan-primary font-bold uppercase tracking-wider text-[10px] bg-cyan-primary/10 border border-cyan-primary/20 px-2 py-0.5 rounded-sm">
            {ZONE_LABELS[getZone(sprintProgress)] ?? "LEVEL 1: INITIAL STAGING"}
          </span>
          {activePlayerName && (
            <>
              <span className="text-zinc-750">|</span>
              <span className="text-amber-primary font-bold text-[10px] uppercase tracking-wider">
                ON DECK: {activePlayerName}
              </span>
            </>
          )}
        </div>

        {/* Global deadline timer */}
        <div
          className={`font-mono text-2xl font-bold tracking-widest ${
            isDeadlineExpired
              ? "text-coral-primary animate-pulse"
              : isDeadlineUrgent
              ? "text-amber-primary animate-pulse"
              : "text-zinc-100"
          }`}
        >
          {isDeadlineExpired ? "00:00" : formatTime(timeLeft)}
        </div>
      </div>

      {/* Row 2: Status Bars */}
      <div className="grid grid-cols-[1fr_auto_1fr_auto] items-center px-6 py-2 border-t border-zinc-800 bg-[#0D0D14]/90 gap-4">
        {/* Micromanager HP */}
        <div className="flex items-center gap-3 flex-1">
          <span className="font-display text-[10px] text-coral-primary tracking-wider whitespace-nowrap">
            MICROMANAGER HP
          </span>
          <div className="flex-grow h-2.5 bg-zinc-950 border border-coral-primary/30 relative overflow-hidden">
            <div
              className="h-full bg-coral-primary transition-all duration-1000"
              style={{ width: `${bossHp}%` }}
            >
              <div className="w-full h-full pipeline-gradient"></div>
            </div>
          </div>
          <span className="font-mono text-[10px] text-coral-primary w-8 text-right font-bold">
            {bossHp}%
          </span>
        </div>

        {/* Divider */}
        <div className="h-4 w-px bg-zinc-800"></div>

        {/* Sprint Gauge */}
        <div className="flex items-center gap-3 flex-1">
          <span className="font-display text-[10px] text-cyan-primary tracking-wider whitespace-nowrap">
            SPRINT GAUGE
          </span>
          <div className="flex-grow h-2.5 bg-zinc-950 border border-zinc-850 relative overflow-hidden">
            {/* Zone thresholds */}
            <div
              className="absolute left-[25%] top-0 h-full w-[1px] bg-zinc-800 z-10"
              title="LEVEL 2: INTEGRATION TEST"
            ></div>
            <div
              className="absolute left-1/2 top-0 h-full w-[1.5px] bg-amber-primary z-10"
              title="50% SUB-BOSS EVENT"
            ></div>
            <div
              className="absolute left-[51%] top-0 h-full w-[1px] bg-zinc-800 z-10"
              title="LEVEL 3: PRODUCTION RUN"
            ></div>
            <div
              className="absolute left-[90%] top-0 h-full w-[1.5px] bg-zinc-200 z-10"
              title="RELEASE"
            ></div>
            {/* Fill */}
            <div
              className="h-full bg-cyan-primary transition-all duration-500"
              style={{ width: `${sprintProgress}%` }}
            >
              <div className="w-full h-full pipeline-gradient opacity-40"></div>
            </div>
          </div>
        </div>

        {/* Velocity */}
        <span className="font-mono text-[10px] text-cyan-primary tracking-wide whitespace-nowrap font-bold">
          VELOCITY: {sprintProgress}%
        </span>
      </div>
    </header>
  );
}
