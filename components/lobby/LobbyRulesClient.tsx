"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { useLobby } from "@/app/lobby/LobbyContext";

export default function LobbyRulesClient() {
  const { addLog } = useLobby();
  const [activeRulesTab, setActiveRulesTab] = useState<"mission" | "victory" | "flow" | "roles" | "bugs">("mission");

  const handleRulesTabChange = (tab: "mission" | "victory" | "flow" | "roles" | "bugs") => {
    if (tab === activeRulesTab) return;
    setActiveRulesTab(tab);
    addLog(`Manual: Accessed chapter [${tab.toUpperCase()}]`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="max-w-4xl w-full mx-auto space-y-6"
    >
      <div className="border-b border-zinc-800 pb-4">
        <h1 className="font-mono text-3xl font-extrabold uppercase tracking-tighter text-white">
          Field Manual
        </h1>
        <p className="font-mono text-xs text-zinc-500 mt-1">
          SURVIVAL PROTOCOLS AND SPRINT PRODUCTION LAWS
        </p>
      </div>

      <div className="border border-zinc-800 bg-bg-darkest overflow-hidden flex flex-col min-h-[420px]">
        {/* Manual Navigation Tabs */}
        <div className="flex border-b border-zinc-900 bg-bg-darkest/30 font-mono text-[10px] tracking-wider uppercase">
          {(["mission", "victory", "flow", "roles", "bugs"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => handleRulesTabChange(tab)}
              className={`flex-1 py-3 text-center border-b-2 transition-all cursor-pointer ${
                activeRulesTab === tab
                  ? "border-brand-neon text-brand-neon bg-bg-darkest"
                  : "border-transparent text-zinc-400 hover:text-zinc-350"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Manual Content Panel */}
        <div className="p-6 flex-1 font-mono text-xs text-zinc-305 leading-relaxed space-y-4">
          {activeRulesTab === "mission" && (
            <div className="space-y-4">
              <div className="border border-brand-neon/20 bg-brand-neon/5 p-4 rounded-sm">
                <span className="text-brand-neon font-bold block mb-1">▶ THE CORE MECHANIC</span>
                <p className="text-zinc-400">
                  Interns must debug code tickets to drive sprint progress from 0% to 100%. Morale pool drops if tickets go unresolved. Keep at least one player active to survive the Micromanager.
                </p>
              </div>
              <div className="border border-zinc-900 p-4">
                <span className="text-warning-amber font-bold block mb-1">▶ COOPERATIVE TEAMPLAY</span>
                <p className="text-zinc-450">
                  Manage action points cooperatively, pass deployment assets, and block project scope creep before it consumes team capacity.
                </p>
              </div>
            </div>
          )}

          {activeRulesTab === "victory" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="border border-brand-neon/20 bg-brand-neon/5 p-4">
                <span className="text-brand-neon font-bold block mb-2">[ SUCCESS ] SPRINT_RELEASED</span>
                <ul className="space-y-1 text-zinc-400 list-disc list-inside">
                  <li>Reach 100% sprint progress.</li>
                  <li>Survive quarterly reviews.</li>
                  <li>Morale pool is above 0%.</li>
                </ul>
              </div>
              <div className="border border-danger-red/20 bg-danger-red/5 p-4">
                <span className="text-danger-red font-bold block mb-2">[ FAILURE ] SHUTDOWN</span>
                <ul className="space-y-1 text-zinc-400 list-disc list-inside">
                  <li>Morale drops to 0%.</li>
                  <li>Boss triggers infinite loop crash.</li>
                </ul>
              </div>
            </div>
          )}

          {activeRulesTab === "flow" && (
            <div className="space-y-4">
              <div className="border border-zinc-800 p-4">
                <span className="text-brand-neon font-bold block mb-3">▶ SPRINT LEVEL SEQUENCE</span>
                <div className="space-y-2">
                  <p className="flex gap-2">
                    <span className="text-brand-neon font-bold shrink-0">STEP 1:</span>
                    <span className="text-zinc-400">DRAW — Draw incoming JIRA tickets.</span>
                  </p>
                  <p className="flex gap-2">
                    <span className="text-brand-neon font-bold shrink-0">STEP 2:</span>
                    <span className="text-zinc-400">RESOLVE — Use code edits to patch assertions.</span>
                  </p>
                  <p className="flex gap-2">
                    <span className="text-brand-neon font-bold shrink-0">STEP 3:</span>
                    <span className="text-zinc-400">DEPLOY — Accumulate sprint velocity metrics.</span>
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeRulesTab === "roles" && (
            <div className="grid grid-cols-1 gap-3">
              <div className="border border-zinc-900 p-3 bg-bg-darkest">
                <strong className="text-brand-neon">WEB DEV INTERN</strong> — Syntax validation, database edits, SQL query checks.
              </div>
              <div className="border border-zinc-900 p-3 bg-bg-darkest">
                <strong className="text-warning-amber">PM INTERN</strong> — Timeline control, blocker mitigation, ticket priority adjustments.
              </div>
              <div className="border border-zinc-900 p-3 bg-bg-darkest">
                <strong className="text-accent-blue">QA INTERN</strong> — Form bounds checking, parameter stress, test asserts.
              </div>
            </div>
          )}

          {activeRulesTab === "bugs" && (
            <div className="space-y-4">
              <div className="border border-danger-red/25 bg-danger-red/5 p-4">
                <span className="text-danger-red font-bold block mb-1">⚠ PRODUCTION ANOMALIES</span>
                <p className="text-zinc-455">
                  Failing pipeline tickets trigger console warnings and system errors. Screens will blur or shake, and input lockouts will occur until resolved.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}


