"use client";

import { useEffect, useRef, useState } from "react";
import AnimatedSprite from "@/components/character/AnimatedSprite";
import { CHARACTER_CLASSES, ClassId } from "@/lib/game/characters";
import { Card } from "@/lib/game/cards";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { CROSS_PLAYER_CARD_IDS } from "@/lib/game/constants";
import { Player } from "@/lib/game/types";

interface PlayerPanelProps {
  classId: ClassId;
  displayName: string;
  hp: number;
  ap: number;
  cards: Card[];
  isActive: boolean;
  teammates?: Player[];
  onPlayCard: (cardId: string, targetPlayerId?: string) => void;
}


export default function PlayerPanel({
  classId,
  displayName,
  hp,
  ap,
  cards,
  isActive,
  teammates = [],
  onPlayCard,
}: PlayerPanelProps) {
  const characterDef = CHARACTER_CLASSES[classId] || CHARACTER_CLASSES["webdev"];

  // Portrait reactivity states
  const [damageAnim, setDamageAnim] = useState(false);
  const [glowAnim, setGlowAnim] = useState(false);
  const prevHpRef = useRef(hp);

  useEffect(() => {
    if (hp < prevHpRef.current) {
      setDamageAnim(true);
      const t = setTimeout(() => setDamageAnim(false), 600);
      return () => clearTimeout(t);
    }
    prevHpRef.current = hp;
  }, [hp]);

  // Card carousel state
  const [cardIndex, setCardIndex] = useState(0);

  const clampedCardIndex = Math.min(cardIndex, Math.max(0, cards.length - 1));

  const handlePlayCard = (cardId: string, targetPlayerId?: string) => {
    setGlowAnim(true);
    setTimeout(() => setGlowAnim(false), 500);
    onPlayCard(cardId, targetPlayerId);
  };

  const prevCard = () => {
    setCardIndex((prev) => (prev > 0 ? prev - 1 : Math.max(0, cards.length - 1)));
  };

  const nextCard = () => {
    setCardIndex((prev) => (prev < cards.length - 1 ? prev + 1 : 0));
  };

  const currentCard = cards[clampedCardIndex];

  return (
    <aside className="h-full flex flex-col p-4 bg-[#0D0D14]/40 backdrop-blur-md border-r border-zinc-900/50 transition-all duration-300">
      {/* Character Portrait */}
      <div className="flex flex-col items-center mb-6">
        <div
          className={`w-28 h-28 bg-[#0D0D14]/80 flex items-center justify-center relative overflow-hidden transition-all ${
            damageAnim ? "portrait-react-damage" : ""
          } ${glowAnim ? "portrait-react-glow" : ""}`}
        >
          <AnimatedSprite classId={classId} alt={characterDef.name} />
          {isActive && (
            <div className="absolute inset-0 bg-cyan-primary/5 animate-pulse"></div>
          )}
        </div>

        {/* Thin HP stability bar directly below portrait - percent tracker included */}
        <div className="w-28 mt-2 flex flex-col items-center">
          <div className="w-full h-1 bg-zinc-950/80 rounded-none overflow-hidden">
            <div
              className={`h-full transition-all duration-500 ${
                hp <= 30 ? "bg-coral-primary" : "bg-cyan-primary"
              }`}
              style={{ width: `${hp}%` }}
            ></div>
          </div>
          <span className={`font-mono text-[9px] mt-1 font-bold ${
            hp <= 30 ? "text-coral-primary animate-pulse" : "text-cyan-primary"
          }`}>
            {hp}% HP
          </span>
        </div>

        <h2 className="font-display font-bold text-base text-zinc-100 uppercase tracking-wide mt-3">
          {displayName}
        </h2>
        <p className="font-mono text-[9px] text-zinc-500 uppercase tracking-wider">
          {characterDef.name}
        </p>
      </div>

      <div className="space-y-6 flex-grow flex flex-col justify-between">
        {/* AP Stack: 3 dots only */}
        <div className="space-y-2">
          <div className="flex justify-center gap-3">
            {[1, 2, 3].map((pip) => (
              <div
                key={pip}
                className={`w-3 h-3 rounded-full border transition-all duration-350 ${
                  ap >= pip
                    ? "bg-cyan-primary border-cyan-primary bloom-cyan"
                    : "bg-transparent border-zinc-700"
                }`}
              ></div>
            ))}
          </div>
          <p className="text-center font-mono text-[9px] text-zinc-500 uppercase tracking-wider">
            {ap} / 3 AP STACK
          </p>
        </div>

        {/* Action Cards: show 1 at a time only */}
        <div className="pt-4 flex-grow flex flex-col justify-end">
          <span className="font-display text-[9px] uppercase font-bold block mb-3 text-zinc-500 text-center tracking-widest">
            ACTION DECK
          </span>

          {cards.length === 0 ? (
            <p className="text-[10px] font-mono text-zinc-600 italic text-center py-4">
              Hand empty
            </p>
          ) : (
            <div className="flex flex-col items-center">
              {/* Card display */}
              {currentCard && (
                <div className="w-full min-h-[110px] flex flex-col justify-between p-3 bg-zinc-950/60 transition-all duration-200">
                  <div className="flex justify-between items-start w-full gap-2">
                    <span className="font-display font-bold text-xs text-zinc-150 leading-tight">
                      {currentCard.name}
                    </span>
                    <span className="shrink-0 font-mono text-[8px] px-1.5 py-0.5 bg-zinc-900 border border-zinc-800 text-amber-primary uppercase font-bold">
                      {currentCard.cost} AP
                    </span>
                  </div>
                  <p className="text-[9px] text-zinc-500 leading-normal my-2">
                    {currentCard.effect}
                  </p>

                  {CROSS_PLAYER_CARD_IDS.includes(currentCard.id) ? (
                    teammates && teammates.length > 0 ? (
                      <div className="space-y-1 w-full">
                        {teammates.map((mate) => (
                          <button
                            key={mate.id}
                            disabled={ap < currentCard.cost || mate.isCrashed}
                            onClick={() => handlePlayCard(currentCard.id, mate.id)}
                            className="w-full text-center py-1 font-mono text-[8px] uppercase tracking-wider font-bold border border-zinc-800 bg-zinc-900/60 hover:bg-cyan-primary hover:text-workspace hover:border-cyan-primary disabled:opacity-30 disabled:hover:bg-zinc-900/60 transition-colors"
                          >
                            Target: {mate.displayName}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <button
                        disabled={true}
                        className="w-full text-center py-1.5 font-mono text-[9px] uppercase tracking-wider font-bold border border-zinc-800 bg-zinc-900/60 opacity-30 cursor-not-allowed"
                      >
                        No Target Teammates
                      </button>
                    )
                  ) : (
                    <button
                      disabled={ap < currentCard.cost}
                      onClick={() => handlePlayCard(currentCard.id)}
                      className="w-full text-center py-1.5 font-mono text-[9px] uppercase tracking-wider font-bold border border-zinc-800 bg-zinc-900/60 hover:bg-cyan-primary hover:text-workspace hover:border-cyan-primary disabled:opacity-30 disabled:hover:bg-zinc-900/60 disabled:hover:text-amber-primary disabled:hover:border-zinc-800 transition-colors"
                    >
                      Commit Action
                    </button>
                  )}
                </div>
              )}

              {/* Selector arrows */}
              {cards.length > 1 && (
                <div className="flex items-center justify-between w-full mt-2.5 px-2">
                  <button
                    onClick={prevCard}
                    className="p-1 hover:text-cyan-primary text-zinc-500 transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="font-mono text-[9px] text-zinc-500">
                    {cardIndex + 1} / {cards.length}
                  </span>
                  <button
                    onClick={nextCard}
                    className="p-1 hover:text-cyan-primary text-zinc-500 transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
