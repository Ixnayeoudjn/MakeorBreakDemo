"use client";

import { Sprite } from "@/components/character/Sprite";
import { Player } from "@/lib/game/types";

interface TeamPanelProps {
  teammates: Player[];
  onPlayCard: (playerId: string, cardId: string) => void;
}

export default function TeamPanel({ teammates, onPlayCard }: TeamPanelProps) {
  return (
    <aside className="w-80 bg-panel-dark flex flex-col p-4 gap-6 border border-zinc-800 rounded-sm overflow-y-auto">
      <h4 className="text-[10px] uppercase font-bold text-zinc-500 border-b border-zinc-800 pb-2">
        Team Status
      </h4>
      
      {/* Teammates List */}
      <div className="space-y-6 flex-grow">
        {teammates.length === 0 ? (
          <p className="text-zinc-600 font-mono text-xs text-center py-4">Solo Sprint Mode Active</p>
        ) : (
          teammates.map((mate) => {
            const classColors = {
              webdev: "bg-cyan-primary/10 text-cyan-primary border-cyan-primary/20",
              pm: "bg-amber-primary/10 text-amber-primary border-amber-primary/20",
              qa: "bg-purple-500/10 text-purple-400 border-purple-500/20",
            }[mate.classId] || "bg-zinc-850 text-zinc-400 border-zinc-800";

            return (
              <div
                key={mate.id}
                className="bg-bg-darkest border border-zinc-800 p-4 flex flex-col gap-3 hover:bg-bg-darkest/45 transition-colors group rounded-sm relative"
              >
                {mate.isCrashed && (
                  <div className="absolute inset-0 bg-red-950/80 border border-red-500 z-10 flex items-center justify-center font-bold font-mono text-xs text-red-500 uppercase tracking-widest">
                    SYSTEM CRASHED
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-zinc-900 border border-zinc-800 flex items-center justify-center overflow-hidden rounded-sm">
                      <Sprite classId={mate.classId} animationState="idle" size="sm" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white uppercase tracking-wide">
                          {mate.displayName}
                        </span>
                        <span className={`text-[8px] border px-1 rounded-sm uppercase tracking-wider font-bold font-mono ${classColors}`}>
                          {mate.classId}
                        </span>
                      </div>
                      <p className="text-[8px] text-zinc-500 uppercase mt-0.5 font-mono">
                        Status: Active
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 font-mono">
                    <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${mate.ap > 0 ? "bg-green-500" : "bg-zinc-600"}`}></span>
                    <span className="font-bold tracking-wider text-[9px] text-zinc-400 uppercase">
                      {mate.ap} / 3 AP
                    </span>
                  </div>
                </div>

                {/* HP bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[8px] uppercase font-bold text-zinc-500">
                    <span>Integrity</span>
                    <span>{mate.hp}%</span>
                  </div>
                  <div className="h-1 bg-zinc-950 border border-zinc-900 rounded-sm overflow-hidden">
                    <div
                      className={`h-full ${mate.hp <= 30 ? "bg-red-500" : "bg-cyan-primary"}`}
                      style={{ width: `${mate.hp}%` }}
                    ></div>
                  </div>
                </div>

                {/* Reaction Cards */}
                <div className="mt-2 space-y-1.5">
                  <span className="text-[8px] uppercase font-bold text-zinc-500 block">
                    Reaction Deck
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {mate.cards && mate.cards.length > 0 ? (
                      mate.cards.map((card) => {
                        const canPlay = mate.ap >= card.cost;
                        return (
                          <button
                            key={card.id}
                            disabled={!canPlay || mate.isCrashed}
                            onClick={() => onPlayCard(mate.id, card.id)}
                            className={`p-1.5 border rounded-sm flex flex-col justify-between text-left transition-all duration-150 ${
                              canPlay
                                ? "border-zinc-850 hover:border-cyan-primary/50 cursor-pointer bg-black/40"
                                : "border-zinc-900 opacity-40 cursor-not-allowed bg-black/10"
                            }`}
                          >
                            <span className="text-[9px] font-bold text-zinc-300 line-clamp-1">
                              {card.name}
                            </span>
                            <span className="text-[7px] font-mono text-amber-primary mt-1">
                              {card.cost} AP
                            </span>
                          </button>
                        );
                      })
                    ) : (
                      <span className="col-span-2 text-[8px] font-mono text-zinc-600 italic">
                        Empty hand
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
}
