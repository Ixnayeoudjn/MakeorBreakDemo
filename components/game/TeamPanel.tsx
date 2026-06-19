"use client";

import { useEffect, useRef, useState } from "react";
import AnimatedSprite from "@/components/character/AnimatedSprite";
import { Player } from "@/lib/game/types";
import { Layers, Zap, Mountain, Snowflake, Shield, Magnet, Smartphone, Crown } from "lucide-react";

function getClassIcon(classId: string) {
  const size = 10;
  switch (classId.toLowerCase()) {
    case "webdev":
      return <Zap size={size} className="text-cyan-primary" />;
    case "pm":
      return <Mountain size={size} className="text-amber-primary" />;
    case "qa":
      return <Snowflake size={size} className="text-purple-400" />;
    case "operations":
      return <Shield size={size} className="text-emerald-400" />;
    case "bizdev":
      return <Magnet size={size} className="text-zinc-400" />;
    case "mobdev":
    case "mobile":
      return <Smartphone size={size} className="text-sky-400" />;
    case "po":
    case "productowner":
      return <Crown size={size} className="text-yellow-400" />;
    default:
      return null;
  }
}

interface TeamPanelProps {
  mainPlayer: Player;
  teammates: Player[];
  activePlayerId?: string | null;
  onPlayCard: (playerId: string, cardId: string) => void;
}

export default function TeamPanel({ mainPlayer, teammates, activePlayerId, onPlayCard }: TeamPanelProps) {
  return (
    <div className="flex flex-col p-4">
      <h4 className="font-display text-[9px] uppercase font-bold text-zinc-500 pb-2 mb-4 tracking-widest text-center border-b border-zinc-900/40">
        TEAM STATUS
      </h4>

      {/* Players List */}
      <div className="space-y-6 flex-grow">
        {/* Main Player (Self) */}
        {mainPlayer && (
          <TeammateRow
            mate={mainPlayer}
            activePlayerId={activePlayerId}
            onPlayCard={onPlayCard}
          />
        )}

        {/* Teammates */}
        {teammates.map((mate) => (
          <TeammateRow
            key={mate.id}
            mate={mate}
            activePlayerId={activePlayerId}
            onPlayCard={onPlayCard}
          />
        ))}
      </div>
    </div>
  );
}

interface TeammateRowProps {
  mate: Player;
  activePlayerId?: string | null;
  onPlayCard: (playerId: string, cardId: string) => void;
}

const factionConfig: Record<string, {
  color: string;
  glowClass: string;
  badgeBg: string;
  badgeText: string;
  label: string;
}> = {
  webdev: {
    color: "#5DCAA5",
    glowClass: "shadow-[0_0_8px_rgba(93,202,165,0.4)]",
    badgeBg: "bg-[#5DCAA5]/10 border-[#5DCAA5]/20",
    badgeText: "text-[#5DCAA5]",
    label: "webdev",
  },
  pm: {
    color: "#EF9F27",
    glowClass: "shadow-[0_0_8px_rgba(239,159,39,0.4)]",
    badgeBg: "bg-[#EF9F27]/10 border-[#EF9F27]/20",
    badgeText: "text-[#EF9F27]",
    label: "pm",
  },
  qa: {
    color: "#D85A30",
    glowClass: "shadow-[0_0_8px_rgba(216,90,48,0.4)]",
    badgeBg: "bg-[#D85A30]/10 border-[#D85A30]/20",
    badgeText: "text-[#D85A30]",
    label: "qa",
  },
  operations: {
    color: "#34D399",
    glowClass: "shadow-[0_0_8px_rgba(52,211,153,0.4)]",
    badgeBg: "bg-[#34D399]/10 border-[#34D399]/20",
    badgeText: "text-[#34D399]",
    label: "ops",
  },
  bizdev: {
    color: "#A1A1AA",
    glowClass: "shadow-[0_0_8px_rgba(161,161,170,0.4)]",
    badgeBg: "bg-[#A1A1AA]/10 border-[#A1A1AA]/20",
    badgeText: "text-[#A1A1AA]",
    label: "bizdev",
  },
  mobdev: {
    color: "#38BDF8",
    glowClass: "shadow-[0_0_8px_rgba(56,189,248,0.4)]",
    badgeBg: "bg-[#38BDF8]/10 border-[#38BDF8]/20",
    badgeText: "text-[#38BDF8]",
    label: "mobdev",
  },
  mobile: {
    color: "#38BDF8",
    glowClass: "shadow-[0_0_8px_rgba(56,189,248,0.4)]",
    badgeBg: "bg-[#38BDF8]/10 border-[#38BDF8]/20",
    badgeText: "text-[#38BDF8]",
    label: "mobdev",
  },
  po: {
    color: "#FACC15",
    glowClass: "shadow-[0_0_8px_rgba(250,204,21,0.4)]",
    badgeBg: "bg-[#FACC15]/10 border-[#FACC15]/20",
    badgeText: "text-[#FACC15]",
    label: "po",
  },
  productowner: {
    color: "#FACC15",
    glowClass: "shadow-[0_0_8px_rgba(250,204,21,0.4)]",
    badgeBg: "bg-[#FACC15]/10 border-[#FACC15]/20",
    badgeText: "text-[#FACC15]",
    label: "po",
  },
};

