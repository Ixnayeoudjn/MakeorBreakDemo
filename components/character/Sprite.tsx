import React from "react";

interface SpriteProps {
  classId: string;
  animationState: "idle" | "solving" | "hit" | "crashed" | "revived" | "celebrate";
  size?: "sm" | "md" | "lg";
}

export const Sprite: React.FC<SpriteProps> = ({
  classId,
  animationState,
  size = "md",
}) => {
  const sizeClasses = {
    sm: "w-[48px] h-[48px]",
    md: "w-[96px] h-[96px]",
    lg: "w-[128px] h-[128px]",
  };

  const imageUrl = `/sprites/${classId}/${animationState}.png`;

  return (
    <div className="flex items-center justify-center">
      {/* Glitchy/pixelated animation inline style helper */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes play-sprite {
          from { background-position: 0px; }
          to { background-position: -384px; }
        }
      `}} />
      <div
        className={`${sizeClasses[size]} rendering-pixelated bg-no-repeat`}
        style={{
          backgroundImage: `url(${imageUrl})`,
          imageRendering: "pixelated",
          animation: "play-sprite 1s steps(4) infinite",
        }}
      />
    </div>
  );
};
