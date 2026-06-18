"use client";

import { AlertTriangle, Clock, Terminal } from "lucide-react";
import { useGameStore } from "@/store/gameStore";

interface MatchTopBarProps {
  code: string;
}

export default function MatchTopBar({ code }: MatchTopBarProps) {
  const gameState = useGameStore((state) => state.gameState);

  const bossHp = gameState ? gameState.bossHp : 100;
  const sprintProgress = gameState ? gameState.sprintProgress : 0;

  return (
    <header className="fixed top-0 left-0 w-full z-50 flex flex-col bg-bg-darkest border-b border-zinc-800">
      {/* Brand & Zone */}
      <div className="flex items-center justify-between px-6 h-12">
        <div className="flex items-center gap-4">
          <span className="text-lg font-bold text-cyan-primary tracking-tighter uppercase">
            The Dark Repository
          </span>
          <div className="h-4 w-px bg-zinc-800"></div>
          <span className="text-xs text-zinc-500 font-mono">ROOM: {code} • THE BROKEN BUILD FLOOR</span>
        </div>
        
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-2">
            <AlertTriangle className="text-coral-primary w-4 h-4" />
            <span className="font-mono text-xs text-coral-primary">Threat: Micromanager</span>
          </div>
          <div className="font-mono text-xl text-zinc-200 font-bold tracking-widest border border-zinc-800 px-2 py-1 bg-panel-dark rounded-sm">
            08:42
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <Clock className="text-zinc-500 w-4 h-4" />
          <Terminal className="text-zinc-500 w-4 h-4" />
        </div>
      </div>
      
      {/* Progress & Boss Bars */}
      <div className="grid grid-cols-1 md:grid-cols-[1fr_2fr] w-full gap-[2px] bg-zinc-800">
        {/* Boss HP */}
        <div className="bg-panel-dark p-2 flex flex-col justify-center relative overflow-hidden h-14">
          <div className="flex justify-between items-end mb-1 px-1">
            <span className="text-[9px] text-coral-primary uppercase font-bold tracking-widest">Micromanager HP</span>
            <span className="font-mono text-[10px] text-coral-primary">{bossHp}%</span>
          </div>
          <div className="w-full h-4 bg-bg-darkest border border-coral-primary/30 relative rounded-sm overflow-hidden">
            <div className="h-full bg-coral-primary bloom-coral transition-all duration-1000" style={{ width: `${bossHp}%` }}>
              <div className="w-full h-full pipeline-gradient"></div>
            </div>
          </div>
        </div>
        
        {/* Sprint Gauge */}
        <div className="bg-panel-dark p-2 flex flex-col justify-center h-14">
          <div className="flex justify-between items-end mb-1 px-1">
            <span className="text-[9px] text-cyan-primary uppercase font-bold tracking-widest">Global Sprint Gauge</span>
            <span className="font-mono text-[10px] text-cyan-primary">VELOCITY: {sprintProgress}%</span>
          </div>
          <div className="w-full h-4 bg-bg-darkest border border-zinc-800 relative rounded-sm overflow-hidden">
            {/* Thresholds */}
            <div className="absolute left-1/2 top-0 h-full w-[2px] bg-amber-primary bloom-cyan z-10" title="ESCALATION THRESHOLD"></div>
            <div className="absolute left-[90%] top-0 h-full w-[2px] bg-zinc-200 z-10" title="RELEASE"></div>
            {/* Labels */}
            <div className="absolute left-1/2 -top-3 -translate-x-1/2 text-[7px] text-amber-primary font-bold">ESCALATION</div>
            <div className="absolute left-[90%] -top-3 -translate-x-1/2 text-[7px] text-zinc-200 font-bold">RELEASE</div>
            {/* Fill */}
            <div className="h-full bg-cyan-primary/40 border-r border-cyan-primary transition-all duration-500" style={{ width: `${sprintProgress}%` }}></div>
          </div>
        </div>
      </div>
    </header>
  );
}