function TeammateRow({ mate, activePlayerId, onPlayCard }: TeammateRowProps) {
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

  const config = factionConfig[mate.classId.toLowerCase()] || factionConfig.webdev;
  const isCrashed = mate.isCrashed;
  const isActiveTurn = activePlayerId === mate.id;

  const accentColor = isCrashed
    ? "#D85A30"
    : isActiveTurn
    ? "#5DCAA5"
    : "#EF9F27";

  let containerStyles = "relative flex gap-3 p-2 bg-[#121214] border border-[#242429] border-l-2 transition-all duration-200";

  if (isCrashed) {
    containerStyles += " grayscale contrast-75 opacity-60";
  }

  return (
    <div
      className={containerStyles}
      style={{
        borderLeftColor: accentColor,
        ...(isActiveTurn && !isCrashed ? { boxShadow: `0 0 8px ${accentColor}33` } : {})
      }}
    >
      {/* Crashed Static/Noise Overlay */}
      {isCrashed && (
        <div className="absolute inset-0 bg-[#0D0D14]/80 z-35 flex items-center justify-center font-bold font-mono text-[10px] text-[#D85A30] uppercase tracking-wider">
          CRASHED
        </div>
      )}

      {/* Left side: Portrait (Vertically Centered) */}
      <div className="flex items-center justify-center shrink-0">
        <div
          className={`w-14 h-14 flex items-center justify-center overflow-hidden transition-all duration-300 relative border border-white/5 bg-[#18181c] ${
            damageAnim ? "portrait-react-damage" : ""
          } ${glowAnim ? "portrait-react-glow" : ""}`}
        >
          <AnimatedSprite classId={mate.classId} alt={mate.displayName} transparentBg />
          {isCrashed && (
            <div className="absolute inset-0 bg-zinc-950/45 opacity-40 z-10 pointer-events-none" />
          )}
        </div>
      </div>

      {/* Right side: Stacked Content */}
      <div className="flex-grow flex flex-col justify-between min-w-0 space-y-0.5">
        {/* Row 1: Name + AP Dots */}
        <div className="flex items-center justify-between gap-1">
          <span className={`font-mono font-bold text-xs truncate ${
            isCrashed ? "text-zinc-650" : isActiveTurn ? "text-white" : "text-zinc-300"
          }`}>
            {mate.displayName}
          </span>
          
          {/* AP Dots */}
          <div className="flex items-center gap-1">
            {[1, 2, 3].map((pip) => (
              <div
                key={pip}
                className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
                  isCrashed
                    ? "bg-zinc-800"
                    : mate.ap >= pip
                    ? "bg-[#5DCAA5] shadow-[0_0_4px_#5DCAA5]"
                    : "bg-zinc-800"
                }`}
              ></div>
            ))}
            <span className="font-mono text-[9px] text-zinc-500 ml-1">
              {mate.ap} AP
            </span>
          </div>
        </div>

        {/* Row 2: Role/Class Tag + Cards remaining */}
        <div className="flex items-center justify-between gap-1">
          <div className="flex items-center gap-1.5 shrink-0">
            {isCrashed ? (
              <span className="text-[10px] font-bold font-mono text-[#D85A30] uppercase">
                ERR
              </span>
            ) : (
              <span
                className={`text-[10px] font-bold font-mono uppercase flex items-center gap-1 ${config.badgeText}`}
              >
                {getClassIcon(mate.classId)}
                <span>{config.label}</span>
              </span>
            )}
          </div>

          {/* Card indicator & expansion */}
          <div className="relative">
            <button
              onClick={() => setExpanded(!expanded)}
              className="flex items-center gap-1 text-zinc-500 hover:text-cyan-primary transition-colors text-[9px] font-mono cursor-pointer"
            >
              <Layers className="w-3.5 h-3.5 text-zinc-600" />
              <span>{mate.cards?.length || 0}</span>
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
        <div className="flex items-center justify-between gap-2 pt-0.5">
          {/* Progress Bar (HP Bar) */}
          <div className="flex-grow h-1 bg-[#242429] rounded-none overflow-hidden relative">
            <div
              className={`h-full transition-all duration-500 relative ${
                isCrashed
                  ? "bg-[#D85A30]"
                  : "bg-[#1D9E75]"
              }`}
              style={{ width: `${isCrashed ? 0 : mate.hp}%` }}
            >
              {/* Subtle brighter tip at leading edge */}
              {!isCrashed && mate.hp > 0 && (
                <div className="absolute right-0 top-0 bottom-0 w-0.5 bg-[#5DCAA5]" />
              )}
            </div>
          </div>
          <span
            className={`font-mono text-[9px] font-bold shrink-0 ${
              isCrashed
                ? "text-[#D85A30]"
                : "text-[#5DCAA5]"
            }`}
          >
            {isCrashed ? "0%" : `${mate.hp}%`}
          </span>
        </div>
      </div>
    </div>
  );
}
