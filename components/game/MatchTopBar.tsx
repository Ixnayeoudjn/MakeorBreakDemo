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
  ticketsSolved?: number;
}

const FACTION_TEXT_COLORS: Record<string, string> = {
  webdev: "text-cyan-primary",
  pm: "text-amber-primary",
  qa: "text-purple-400",
};

const FACTION_HEX_COLORS: Record<string, string> = {
  webdev: "#5BFFB5",
  pm: "#FFB347",
  qa: "#c084fc",
};

export default function MatchTopBar({ code, ticketsSolved = 0 }: MatchTopBarProps) {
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

  const isDeadlineExpired = timeLeft === 0;
  const isDeadlineUrgent = timeLeft > 0 && timeLeft < 30;
  const isDeadlineCritical = timeLeft > 0 && timeLeft < 10;

  // Active player display name for the HUD
  const activePlayer = players.find((p) => p.id === activePlayerId);
  const activePlayerName = activePlayer?.displayName ?? null;
  const activePlayerClassId = activePlayer?.classId ?? "";

  return (
    <header className="fixed top-0 left-0 w-full z-50 flex flex-col bg-[#0D0D14] ambient-zone-1-gradient">
      {/* Row 1: navigation/context */}
      <div className="flex items-center justify-between px-6 h-12">
        <div className="flex items-center gap-4 text-xs font-mono flex-wrap">
          <span className="font-display text-sm text-cyan-primary tracking-tighter uppercase font-bold mr-2">
            THE DARK REPOSITORY
          </span>
          <div className="flex items-center gap-2 text-[11px] text-zinc-500">
            <span>ROOM: {code}</span>
            <span>&middot;</span>
            <span className="text-coral-primary/80">THREAT: MICROMANAGER</span>
            <span>&middot;</span>
            <span>{ZONE_LABELS[getZone(sprintProgress)] ?? "LEVEL 1: INITIAL STAGING"}</span>
          </div>
          {activePlayerName && (
            <div className="flex items-center gap-2 text-[11px]">
              <span className="text-zinc-800">|</span>
              <span className={`${FACTION_TEXT_COLORS[activePlayerClassId.toLowerCase()] ?? "text-cyan-primary"} font-bold uppercase tracking-wider`}>
                ON DECK: {activePlayerName}
              </span>
            </div>
          )}
        </div>

        {/* Global deadline timer */}
        <div
          className={`font-mono text-[26px] font-extrabold tracking-widest ${
            isDeadlineExpired || isDeadlineCritical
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
      <div className="grid grid-cols-[1fr_auto_1fr_auto] items-center px-6 py-2 border-t border-zinc-850 bg-[#0D0D14]/90 gap-4">
        {/* Micromanager HP */}
        <div className="flex items-center gap-3 flex-1">
          <span className="font-display text-[10px] text-coral-primary tracking-wider whitespace-nowrap">
            MICROMANAGER HP
          </span>
          <div className="flex-grow h-4 bg-zinc-950 border border-coral-primary/30 relative overflow-hidden flex items-center justify-center">
            <div
              className="absolute left-0 top-0 h-full bg-coral-primary transition-all duration-1000"
              style={{ width: `${bossHp}%` }}
            >
              <div className="w-full h-full pipeline-gradient opacity-20"></div>
            </div>
            <span className="z-10 font-mono text-[10px] text-white font-extrabold">
              {bossHp}%
            </span>
          </div>
        </div>

        {/* Divider */}
        <div className="h-4 w-px bg-zinc-800"></div>

        {/* Sprint Gauge */}
        <div className="flex items-center gap-3 flex-1">
          <span className="font-display text-[10px] text-cyan-primary tracking-wider whitespace-nowrap">
            SPRINT GAUGE
          </span>
          <div className="flex-grow h-2 bg-zinc-950 border border-zinc-850 relative overflow-hidden">
            {/* Fill */}
            <div
              className="h-full bg-cyan-primary transition-all duration-500"
              style={{ width: `${sprintProgress}%` }}
            >
              <div className="w-full h-full pipeline-gradient opacity-40"></div>
            </div>

            {/* Milestone markers */}
            {/* 50% Sub-boss tick mark */}
            <div
              className="absolute left-1/2 top-0 h-full w-[2px] bg-amber-primary z-10"
              title="50% Sub-boss"
            />
            {/* 100% Final boss tick mark */}
            <div
              className="absolute right-0 top-0 h-full w-[2px] bg-coral-primary z-10"
              title="100% Final boss"
            />
          </div>
        </div>

        {/* Tickets Counter */}
        <span className="font-mono text-[10px] text-cyan-primary tracking-wide whitespace-nowrap font-bold">
          TICKETS: {ticketsSolved} / 7
        </span>
      </div>

      {/* Dynamic bottom border in active player's faction color */}
      <div
        className="h-[2px] w-full transition-all duration-300"
        style={{
          backgroundColor: FACTION_HEX_COLORS[activePlayerClassId.toLowerCase()] ?? "#27272a"
        }}
      />
    </header>
  );
}
