"use client";

import { useEffect, useState } from "react";

export function useGlitchText(text: string, interval = 3500) {
  const [display, setDisplay] = useState(text);
  const chars = "!@#$%^&*<>?/|{}[]~`░▒▓█■□";

  useEffect(() => {
    const trigger = () => {
      let step = 0;
      const steps = 14;
      const t = setInterval(() => {
        setDisplay(
          text
            .split("")
            .map((c, i) =>
              i < (step / steps) * text.length
                ? c
                : Math.random() < 0.4
                ? chars[Math.floor(Math.random() * chars.length)]
                : c
            )
            .join("")
        );
        step++;
        if (step > steps) {
          clearInterval(t);
          setDisplay(text);
        }
      }, 40);
    };
    trigger();
    const loop = setInterval(trigger, interval + Math.random() * 1500);
    return () => {
      clearInterval(loop);
    };
  }, [text, interval]);

  return display;
}
