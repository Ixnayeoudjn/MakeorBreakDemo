"use client";

import { AlertTriangle } from "lucide-react";
import { useGameStore } from "@/store/gameStore";
import { useState, useEffect } from "react";

interface MatchTopBarProps {
  code: string;
}

export default function MatchTopBar({ code }: MatchTopBarProps) {
  const gameState = useGameStore((state) => state.gameState);

  const bossHp = gameState ? gameState.bossHp : 100;
  const sprintProgress = gameState ? gameState.sprintProgress : 0;

  // Premium ticking timer in Row 1
  const [timeLeft, setTimeLeft] = useState(522); // Start at 08:42
  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft((t) => (t > 0 ? t - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  return (
    <header className="fixed top-0 left-0 w-full z-50 flex flex-col bg-[#0D0D14] border-b border-zinc-800 ambient-zone-1-gradient">
      {/* Row 1: navigation/context */}
      <div className="flex items-center justify-between px-6 h-12">
        <div className="flex items-center gap-3 text-xs text-zinc-400 font-mono">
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
        </div>

        {/* Large monospace right-aligned timer */}
        <div className="font-mono text-2xl text-zinc-100 font-bold tracking-widest">
          {formatTime(timeLeft)}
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
            {/* Thresholds */}
            <div
              className="absolute left-1/2 top-0 h-full w-[1.5px] bg-amber-primary z-10"
              title="ESCALATION THRESHOLD"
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
