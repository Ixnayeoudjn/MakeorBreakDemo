import React from "react";

export const PMPuzzle: React.FC = () => {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <h4 className="font-bold text-sm text-zinc-300">PM Ticket: Defeat Scope Creep</h4>
        <p className="text-xs text-zinc-500">Identify which features are out of scope and block them.</p>
      </div>
      <div className="space-y-2">
        <div className="p-3 bg-workspace rounded border border-red-500/20 text-xs text-zinc-300 flex justify-between items-center">
          <span>Feature Request: Add AI chatbot to MVP</span>
          <button className="px-2.5 py-1 bg-coral-primary text-workspace font-bold rounded hover:bg-coral-light">Block</button>
        </div>
      </div>
    </div>
  );
};
