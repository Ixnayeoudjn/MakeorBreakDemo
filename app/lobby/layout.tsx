"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { motion } from "motion/react";
import { LobbyProvider, useLobby } from "./LobbyContext";

function LobbyLayoutContent({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const logsContainerRef = useRef<HTMLDivElement | null>(null);

  const {
    displayName,
    logs,
    addLog,
    showScanlines,
    setShowScanlines,
    animateScanlines,
    setAnimateScanlines,
  } = useLobby();

  const [showSettingsPanel, setShowSettingsPanel] = useState(false);

  // Auto-scroll logs inside container only
  useEffect(() => {
    if (logsContainerRef.current) {
      logsContainerRef.current.scrollTop = logsContainerRef.current.scrollHeight;
    }
  }, [logs]);

  // Log pathname (tab) changes
  useEffect(() => {
    let tabName = "Game Lobby";
    if (pathname === "/lobby/registry") tabName = "Character Registry";
    if (pathname === "/lobby/cards") tabName = "Card Registry";
    if (pathname === "/lobby/rules") tabName = "Field Manual";

    addLog(`Router: Switched view to ${tabName}`);
  }, [pathname]);

  // Determine active tab based on pathname
  const activeTab =
    pathname === "/lobby/registry"
      ? "registry"
      : pathname === "/lobby/cards"
      ? "cards"
      : pathname === "/lobby/rules"
      ? "rules"
      : "lobby";

  return (
    <div className="bg-[#0C0D1B] text-[#E3E0F5] min-h-screen font-sans selection:bg-[#5BFFB5]/30 selection:text-[#5BFFB5] relative">
      {/* CRT Scanline overlay (controlled by state) */}
      {showScanlines && (
        <div
          className={`fixed inset-0 pointer-events-none z-50 opacity-35 bg-repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.12) 2px, rgba(0,0,0,0.12) 4px) ${
            animateScanlines ? "animate-pulse" : ""
          }`}
        />
      )}
      <div className="fixed inset-0 pointer-events-none bg-radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(0,0,0,0.75) 100%) z-50" />

      {/* TOP HEADER */}
      <header className="flex justify-between items-center w-full px-6 py-4 border-b border-zinc-800 bg-[#0c0d1b] sticky top-0 z-40 shadow-[0_0_15px_rgba(91,255,181,0.08)]">
        <div className="flex items-center gap-8 flex-wrap">
          <span
            className="font-mono text-base font-bold tracking-wider uppercase text-white hover:text-[#5BFFB5] transition-colors cursor-pointer"
            onClick={() => router.push("/")}
          >
            Make or Break: The Intern Trials
          </span>
          <div className="hidden md:flex gap-6 font-mono text-[10px] items-center">
            <span className="text-zinc-700">|</span>
            <div className="flex gap-4 items-center opacity-70">
              <span className="text-zinc-400 tracking-widest uppercase cursor-not-allowed">
                Academy Shop <span className="text-[8px] bg-red-950 text-red-400 px-1 border border-red-800 rounded font-bold ml-1">V2</span>
              </span>
              <span className="text-zinc-400 tracking-widest uppercase cursor-not-allowed">
                Knowledge Center <span className="text-[8px] bg-red-950 text-red-400 px-1 border border-red-800 rounded font-bold ml-1">V2</span>
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4 font-mono text-xs">
          <div className="bg-[#121220] px-3 py-1.5 border border-zinc-800 hidden sm:block">
            System Status: <span className="text-[#5BFFB5] font-bold shadow-[0_0_8px_rgba(91,255,181,0.4)]">Online</span>
          </div>
          <div className="bg-[#121220] px-3 py-1.5 border border-zinc-800 text-zinc-400">
            Player: <span className="text-white font-bold">{displayName || "UNKNOWN"}</span>
          </div>
        </div>
      </header>

      {/* DASHBOARD BODY */}
      <div className="flex min-h-[calc(100vh-57px)]">
        {/* SIDEBAR NAVIGATION */}
        <aside className="w-64 border-r border-zinc-800 bg-[#0f0f1a] p-5 flex flex-col gap-6 font-mono text-xs">
          {/* Operator Identification Module */}
          <div className="flex items-center gap-3 p-3 bg-[#121220] border border-zinc-800">
            <div className="w-8 h-8 bg-[#5BFFB5]/10 border border-[#5BFFB5]/30 flex items-center justify-center font-bold text-[#5BFFB5]">
              &gt;_
            </div>
            <div>
              <div className="font-bold text-white uppercase tracking-wider text-[11px]">
                {displayName || "Intern User"}
              </div>
              <div className="text-[9px] text-zinc-500">MAKE_INTERN</div>
            </div>
          </div>

          {/* Quick links & utilities */}
          <nav className="flex flex-col gap-1">
            <Link
              href="/lobby"
              className={`flex items-center gap-2 p-3 font-semibold uppercase tracking-wider transition-all border-l-2 text-left ${
                activeTab === "lobby"
                  ? "bg-[#5BFFB5]/10 text-[#5BFFB5] border-[#5BFFB5] font-bold"
                  : "text-zinc-400 border-transparent hover:bg-zinc-900 hover:text-white"
              }`}
            >
              <span>❖</span>
              <span>Game Lobby</span>
            </Link>

            <Link
              href="/lobby/registry"
              className={`flex items-center gap-2 p-3 font-semibold uppercase tracking-wider transition-all border-l-2 text-left ${
                activeTab === "registry"
                  ? "bg-[#5BFFB5]/10 text-[#5BFFB5] border-[#5BFFB5] font-bold"
                  : "text-zinc-400 border-transparent hover:bg-zinc-900 hover:text-white"
              }`}
            >
              <span>☵</span>
              <span>Character Registry</span>
            </Link>

            <Link
              href="/lobby/cards"
              className={`flex items-center gap-2 p-3 font-semibold uppercase tracking-wider transition-all border-l-2 text-left ${
                activeTab === "cards"
                  ? "bg-[#5BFFB5]/10 text-[#5BFFB5] border-[#5BFFB5] font-bold"
                  : "text-zinc-400 border-transparent hover:bg-zinc-900 hover:text-white"
              }`}
            >
              <span>⧉</span>
              <span>Card Registry</span>
            </Link>

            <Link
              href="/lobby/rules"
              className={`flex items-center gap-2 p-3 font-semibold uppercase tracking-wider transition-all border-l-2 text-left ${
                activeTab === "rules"
                  ? "bg-[#5BFFB5]/10 text-[#5BFFB5] border-[#5BFFB5] font-bold"
                  : "text-zinc-400 border-transparent hover:bg-zinc-900 hover:text-white"
              }`}
            >
              <span>☰</span>
              <span>How to Play</span>
            </Link>

            <button
              onClick={() => {
                setShowSettingsPanel((prev) => !prev);
                addLog(`System: Settings panel ${!showSettingsPanel ? "OPENED" : "CLOSED"}`);
              }}
              className={`flex items-center justify-between p-3 font-semibold uppercase tracking-wider transition-all border-l-2 text-left ${
                showSettingsPanel
                  ? "bg-[#FFB347]/10 text-[#FFB347] border-[#FFB347]"
                  : "text-zinc-400 border-transparent hover:bg-zinc-900 hover:text-white"
              }`}
            >
              <span className="flex items-center gap-2">
                <span>⚙</span>
                <span>Settings</span>
              </span>
              <span className="text-[9px] text-[#FFB347]">{showSettingsPanel ? "Open" : "Edit"}</span>
            </button>
          </nav>

          {/* Settings Panel Widget inside Sidebar (if toggled) */}
          {showSettingsPanel && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="bg-[#121220] border border-[#FFB347]/30 p-4 flex flex-col gap-3 font-mono text-[10px]"
            >
              <div className="text-zinc-400 font-bold border-b border-zinc-800 pb-1 uppercase">HUD Settings</div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">CRT Scanlines</span>
                <input
                  type="checkbox"
                  checked={showScanlines}
                  onChange={(e) => {
                    setShowScanlines(e.target.checked);
                    addLog(`System: CRT scanline overlay ${e.target.checked ? "ENABLED" : "DISABLED"}`);
                  }}
                  className="rounded bg-black border-zinc-800 text-[#FFB347] focus:ring-0 w-3.5 h-3.5"
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">CRT Animation</span>
                <input
                  type="checkbox"
                  checked={animateScanlines}
                  onChange={(e) => {
                    setAnimateScanlines(e.target.checked);
                    addLog(`System: CRT animation ${e.target.checked ? "ACTIVE" : "STANDBY"}`);
                  }}
                  className="rounded bg-black border-zinc-800 text-[#FFB347] focus:ring-0 w-3.5 h-3.5"
                />
              </div>
            </motion.div>
          )}
        </aside>

        {/* MAIN CANVAS */}
        <main className="flex-1 p-6 md:p-8 flex flex-col gap-6 overflow-y-auto max-h-[calc(100vh-57px)]">
          {children}

          {/* SYSTEM ACTIVITY FEED */}
          <div className="bg-[#121220] border border-zinc-800 p-4 mt-auto font-mono text-xs flex flex-col gap-2">
            <div className="flex justify-between items-center text-zinc-500 border-b border-zinc-850 pb-2">
              <span className="text-[#5BFFB5] font-bold tracking-wider flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#5BFFB5] animate-ping" />
                Live Feed
              </span>
              <span>Lines: {logs.length}</span>
            </div>
            <div ref={logsContainerRef} className="h-24 overflow-y-auto space-y-1 text-zinc-400 font-mono scrollbar-thin">
              {logs.map((log, idx) => (
                <div
                  key={idx}
                  className={
                    log.includes("Warning") || log.includes("Router")
                      ? "text-[#FFB347]"
                      : log.includes("Error")
                      ? "text-[#ff4d4d]"
                      : ""
                  }
                >
                  {log}
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default function LobbyLayout({ children }: { children: React.ReactNode }) {
  return (
    <LobbyProvider>
      <LobbyLayoutContent>{children}</LobbyLayoutContent>
    </LobbyProvider>
  );
}
