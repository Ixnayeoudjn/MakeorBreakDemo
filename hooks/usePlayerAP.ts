"use client";

import { useState, useCallback } from "react";

export function usePlayerAP(initialAP = 3) {
  const [ap, setAp] = useState(initialAP);

  const spendAP = useCallback((amount: number) => {
    setAp((prev) => {
      if (prev < amount) return prev;
      return prev - amount;
    });
  }, []);

  const replenishAP = useCallback((amount = 1) => {
    setAp((prev) => Math.min(prev + amount, 3));
  }, []);

  return { ap, spendAP, replenishAP };
}
