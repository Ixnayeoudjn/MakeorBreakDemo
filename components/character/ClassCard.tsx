import React from "react";
import { Sprite } from "./Sprite";

interface ClassCardProps {
  id: string;
  name: string;
  core: string;
  element: string;
  description: string;
  playable: boolean;
  selected: boolean;
  onSelect: () => void;
}

export const ClassCard: React.FC<ClassCardProps> = ({
  id,
  name,
  core,
  element,
  description,
  playable,
  selected,
  onSelect,
}) => {
  return (
    <div
      onClick={() => playable && onSelect()}
      className={`p-6 border rounded-xl transition-all duration-300 relative overflow-hidden flex flex-col justify-between h-full ${
        playable
          ? "cursor-pointer hover:border-cyan-primary/50 bg-terminal"
          : "opacity-55 cursor-not-allowed bg-zinc-900 border-zinc-800"
      } ${selected ? "border-cyan-primary ring-2 ring-cyan-primary/20" : "border-zinc-800"}`}
    >
      {!playable && (
        <div className="absolute top-2 right-2 px-2 py-0.5 bg-zinc-800 text-[10px] text-zinc-400 font-bold rounded">
          [V 2] LOCKED
        </div>
      )}
      
      <div className="space-y-4">
        <Sprite classId={id} animationState={selected ? "celebrate" : "idle"} size="sm" />
        <div className="space-y-1">
          <h3 className="font-bold text-lg text-zinc-150">{name}</h3>
          <p className="text-xs text-zinc-500">{core} • {element}</p>
        </div>
        <p className="text-sm text-zinc-400">{description}</p>
      </div>
    </div>
  );
};
