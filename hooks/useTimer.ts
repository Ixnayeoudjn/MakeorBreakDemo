"use client";

import { useState, useEffect, useCallback } from "react";

export function useTimer(initialSeconds: number, onTimeout?: () => void) {
  const [prevInitialSeconds, setPrevInitialSeconds] = useState(initialSeconds);
  const [timeLeft, setTimeLeft] = useState(initialSeconds);
  const [isRunning, setIsRunning] = useState(false);

  if (initialSeconds !== prevInitialSeconds) {
    setPrevInitialSeconds(initialSeconds);
    setTimeLeft(initialSeconds);
  }

  useEffect(() => {
    if (!isRunning || timeLeft <= 0) {
      if (timeLeft === 0 && onTimeout) onTimeout();
      return;
    }

    const interval = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [timeLeft, isRunning, onTimeout]);

  const start = useCallback(() => setIsRunning(true), []);
  const stop = useCallback(() => setIsRunning(false), []);
  const reset = useCallback(() => setTimeLeft(initialSeconds), [initialSeconds]);

  return { timeLeft, isRunning, start, stop, reset };
}
