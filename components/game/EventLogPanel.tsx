"use client";

import { useState, useRef, useEffect } from "react";
import { Terminal } from "lucide-react";

export default function EventLogPanel() {
  const [isOpen, setIsOpen] = useState(false);
  const [inputText, setInputText] = useState("");
  const logContainerRef = useRef<HTMLDivElement>(null);

  const [logs, setLogs] = useState([
    { id: 1, text: "QA successfully resolved test suite anomalies.", type: "normal", timestamp: "13:14:02" },
    { id: 2, text: "PM executed Sprint Capacity Shield.", type: "normal", timestamp: "13:14:10" },
    { id: 3, text: "Micromanager triggered 'Scope Creep' attack.", type: "warning", timestamp: "13:14:25" },
    { id: 4, text: "Anomaly detected in client render pipeline.", type: "error", timestamp: "13:15:02" },
  ]);

  // Scroll terminal logs to bottom when updated
  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [logs, isOpen]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const now = new Date();
    const timeStr = now.toTimeString().split(" ")[0];

    setLogs((prev) => [
      ...prev,
      {
        id: prev.length + 1,
        text: `[You]: ${inputText}`,
        type: "normal",
        timestamp: timeStr,
      },
    ]);
    setInputText("");
  };

  const lastTwoLogs = logs.slice(-2);

  return (
    <>
      {/* 2-line ambient log strip (always visible, no box border) */}
      <div className="fixed bottom-0 left-0 right-0 h-14 bg-[#0D0D14]/90 backdrop-blur-md px-6 flex items-center justify-between z-40 border-t border-zinc-900/30">
        <div className="flex flex-col justify-center font-mono text-[10px] text-zinc-500 leading-normal select-none">
          {lastTwoLogs.map((log) => (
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
          ))}
        </div>

        {/* Floating Terminal Button */}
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
        <div className="fixed bottom-16 right-4 w-96 h-80 bg-[#0D0D14] border border-zinc-850 shadow-2xl z-50 flex flex-col p-3 animate-none">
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
            {logs.map((log) => (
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
            ))}
          </div>

          {/* Message Form */}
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
