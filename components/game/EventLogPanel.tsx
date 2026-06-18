"use client";

import { useState, useRef, useEffect } from "react";
import { Terminal } from "lucide-react";

interface LogEntry {
  id: string;
  eventType: string;
  payload: Record<string, unknown>;
  createdAt: string;
}

interface EventLogPanelProps {
  logs?: LogEntry[];
}

// Maps server eventType → visual type and human-readable text
function formatLog(entry: LogEntry): { text: string; type: "normal" | "warning" | "error" } {
  const p = entry.payload as Record<string, string | number | boolean | null>;
  switch (entry.eventType) {
    case "match_started":
      return {
        text: `Match started — ${p.playerCount ?? "?"} interns deployed.`,
        type: "normal",
      };
    case "puzzle_success":
      return {
        text: `${p.playerName ?? "Player"} committed fix — +${
          typeof p.sprintProgress === "number" ? "velocity updated" : ""
        } Sprint ${p.sprintProgress ?? ""}%`,
        type: "normal",
      };
    case "puzzle_fail":
      return {
        text: `${p.playerName ?? "Player"} commit rejected — persistence failure.`,
        type: "error",
      };
    case "card_played":
      return {
        text: p.targetName
          ? `${p.playerName} played [${p.cardName}] on ${p.targetName}.`
          : `${p.playerName} played [${p.cardName}].`,
        type: "warning",
      };
    case "level_transition":
      const zoneNames: Record<string, string> = {
        level1: "Level 1: Initial Staging",
        level2: "Level 2: Integration Test",
        subboss: "50% Sub-Boss Event",
        level3: "Level 3: Production Run",
        finalboss: "90% Deployment Gate",
      };
      const zoneName = zoneNames[p.nextZone as string] ?? String(p.nextZone);
      return {
        text: `🚀 SPRINT STAGE UNLOCKED: ${zoneName.toUpperCase()}! All active interns dealt +2 cards.`,
        type: "warning",
      };
    default:
      return { text: JSON.stringify(p).slice(0, 80), type: "normal" };
  }
}

export default function EventLogPanel({ logs = [] }: EventLogPanelProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [inputText, setInputText] = useState("");
  const logContainerRef = useRef<HTMLDivElement>(null);

  // Local chat messages appended on top of server logs
  const [chatMessages, setChatMessages] = useState<
    { id: string; text: string; type: "normal"; timestamp: string }[]
  >([]);

  // Format server logs into display entries
  const serverLogEntries = logs.map((entry) => {
    const { text, type } = formatLog(entry);
    const time = new Date(entry.createdAt).toTimeString().split(" ")[0];
    return { id: entry.id, text, type, timestamp: time };
  });

  // Merge server logs + chat, sorted by timestamp (chat always at end)
  const allLogs = [...serverLogEntries, ...chatMessages];
  const lastTwoLogs = allLogs.slice(-2);

  // Scroll terminal to bottom when logs update
  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [logs, chatMessages, isOpen]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const now = new Date();
    setChatMessages((prev) => [
      ...prev,
      {
        id: `chat-${Date.now()}`,
        text: `[You]: ${inputText}`,
        type: "normal",
        timestamp: now.toTimeString().split(" ")[0],
      },
    ]);
    setInputText("");
  };

  return (
    <>
      {/* 2-line ambient log strip (always visible) */}
      <div className="fixed bottom-0 left-0 right-0 h-14 bg-[#0D0D14]/90 backdrop-blur-md px-6 flex items-center justify-between z-40 border-t border-zinc-900/30">
        <div className="flex flex-col justify-center font-mono text-[10px] text-zinc-500 leading-normal select-none">
          {allLogs.length === 0 ? (
            <span className="text-zinc-700 italic">Awaiting workspace events...</span>
          ) : (
            lastTwoLogs.map((log) => (
              <div key={log.id} className="flex gap-2">
                <span className="text-zinc-650">[{log.timestamp}]</span>
                <span
                  className={
                    log.type === "error"
                      ? "text-coral-primary"
                      : log.type === "warning"
                      ? "text-amber-primary"
                      : "text-cyan-primary"
                  }
                >
                  &gt;
                </span>
                <span
                  className={
                    log.type === "error"
                      ? "text-coral-primary font-bold"
                      : log.type === "warning"
                      ? "text-amber-primary"
                      : "text-zinc-400"
                  }
                >
                  {log.text}
                </span>
              </div>
            ))
          )}
        </div>

        {/* Terminal toggle button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`p-2.5 bg-zinc-950 border transition-all cursor-pointer ${
            isOpen
              ? "border-cyan-primary text-cyan-primary bloom-cyan"
              : "border-zinc-800 text-zinc-500 hover:text-cyan-primary hover:border-zinc-700"
          }`}
          aria-label="Toggle Terminal logs & chat"
        >
          <Terminal className="w-4 h-4" />
        </button>
      </div>

      {/* Slide-up Logs + Chat Overlay */}
      {isOpen && (
        <div className="fixed bottom-16 right-4 w-96 h-80 bg-[#0D0D14] border border-zinc-850 shadow-2xl z-50 flex flex-col p-3">
          {/* Header */}
          <div className="flex justify-between items-center pb-2 border-b border-zinc-900 mb-2 select-none">
            <span className="font-display text-[9px] uppercase font-bold tracking-widest text-zinc-400 flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5 text-cyan-primary" />
              WORKSPACE CORE LOGS
            </span>
            <button
              onClick={() => setIsOpen(false)}
              className="text-zinc-550 hover:text-coral-primary transition-colors cursor-pointer text-[10px] font-mono font-bold"
            >
              [CLOSE]
            </button>
          </div>

          {/* Log List */}
          <div
            ref={logContainerRef}
            className="flex-grow overflow-y-auto space-y-2 font-mono text-[10px] bg-zinc-950/80 p-3 mb-2 border border-zinc-900 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-zinc-800"
          >
            {allLogs.length === 0 ? (
              <p className="text-zinc-700 italic text-center mt-4">No events yet.</p>
            ) : (
              allLogs.map((log) => (
                <div key={log.id} className="flex space-x-2 text-zinc-400">
                  <span className="text-zinc-650">[{log.timestamp}]</span>
                  <span
                    className={
                      log.type === "error"
                        ? "text-coral-primary animate-pulse"
                        : log.type === "warning"
                        ? "text-amber-primary"
                        : "text-cyan-primary"
                    }
                  >
                    &gt;
                  </span>
                  <span
                    className={
                      log.type === "error"
                        ? "text-coral-primary font-bold"
                        : log.type === "warning"
                        ? "text-amber-primary font-medium"
                        : "text-zinc-300"
                    }
                  >
                    {log.text}
                  </span>
                </div>
              ))
            )}
          </div>

          {/* Chat Form */}
          <form onSubmit={handleSendMessage} className="flex gap-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Broadcasting to workspace channel..."
              className="flex-grow bg-zinc-950 border border-zinc-800 text-[10px] font-mono px-3 py-2 text-zinc-200 focus:outline-none focus:border-cyan-primary rounded-none"
            />
            <button
              type="submit"
              className="px-4 bg-zinc-900 hover:bg-cyan-primary hover:text-workspace text-[10px] font-mono font-bold uppercase tracking-wider border border-zinc-800 hover:border-cyan-primary transition-colors cursor-pointer rounded-none"
            >
              SEND
            </button>
          </form>
        </div>
      )}
    </>
  );
}
