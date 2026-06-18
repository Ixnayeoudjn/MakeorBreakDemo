import AnimatedSprite from "@/components/character/AnimatedSprite";
import { CHARACTER_CLASSES, ClassId } from "@/lib/game/characters";
import { Card } from "@/lib/game/cards";

interface PlayerPanelProps {
  classId: ClassId;
  displayName: string;
  hp: number;
  ap: number;
  cards: Card[];
  isActive: boolean;
  onPlayCard: (cardId: string) => void;
}

export default function PlayerPanel({
  classId,
  displayName,
  hp,
  ap,
  cards,
  isActive,
  onPlayCard,
}: PlayerPanelProps) {
  const characterDef = CHARACTER_CLASSES[classId] || CHARACTER_CLASSES["webdev"];

  const glowClass = {
    webdev: "bloom-cyan bg-cyan-primary",
    pm: "bloom-amber bg-amber-primary",
    qa: "bloom-purple bg-purple-400",
  }[classId] || "bloom-cyan bg-cyan-primary";

  return (
    <aside className={`w-64 bg-panel-dark flex flex-col p-4 border border-zinc-800 rounded-sm transition-all duration-300 ${
      isActive ? "ring-1 ring-cyan-primary/30" : ""
    }`}>
      <div className="flex flex-col items-center mb-6">
        <div className="w-24 h-24 bg-bg-darkest border border-zinc-800 mb-4 flex items-center justify-center group overflow-hidden relative rounded-sm">
          <AnimatedSprite classId={classId} alt={characterDef.name} />
          {isActive && <div className="absolute inset-0 bg-cyan-primary/5 animate-pulse"></div>}
        </div>
        <h2 className="font-bold text-lg text-zinc-100 uppercase tracking-wide">{displayName}</h2>
        <p className="font-mono text-[10px] text-zinc-500 uppercase">Role: {characterDef.name}</p>
      </div>

      <div className="space-y-6 flex-grow">
        {/* Stats */}
        <div className="space-y-2">
          <div className="flex justify-between text-[10px] uppercase font-bold">
            <span className="text-zinc-400">HP Stability</span>
            <span className={hp <= 30 ? "text-coral-primary animate-pulse" : "text-cyan-primary"}>
              {hp}%
            </span>
          </div>
          <div className="h-2 bg-bg-darkest border border-zinc-800 rounded-sm overflow-hidden">
            <div
              className={`h-full transition-all duration-500 ${
                hp <= 30 ? "bg-coral-primary" : "bg-cyan-primary"
              }`}
              style={{ width: `${hp}%` }}
            ></div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-[10px] uppercase font-bold">
            <span className="text-zinc-400">AP Stack</span>
            <span className="text-cyan-primary">{ap} / 3</span>
          </div>
          <div className="flex gap-2">
            {[1, 2, 3].map((pip) => (
              <div
                key={pip}
                className={`flex-1 h-3 border border-zinc-800 rounded-sm transition-all duration-300 ${
                  ap >= pip ? glowClass : "bg-bg-darkest"
                }`}
              ></div>
            ))}
          </div>
        </div>

        {/* Reaction Deck / Cards in Hand */}
        <div className="pt-4 border-t border-zinc-800">
          <span className="text-[9px] uppercase font-bold block mb-2 text-zinc-500">Your Action Cards</span>
          <div className="space-y-2">
            {cards.length === 0 ? (
              <p className="text-[10px] font-mono text-zinc-600 italic">No cards in hand (draws on zone change)</p>
            ) : (
              cards.map((card) => {
                const canPlay = ap >= card.cost;
                return (
                  <button
                    key={card.id}
                    disabled={!canPlay}
                    onClick={() => onPlayCard(card.id)}
                    className={`w-full text-left p-2 border rounded-sm flex flex-col justify-between transition-all duration-200 ${
                      canPlay
                        ? "border-zinc-850 hover:border-cyan-primary/50 cursor-pointer bg-bg-darkest/60"
                        : "border-zinc-900 opacity-40 cursor-not-allowed bg-black/10"
                    }`}
                  >
                    <div className="flex justify-between items-center w-full mb-1">
                      <span className="font-bold text-[11px] text-zinc-200">{card.name}</span>
                      <span className="font-mono text-[9px] px-1 bg-zinc-800 text-amber-primary rounded-sm">
                        {card.cost} AP
                      </span>
                    </div>
                    <p className="text-[9px] text-zinc-500 line-clamp-2 leading-snug">{card.effect}</p>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>
    </aside>
  );
}
