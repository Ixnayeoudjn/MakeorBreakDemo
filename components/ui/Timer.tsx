"use client";

import React, { useEffect, useState } from "react";

interface TimerProps {
  initialSeconds: number;
  onTimeout?: () => void;
  isActive?: boolean;
}

export const Timer: React.FC<TimerProps> = ({
  initialSeconds,
  onTimeout,
  isActive = true,
}) => {
  const [prevInitialSeconds, setPrevInitialSeconds] = useState(initialSeconds);
  const [seconds, setSeconds] = useState(initialSeconds);

  if (initialSeconds !== prevInitialSeconds) {
    setPrevInitialSeconds(initialSeconds);
    setSeconds(initialSeconds);
  }

  useEffect(() => {
    if (!isActive || seconds <= 0) {
      if (seconds === 0 && onTimeout) onTimeout();
      return;
    }

    const timer = setInterval(() => {
      setSeconds((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [seconds, isActive, onTimeout]);

  return (
    <div className="font-mono text-lg font-bold text-amber-primary bg-workspace/55 px-3 py-1.5 rounded-lg border border-zinc-800 flex items-center justify-center space-x-2">
      <svg className="w-5 h-5 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <span>{seconds}s</span>
    </div>
  );
};
