"use client";

import { useEffect, useRef, useState } from "react";
import AnimatedSprite from "@/components/character/AnimatedSprite";
import { Player } from "@/lib/game/types";
import { Layers } from "lucide-react";

interface TeamPanelProps {
  mainPlayer: Player;
  teammates: Player[];
  onPlayCard: (playerId: string, cardId: string) => void;
}

export default function TeamPanel({ mainPlayer, teammates, onPlayCard }: TeamPanelProps) {
  return (
    <div className="flex flex-col p-4">
      <h4 className="font-display text-[9px] uppercase font-bold text-zinc-500 pb-2 mb-4 tracking-widest text-center border-b border-zinc-900/40">
        TEAM STATUS
      </h4>

      {/* Players List */}
      <div className="space-y-6 flex-grow">
        {/* Main Player (Self) */}
        {mainPlayer && (
          <TeammateRow mate={mainPlayer} isSelf={true} onPlayCard={onPlayCard} />
        )}

        {/* Teammates */}
        {teammates.map((mate) => (
          <TeammateRow key={mate.id} mate={mate} onPlayCard={onPlayCard} />
        ))}
      </div>
    </div>
  );
}

interface TeammateRowProps {
  mate: Player;
  isSelf?: boolean;
  onPlayCard: (playerId: string, cardId: string) => void;
}

function TeammateRow({ mate, isSelf = false, onPlayCard }: TeammateRowProps) {
  const [expanded, setExpanded] = useState(false);
  const [damageAnim, setDamageAnim] = useState(false);
  const [glowAnim, setGlowAnim] = useState(false);
  const prevHpRef = useRef(mate.hp);

  useEffect(() => {
    if (mate.hp < prevHpRef.current) {
      setDamageAnim(true);
      const t = setTimeout(() => setDamageAnim(false), 600);
      return () => clearTimeout(t);
    }
    prevHpRef.current = mate.hp;
  }, [mate.hp]);

  const classColors =
    {
      webdev: "bg-cyan-primary/10 text-cyan-primary border-cyan-primary/20",
      pm: "bg-amber-primary/10 text-amber-primary border-amber-primary/20",
      qa: "bg-purple-500/10 text-purple-400 border-purple-500/20",
    }[mate.classId] || "bg-zinc-850 text-zinc-400 border-zinc-800";

  return (
    <div className={`relative flex gap-4 p-2 transition-colors duration-200 border ${
      isSelf ? "border-cyan-primary/20 bg-cyan-primary/5" : "border-transparent"
    }`}>
      {mate.isCrashed && (
        <div className="absolute inset-0 bg-red-950/80 z-30 flex items-center justify-center font-bold font-mono text-[9px] text-red-500 uppercase tracking-wider">
          CRASHED
        </div>
      )}

      {/* Left side: Portrait (Vertically Centered) */}
      <div className="flex items-center justify-center shrink-0">
        <div
          className={`w-14 h-14 flex items-center justify-center overflow-hidden transition-all duration-300 relative border border-white/10 ${
            damageAnim ? "portrait-react-damage" : ""
          } ${glowAnim ? "portrait-react-glow" : ""}`}
          style={{ backgroundColor: mate.avatarColor || "#5DCAA5" }}
        >
          <AnimatedSprite classId={mate.classId} alt={mate.displayName} transparentBg />
        </div>
      </div>

      {/* Right side: Stacked Content */}
      <div className="flex-grow flex flex-col justify-between min-w-0 space-y-1">
        {/* Row 1: Name + AP Dots */}
        <div className="flex items-center justify-between gap-1">
          <span className="font-display text-xs font-bold text-white uppercase tracking-wide truncate">
            {mate.displayName} {isSelf && <span className="text-[9px] text-cyan-primary/80 lowercase">(you)</span>}
          </span>
          {/* 3 AP Dots */}
          <div className="flex items-center gap-1">
            {[1, 2, 3].map((pip) => (
              <div
                key={pip}
                className={`w-2 h-2 rounded-full border transition-all duration-300 ${
                  mate.ap >= pip
                    ? "bg-cyan-primary border-cyan-primary bloom-cyan"
                    : "bg-transparent border-zinc-700"
                }`}
              ></div>
            ))}
            <span className="font-mono text-[8px] text-zinc-500 ml-1">
              {mate.ap} AP
            </span>
          </div>
        </div>

        {/* Row 2: Role/Class Tag + Cards remaining */}
        <div className="flex items-center justify-between gap-1">
          <span
            className={`text-[8px] border px-1 rounded-none uppercase tracking-wider font-bold font-mono shrink-0 ${classColors}`}
          >
            {mate.classId}
          </span>

          {/* Card indicator & expansion */}
          <div className="relative">
            <button
              onClick={() => setExpanded(!expanded)}
              className="flex items-center gap-1 text-zinc-400 hover:text-cyan-primary transition-colors text-[9px] font-mono cursor-pointer"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>{mate.cards?.length || 0} cards</span>
            </button>

            {/* Hover or click dropdown overlay for cards */}
            {expanded && mate.cards && mate.cards.length > 0 && (
              <div className="absolute right-0 top-5 z-20 w-44 bg-[#0D0D14] border border-zinc-800 p-1.5 space-y-1 shadow-2xl">
                {mate.cards.map((card) => {
                  const canPlay = mate.ap >= card.cost;
                  return (
                    <button
                      key={card.id}
                      disabled={!canPlay || mate.isCrashed}
                      onClick={() => {
                        setGlowAnim(true);
                        setTimeout(() => setGlowAnim(false), 500);
                        onPlayCard(mate.id, card.id);
                      }}
                      className={`w-full text-left p-1 border rounded-none transition-all duration-150 flex flex-col justify-between ${
                        canPlay
                          ? "border-zinc-800 hover:border-cyan-primary bg-black/40 text-zinc-200 cursor-pointer"
                          : "border-zinc-900 opacity-40 cursor-not-allowed text-zinc-500 bg-black/10"
                      }`}
                    >
                      <div className="flex justify-between items-center w-full">
                        <span className="text-[9px] font-bold line-clamp-1">
                          {card.name}
                        </span>
                        <span className="text-[7px] font-mono text-amber-primary">
                          {card.cost} AP
                        </span>
                      </div>
                      <p className="text-[7px] text-zinc-500 line-clamp-2 leading-tight mt-0.5">
                        {card.effect}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Row 3: Progress Bar + Percentage value */}
        <div className="flex items-center justify-between gap-2">
          {/* Progress Bar (HP Bar) */}
          <div className="flex-grow h-1 bg-zinc-950 rounded-none overflow-hidden">
            <div
              className={`h-full ${
                mate.hp <= 30 ? "bg-coral-primary" : "bg-cyan-primary"
              }`}
              style={{ width: `${mate.hp}%` }}
            ></div>
          </div>
          <span
            className={`font-mono text-[8px] font-bold shrink-0 ${
              mate.hp <= 30 ? "text-coral-primary animate-pulse" : "text-cyan-primary"
            }`}
          >
            {mate.hp}%
          </span>
        </div>
      </div>
    </div>
  );
}
