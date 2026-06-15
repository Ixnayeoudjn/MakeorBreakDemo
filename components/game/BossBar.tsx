import React from "react";

interface BossBarProps {
  hp: number; // 0 to 100
  comboCount: number;
}

export const BossBar: React.FC<BossBarProps> = ({ hp, comboCount }) => {
  const bossHp = Math.min(Math.max(hp, 0), 100);

  return (
    <div className="w-full bg-terminal border border-zinc-800 rounded-xl p-6 shadow-md space-y-4">
      <div className="flex justify-between items-center text-xs font-bold text-zinc-400">
        <span className="text-coral-primary tracking-widest uppercase">Micromanager Boss</span>
        <span className="font-mono text-coral-primary">{bossHp}% HP</span>
      </div>
      <div className="w-full bg-workspace rounded-full h-4 overflow-hidden border border-zinc-800 p-0.5">
        <div
          className="bg-coral-primary h-full rounded-full transition-all duration-300"
          style={{ width: `${bossHp}%` }}
        />
      </div>
      {comboCount > 0 && (
        <div className="flex justify-end">
          <span className="text-[10px] uppercase font-bold text-amber-primary px-2 py-0.5 bg-amber-primary/10 rounded animate-bounce">
            Combo Chain x{comboCount}
          </span>
        </div>
      )}
    </div>
  );
};
