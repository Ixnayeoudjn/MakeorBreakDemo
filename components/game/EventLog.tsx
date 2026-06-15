import React from "react";

interface EventItem {
  id: string;
  message: string;
  timestamp: string;
}

interface EventLogProps {
  events: EventItem[];
}

export const EventLog: React.FC<EventLogProps> = ({ events }) => {
  return (
    <div className="w-full bg-terminal border border-zinc-800 rounded-xl p-6 shadow-md space-y-4">
      <h3 className="font-bold text-sm text-zinc-300">Live Workspace Logs</h3>
      <div className="h-48 overflow-y-auto space-y-2 font-mono text-[11px] bg-workspace p-4 rounded border border-zinc-850">
        {events.map((evt) => (
          <div key={evt.id} className="flex space-x-2 text-zinc-400">
            <span className="text-zinc-600">[{evt.timestamp}]</span>
            <span className="text-cyan-primary">&gt;</span>
            <span className="flex-1 break-all">{evt.message}</span>
          </div>
        ))}
        {events.length === 0 && (
          <div className="text-zinc-600 text-center py-12">Listening for team activity...</div>
        )}
      </div>
    </div>
  );
};
