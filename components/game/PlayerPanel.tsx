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
    <div className="flex flex-col p-4">
      <div className="space-y-4 flex-grow flex flex-col justify-between">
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
    </div>
  );
}
