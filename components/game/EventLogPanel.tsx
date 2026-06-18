import { Settings, MessageSquare, Power } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export default function EventLogPanel() {
  const logRef = useRef<HTMLDivElement>(null);
  const [logs] = useState([
    { id: 1, text: "QA attacked the bug", type: "normal", timestamp: "11:42:01" },
    { id: 2, text: "PM played Shield Card", type: "normal", timestamp: "11:42:05" },
    { id: 3, text: "Anomaly: Render pipeline corrupted.", type: "error", timestamp: "11:42:15" },
    { id: 4, text: "System status: Unstable", type: "warning", timestamp: "11:42:18" },
  ]);

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <footer className="fixed bottom-0 left-0 w-full h-32 bg-bg-darkest border-t border-zinc-800 grid grid-cols-[1fr_auto] gap-4 px-6 py-2.5 z-50">
      <div className="flex flex-col h-full overflow-hidden">
        <span className="text-[9px] uppercase font-bold text-zinc-500 mb-1.5">Live Workspace Logs</span>
        <div ref={logRef} className="flex-grow overflow-y-auto space-y-2 font-mono text-[11px] bg-panel-dark p-3 rounded border border-zinc-850">
          {logs.map((log) => (
            <div key={log.id} className="flex space-x-2 text-zinc-400">
              <span className="text-zinc-600">[{log.timestamp}]</span>
              <span className={log.type === "error" ? "text-coral-primary" : log.type === "warning" ? "text-amber-primary" : "text-cyan-primary"}>&gt;</span>
              <span className={`flex-1 break-all ${log.type === "error" ? "text-coral-primary glitch-text" : log.type === "warning" ? "text-amber-primary" : "text-zinc-300"}`}>
                {log.text}
              </span>
            </div>
          ))}
          <div className="flex space-x-2 text-zinc-400">
            <span className="text-zinc-650">--:--:--</span>
            <span className="text-cyan-primary animate-pulse">&gt;</span>
            <span className="text-cyan-primary animate-pulse flex-1">Waiting for player input...</span>
          </div>
        </div>
      </div>

      {/* Quick Nav / Social / Stats */}
      <div className="flex flex-col justify-between items-end border-l border-zinc-800 pl-4 py-1">
        <div className="flex gap-4 text-zinc-500">
          <button className="hover:text-cyan-primary transition-colors"><Settings className="w-4 h-4" /></button>
          <button className="hover:text-cyan-primary transition-colors"><MessageSquare className="w-4 h-4" /></button>
          <button className="hover:text-coral-primary transition-colors"><Power className="w-4 h-4" /></button>
        </div>
        <div className="font-mono text-[10px] text-zinc-500 flex flex-col items-end">
          <span>Latency: 24ms</span>
          <span>Packet Loss: 0%</span>
          <span className="text-cyan-primary">System Stability: 100%</span>
        </div>
      </div>
    </footer>
  );
}
