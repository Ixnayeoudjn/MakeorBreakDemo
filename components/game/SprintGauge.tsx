import React from "react";
import { ProgressBar } from "../ui/ProgressBar";

interface SprintGaugeProps {
  progress: number;
}

export const SprintGauge: React.FC<SprintGaugeProps> = ({ progress }) => {
  return (
    <div className="w-full bg-terminal border border-zinc-800 rounded-xl p-6 shadow-md">
      <ProgressBar value={progress} color="cyan" label="Sprint Target Progress" />
    </div>
  );
};
