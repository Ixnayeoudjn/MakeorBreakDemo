import React from "react";

interface LootDropProps {
  dropType: string;
  onClaim: () => void;
  isOpen: boolean;
}

export const LootDrop: React.FC<LootDropProps> = ({ dropType, onClaim, isOpen }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-terminal border border-zinc-800 rounded-xl p-6 shadow-2xl space-y-6 text-center">
        <div className="space-y-2">
          <span className="text-xs uppercase tracking-widest font-bold text-amber-primary px-3 py-1 bg-amber-primary/10 rounded-full border border-amber-primary/20">
            Loot Cache Revealed
          </span>
          <h3 className="font-extrabold text-2xl text-zinc-100">{dropType}</h3>
        </div>
        <p className="text-xs text-zinc-400">
          A server sub-boss loot drop has occurred! Vote to unlock this cache and receive team sprint buffers.
        </p>
        <button
          onClick={onClaim}
          className="w-full py-3 bg-amber-primary text-workspace font-bold rounded-lg hover:bg-amber-light transition-colors"
        >
          Claim Cache Loot
        </button>
      </div>
    </div>
  );
};
