import React from "react";

interface ProgressBarProps {
  value: number; // 0 to 100
  color?: "cyan" | "amber" | "coral";
  label?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  color = "cyan",
  label,
}) => {
  const progress = Math.min(Math.max(value, 0), 100);

  const colors = {
    cyan: "bg-cyan-primary",
    amber: "bg-amber-primary",
    coral: "bg-coral-primary",
  };

  return (
    <div className="space-y-2 w-full">
      {label && (
        <div className="flex justify-between text-xs font-bold text-zinc-400">
          <span>{label}</span>
          <span className="font-mono">{progress}%</span>
        </div>
      )}
      <div className="w-full bg-workspace rounded-full h-3 overflow-hidden border border-zinc-800">
        <div
          className={`${colors[color]} h-full rounded-full transition-all duration-300`}
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
};
