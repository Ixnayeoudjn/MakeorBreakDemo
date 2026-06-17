"use client";

import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { useLobby } from "@/app/lobby/LobbyContext";

export default function LobbyClient() {
  const router = useRouter();
  const { displayName, setDisplayName, addLog } = useLobby();

  const handleNameChange = (val: string) => {
    setDisplayName(val);
  };

  const handleNameBlur = () => {
    const trimmed = displayName.trim();
    if (trimmed) {
      addLog(`Identity: Synced operator signature "${trimmed}"`);
    } else {
      addLog(`Identity: Warning - signature cleared`);
    }
  };

  const handleStart = () => {
    const name = displayName.trim() || "Anonymous Intern";
    setDisplayName(name);
    addLog(`User: ${name} initiated matchmaking...`);
    addLog(`Router: Redirecting to room setup...`);
    setTimeout(() => {
      router.push("/room");
    }, 400);
  };

  const hasName = displayName.trim().length > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="flex flex-col gap-6 max-w-5xl w-full mx-auto"
    >
      {/* Header title */}
      <div className="border-b border-zinc-800 pb-4 flex justify-between items-end flex-wrap gap-4">
        <div>
          <h1 className="font-mono text-3xl font-extrabold uppercase tracking-tighter text-white">
            Game Lobby
          </h1>
          <p className="font-mono text-xs text-zinc-500 mt-1">
            Initialize your intern profile before entering the Dark Repository.
          </p>
        </div>
        <div className="font-mono text-[10px] text-right text-zinc-500">
          <div>BRIEFING MODE</div>
          <div>NEXT: PRE-GAME SETUP</div>
        </div>
      </div>

      {/* TWO COLUMN GAME LOBBY LAYOUT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Name, Profile, Next Steps */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* Sprint Initialization */}
          <div className="bg-panel-dark border border-zinc-800 p-6 relative">
            <div className="absolute top-0 left-0 w-8 h-px bg-brand-neon"></div>
            <div className="absolute top-0 left-0 w-px h-8 bg-brand-neon"></div>
            <h2 className="font-mono text-xs text-brand-neon uppercase tracking-widest mb-3">
              Sprint Initialization
            </h2>
            <p className="text-zinc-300 text-sm leading-relaxed">
              Your team is one step from launch. Set your identity and prepare for deployment.
            </p>
          </div>

          {/* Session Setup (Name Input) */}
          <div className="bg-panel-dark border border-zinc-800 p-6">
            <h2 className="font-mono text-xs text-zinc-400 uppercase tracking-widest mb-4">
              Session Setup
            </h2>
            <div className="flex flex-col gap-3 font-mono">
              <div className="flex items-center gap-2 border border-zinc-800 bg-bg-darkest p-2 focus-within:border-brand-neon transition-colors">
                <span className="text-brand-neon px-2 font-bold font-mono">&gt;</span>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => handleNameChange(e.target.value)}
                  onBlur={handleNameBlur}
                  placeholder="Enter display name..."
                  maxLength={16}
                  className="bg-transparent border-none outline-none focus:ring-0 text-white font-bold placeholder:text-zinc-700 text-sm flex-1"
                />
              </div>
              {!hasName && (
                <p className="text-[10px] text-danger-red mt-1">
                  ⚠ Display name is required to initialize matchmaking.
                </p>
              )}
            </div>
          </div>

          {/* What happens next */}
          <div className="bg-panel-dark border border-zinc-800 p-6 font-mono text-xs">
            <h2 className="text-zinc-400 uppercase tracking-widest mb-6">What Happens Next</h2>
            <div className="flex flex-col gap-6">
              {[
                { id: 1, text: "Set your display name.", completed: hasName },
                { id: 2, text: "Press Initialize Matchmaking to begin game setup.", completed: false },
                { id: 3, text: "Select your intern class.", completed: false },
                { id: 4, text: "Confirm your setup and launch the match.", completed: false },
              ].map((step, idx) => (
                <div key={step.id} className="relative flex gap-4 items-start">
                  {/* Connector line */}
                  {idx < 3 && (
                    <div
                      className={`absolute left-2.5 top-5 w-[1px] bottom-[-24px] -translate-x-[0.5px] ${
                        step.completed ? "bg-brand-neon/30" : "bg-zinc-800"
                      }`}
                    />
                  )}

                  {/* Indicator square */}
                  <div
                    className={`w-5 h-5 flex items-center justify-center font-bold text-[10px] shrink-0 border relative z-10 ${
                      step.completed
                        ? "bg-brand-neon text-bg-darkest border-brand-neon shadow-[0_0_8px_rgba(93,202,165,0.3)]"
                        : "border-zinc-800 bg-bg-darkest text-zinc-550"
                    }`}
                  >
                    {step.id}
                  </div>

                  {/* Text label */}
                  <div
                    className={`pt-0.5 text-xs transition-colors duration-200 ${
                      step.completed ? "text-brand-neon font-semibold" : "text-zinc-400"
                    }`}
                  >
                    {step.text}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Checklist, Action Box */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          {/* Match Readiness */}
          <div className="bg-panel-dark border border-zinc-800 p-6 font-mono text-xs space-y-4">
            <h3 className="text-brand-neon uppercase font-bold tracking-wider">
              Match Readiness
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-zinc-900 pb-2">
                <span className="text-zinc-400">Connection established</span>
                <span className="text-brand-neon font-bold">✓</span>
              </div>
              <div className="flex items-center justify-between border-b border-zinc-900 pb-2">
                <span className="text-zinc-400">Identity synchronized</span>
                <span className={hasName ? "text-brand-neon font-bold" : "text-danger-red font-bold"}>
                  {hasName ? "✓" : "○"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Awaiting room initialization</span>
                <span className="text-warning-amber font-bold">Pending</span>
              </div>
            </div>
          </div>

          {/* Next Required Action Box */}
          <div className="bg-panel-dark border border-warning-amber/30 p-6 font-mono text-xs relative overflow-hidden">
            <div className="absolute top-0 left-0 w-8 h-px bg-warning-amber"></div>
            <div className="absolute top-0 left-0 w-px h-8 bg-warning-amber"></div>
            <h3 className="text-warning-amber uppercase font-bold tracking-wider mb-2">
              Next Action Required
            </h3>
            {!hasName ? (
              <p className="text-zinc-300 leading-relaxed">
                Please enter your display name in the <b className="text-brand-neon">Session Setup</b> section to configure your user profile.
              </p>
            ) : (
              <p className="text-zinc-300 leading-relaxed">
                Ready to proceed! Click the <b className="text-brand-neon">Initialize</b> button to configure or join an active room.
              </p>
            )}
          </div>

          {/* Initialize Action Button */}
          <button
            onClick={handleStart}
            disabled={!hasName}
            className={`w-full font-bold font-mono py-4 uppercase tracking-widest text-xs transition-all active:scale-[0.98] text-center border ${
              hasName
                ? "bg-brand-neon hover:bg-brand-neon/90 text-bg-darkest border-brand-neon shadow-[0_0_25px_rgba(93,202,165,0.25)]"
                : "bg-zinc-950 border-zinc-800 text-zinc-650 cursor-not-allowed"
            }`}
          >
            {hasName ? "▶ Initialize Matchmaking" : "Awaiting Configuration"}
          </button>
        </div>
      </div>
    </motion.div>
  );
}

