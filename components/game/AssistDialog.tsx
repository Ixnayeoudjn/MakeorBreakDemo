import React from "react";

interface AssistDialogProps {
  requesterName: string;
  onAccept: () => void;
  onDecline: () => void;
  isOpen: boolean;
}

export const AssistDialog: React.FC<AssistDialogProps> = ({
  requesterName,
  onAccept,
  onDecline,
  isOpen,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
      <div className="w-full max-w-md bg-terminal border border-zinc-800 rounded-xl p-6 shadow-2xl space-y-4">
        <h3 className="font-bold text-lg text-zinc-100 flex items-center space-x-2">
          <span className="w-2.5 h-2.5 rounded-full bg-cyan-primary animate-ping" />
          <span>Peer Assist Request</span>
        </h3>
        <p className="text-sm text-zinc-400">
          <span className="font-bold text-zinc-200">{requesterName}</span> has requested assist support on their current puzzle. Would you like to solve it for them?
        </p>
        <div className="flex gap-4 pt-2">
          <button
            onClick={onDecline}
            className="flex-1 py-2.5 bg-workspace hover:bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-300 font-semibold transition-colors"
          >
            Decline
          </button>
          <button
            onClick={onAccept}
            className="flex-1 py-2.5 bg-cyan-primary text-workspace font-bold rounded-lg text-sm hover:bg-cyan-light transition-colors"
          >
            Accept (2 AP)
          </button>
        </div>
      </div>
    </div>
  );
};
