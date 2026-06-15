import React from "react";

interface LiveStreamProps {
  activePlayerName: string;
  ticketTitle: string;
}

export const LiveStream: React.FC<LiveStreamProps> = ({ activePlayerName, ticketTitle }) => {
  return (
    <div className="w-full bg-terminal border border-zinc-800 rounded-xl p-6 shadow-md space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-sm text-zinc-300">Live Broadcast</h3>
        <span className="text-[10px] uppercase font-bold text-coral-primary px-2 py-0.5 bg-coral-primary/10 rounded animate-pulse">
          Live feed
        </span>
      </div>
      <div className="aspect-video bg-workspace rounded-lg border border-zinc-800 flex flex-col items-center justify-center space-y-2 relative overflow-hidden">
        <div className="absolute top-2 left-2 flex items-center space-x-1.5 bg-black/50 px-2 py-0.5 rounded text-[10px] text-zinc-400">
          <span className="w-1.5 h-1.5 rounded-full bg-coral-primary" />
          <span>Watching {activePlayerName}...</span>
        </div>
        <p className="font-mono text-sm text-zinc-400">Solving: {ticketTitle}</p>
      </div>
    </div>
  );
};
