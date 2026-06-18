"use client";

import { useEffect, useState } from "react";
import { Lightbulb } from "lucide-react";

interface HintModalProps {
  hint: string;
  onClose: () => void;
}

export default function HintModal({ hint, onClose }: HintModalProps) {
  const [displayText, setDisplayText] = useState("");

  // Typewriter effect
  useEffect(() => {
    let index = 0;
    
    const interval = setInterval(() => {
      if (index < hint.length) {
        const char = hint.charAt(index);
        setDisplayText((prev) => prev + char);
        index++;
      } else {
        clearInterval(interval);
      }
    }, 20);

    return () => clearInterval(interval);
  }, [hint]);

  // Support ESC key to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[100000] flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-fade-in font-mono">
      <div className="scanline-overlay" />
      
      <div className="w-full max-w-xl bg-[#111115] border border-emerald-500/40 shadow-[0_0_40px_rgba(16,185,129,0.15)] relative p-6 md:p-8">
        {/* Retro style corner highlights */}
        <div className="absolute top-0 left-0 w-4 h-px bg-emerald-400" />
        <div className="absolute top-0 left-0 w-px h-4 bg-emerald-400" />
        <div className="absolute bottom-0 right-0 w-4 h-px bg-emerald-400" />
        <div className="absolute bottom-0 right-0 w-px h-4 bg-emerald-400" />

        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#0D0D14] px-4 font-mono text-[9px] text-emerald-400 tracking-widest font-bold uppercase whitespace-nowrap flex items-center gap-1.5 border border-emerald-500/20">
          <Lightbulb className="w-3 h-3 text-emerald-400 animate-pulse" />
          HINT DECRYPTOR SYSTEM
        </div>

        <div className="space-y-5 pt-2">
          {/* Header status bar */}
          <div className="flex items-center justify-between border-b border-zinc-900 pb-2 text-[9px] text-zinc-500">
            <span>STATUS: INTEL DECRYPTED</span>
            <span>CHANNEL: SECURE_COMMS</span>
          </div>

          {/* Prompt/Typewriter body */}
          <div className="bg-[#0c0c0e] border border-zinc-900 p-4 min-h-[100px] text-xs text-emerald-300 leading-relaxed font-mono relative">
            <span className="text-emerald-500 mr-1.5 font-bold">&gt;</span>
            <span>{displayText}</span>
            {displayText.length < hint.length && (
              <span className="inline-block w-1.5 h-3.5 bg-emerald-400 animate-pulse ml-0.5" />
            )}
          </div>

          {/* Hint Actions */}
          <div className="flex flex-col sm:flex-row justify-end items-center gap-3 pt-2">
            <button
              onClick={onClose}
              className="w-full sm:w-auto px-6 py-2.5 bg-zinc-900 border border-zinc-800 hover:border-emerald-500/40 text-[10px] text-zinc-450 hover:text-emerald-400 uppercase tracking-widest transition-all cursor-pointer text-center font-bold"
            >
              [ ESC ] CLOSE TERMINAL
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
