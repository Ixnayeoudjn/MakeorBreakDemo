import React from "react";

interface AvatarProps {
  name: string;
  color?: string; // Hex code or tailwind color name
  size?: "sm" | "md" | "lg";
}

export const Avatar: React.FC<AvatarProps> = ({ name, color = "#5DCAA5", size = "md" }) => {
  const initials = name ? name.substring(0, 2).toUpperCase() : "??";
  
  const sizes = {
    sm: "w-8 h-8 text-xs",
    md: "w-12 h-12 text-sm",
    lg: "w-16 h-16 text-lg",
  };

  return (
    <div
      className={`rounded-full flex items-center justify-center font-bold text-workspace border border-white/10 ${sizes[size]}`}
      style={{ backgroundColor: color }}
    >
      {initials}
    </div>
  );
};
