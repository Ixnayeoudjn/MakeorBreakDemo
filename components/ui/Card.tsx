import React from "react";

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

export const Card: React.FC<CardProps> = ({ children, className = "" }) => {
  return (
    <div className={`bg-terminal border border-zinc-800 rounded-xl p-6 shadow-xl ${className}`}>
      {children}
    </div>
  );
};
