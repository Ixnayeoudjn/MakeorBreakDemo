import React from "react";

interface ReactionPanelProps {
  onPlayCard: () => void;
  onOfferAssist: () => void;
  apRemaining: number;
}

export const ReactionPanel: React.FC<ReactionPanelProps> = ({
  onPlayCard,
  onOfferAssist,
  apRemaining,
}) => {
  return (
    <div className="w-full bg-terminal border border-zinc-800 rounded-xl p-6 shadow-md space-y-4">
      <h3 className="font-bold text-sm text-zinc-300">Teammate Reactions</h3>
      <div className="grid grid-cols-2 gap-4">
        <button
          onClick={onPlayCard}
          disabled={apRemaining < 1}
          className="py-3 bg-workspace hover:bg-zinc-800 border border-zinc-700 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50"
        >
          Play Card
        </button>
        <button
          onClick={onOfferAssist}
          disabled={apRemaining < 2}
          className="py-3 bg-cyan-primary text-workspace font-bold rounded-lg text-sm hover:bg-cyan-light transition-colors disabled:opacity-50"
        >
          Offer Assist (2 AP)
        </button>
      </div>
    </div>
  );
};
