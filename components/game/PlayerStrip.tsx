import React from "react";

interface PlayerStripProps {
  name: string;
  classId: string;
  hp: number;
  ap: number;
  isActive: boolean;
}

export const PlayerStrip: React.FC<PlayerStripProps> = ({
  name,
  classId,
  hp,
  ap,
  isActive,
}) => {
  return (
    <div
      className={`p-4 rounded-xl border flex items-center justify-between transition-all ${
        isActive
          ? "border-cyan-primary bg-cyan-primary/5 shadow-md shadow-cyan-primary/5"
          : "border-zinc-800 bg-terminal"
      }`}
    >
      <div className="space-y-1">
        <div className="flex items-center space-x-2">
          {isActive && (
            <span className="w-2 h-2 rounded-full bg-cyan-primary animate-ping" />
          )}
          <span className={`font-bold text-sm ${isActive ? "text-cyan-primary" : "text-zinc-200"}`}>
            {name}
          </span>
        </div>
        <p className="text-[10px] text-zinc-500 uppercase tracking-widest">{classId}</p>
      </div>

      <div className="flex items-center space-x-6 text-right">
        <div>
          <span className="text-xs font-mono text-zinc-400">HP</span>
          <p className="font-bold font-mono text-sm text-coral-primary">{hp}/100</p>
        </div>
        <div>
          <span className="text-xs font-mono text-zinc-400">AP</span>
          <p className="font-bold font-mono text-sm text-amber-primary">{ap}/3</p>
        </div>
      </div>
    </div>
  );
};
