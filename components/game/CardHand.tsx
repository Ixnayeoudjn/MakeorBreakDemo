import React from "react";

interface CardItem {
  id: string;
  name: string;
  cost: number;
  effect: string;
}

interface CardHandProps {
  cards: CardItem[];
  onPlayCard: (id: string) => void;
  apRemaining: number;
}

export const CardHand: React.FC<CardHandProps> = ({ cards, onPlayCard, apRemaining }) => {
  return (
    <div className="w-full bg-terminal border border-zinc-800 rounded-xl p-6 shadow-md space-y-4">
      <h3 className="font-bold text-sm text-zinc-300">Your Action Cards</h3>
      <div className="flex gap-4 overflow-x-auto pb-2">
        {cards.map((card) => {
          const canPlay = apRemaining >= card.cost;
          return (
            <div
              key={card.id}
              onClick={() => canPlay && onPlayCard(card.id)}
              className={`min-w-[140px] p-4 bg-workspace border rounded-lg flex flex-col justify-between space-y-3 transition-all ${
                canPlay
                  ? "border-zinc-700 cursor-pointer hover:border-cyan-primary/50"
                  : "border-zinc-800 opacity-50 cursor-not-allowed"
              }`}
            >
              <div>
                <span className="text-[10px] font-mono text-amber-primary px-1.5 py-0.5 bg-amber-primary/10 rounded">
                  {card.cost} AP
                </span>
                <h4 className="font-bold text-sm mt-2 text-zinc-200">{card.name}</h4>
              </div>
              <p className="text-[10px] text-zinc-500">{card.effect}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};
