"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import AnimatedSprite from "@/components/character/AnimatedSprite";

type TabType = "lobby" | "registry" | "cards" | "rules";

const cardRegistryData = [
  // Web Dev Intern Cards
  {
    id: "w1",
    role: "webdev",
    roleName: "Web Dev Intern",
    name: "Arc Flash Injection",
    category: "Offense",
    cost: 1,
    effect: "Deals direct damage to one active Bug on the Live Sprint Stream, instantly removing its visual glitch effect from the board.",
    flavor: "No bug survives a direct hit from the backend."
  },
  {
    id: "w2",
    role: "webdev",
    roleName: "Web Dev Intern",
    name: "Tailwind Utility Flare",
    category: "Offense",
    cost: 1,
    effect: "Strikes all active Bugs on the stream simultaneously, clearing every glitch filter in one burst. Can only be used once per match.",
    flavor: "One class, infinite power."
  },
  {
    id: "w3",
    role: "webdev",
    roleName: "Web Dev Intern",
    name: "Static Shield",
    category: "Defense",
    cost: 1,
    effect: "Wraps your terminal in a conductive barrier. Negates the next Button Lockout Bug that targets your action panel this turn.",
    flavor: "Grounded. Literally."
  },
  {
    id: "w4",
    role: "webdev",
    roleName: "Web Dev Intern",
    name: "Voltage Spike",
    category: "Offense",
    cost: 1,
    effect: "Overloads an active Bug, doubling its damage-taken value for one round, making it easier for teammates to finish off with a 2 AP Attack.",
    flavor: "Soften the target. Let the team finish it."
  },
  {
    id: "w5",
    role: "webdev",
    roleName: "Web Dev Intern",
    name: "API Reroute",
    category: "Support",
    cost: 1,
    effect: "Transfers 1 of your unused AP this turn to any teammate whose panel has been hit by the Button Lockout Bug, allowing them to take one more action.",
    flavor: "If the endpoint is blocked, you find another route."
  },
  {
    id: "w6",
    role: "webdev",
    roleName: "Web Dev Intern",
    name: "Surge Recovery",
    category: "Support",
    cost: 1,
    effect: "Restores 15 HP to a teammate currently under Target Lock, reducing the damage they take if the round timer expires before their puzzle clears.",
    flavor: "A live server is a healthy server."
  },
  // PM Intern Cards
  {
    id: "p1",
    role: "pm",
    roleName: "PM Intern",
    name: "Scope Wall",
    category: "Defense",
    cost: 1,
    effect: "Erects a stone firewall around the entire party. The next Splash Damage instance from a boss attack is fully absorbed and deals 0 damage to non-locked teammates.",
    flavor: "The scope does not move. The wall does not move."
  },
  {
    id: "p2",
    role: "pm",
    roleName: "PM Intern",
    name: "Bedrock Stance",
    category: "Defense",
    cost: 1,
    effect: "Anchors the PM's own terminal. Makes the PM immune to all Bug glitch effects — CSS Blur, UI Scrambler, and Button Lockout — for 1 full round.",
    flavor: "You cannot shake something already buried in the ground."
  },
  {
    id: "p3",
    role: "pm",
    roleName: "PM Intern",
    name: "Milestone Marker",
    category: "Support",
    cost: 1,
    effect: "Immediately fills the Sprint Deployment Gauge by an additional 5% after any successfully cleared puzzle ticket this turn, stacking on top of the standard 15%.",
    flavor: "Every sprint ends with a checkpoint. Make yours count."
  },
  {
    id: "p4",
    role: "pm",
    roleName: "PM Intern",
    name: "Fault Line",
    category: "Offense",
    cost: 1,
    effect: "Opens a crack beneath the active Sub-Boss or Final Boss, reducing their defense value by 20% for one round. All teammate attacks this turn deal increased damage.",
    flavor: "Find the crack. Apply pressure."
  },
  {
    id: "p5",
    role: "pm",
    roleName: "PM Intern",
    name: "Immovable Deadline",
    category: "Defense",
    cost: 1,
    effect: "Grants the currently Target-Locked player a 10-second extension on the active round timer, giving them more time to clear their puzzle before boss damage triggers.",
    flavor: "The deadline is non-negotiable. So is your survival."
  },
  {
    id: "p6",
    role: "pm",
    roleName: "PM Intern",
    name: "Contingency Plan",
    category: "Support",
    cost: 1,
    effect: "Cancels a pending Peer Assistance that a teammate has already paid 2 AP for and fully refunds their AP if the active player has declined, with no AP lost on either side.",
    flavor: "A good PM always has a fallback."
  },
  // QA Intern Cards
  {
    id: "q1",
    role: "qa",
    roleName: "QA Intern",
    name: "Freeze Frame",
    category: "Defense",
    cost: 1,
    effect: "Flash-freezes one active Bug on the Live Sprint Stream, halting its effect for 1 full round. The frozen Bug cannot deal glitch damage while locked in ice.",
    flavor: "Bugs don't break things when they can't move."
  },
  {
    id: "q2",
    role: "qa",
    roleName: "QA Intern",
    name: "Boundary Breach",
    category: "Offense",
    cost: 1,
    effect: "Exploits an edge-case crack in a Bug's logic, dealing bonus damage and permanently bypassing its resistance layer. The next Attack action against this Bug costs 1 AP instead of 2.",
    flavor: "Every system has an edge. QA finds it first."
  },
  {
    id: "q3",
    role: "qa",
    roleName: "QA Intern",
    name: "Cryo Patch",
    category: "Support",
    cost: 1,
    effect: "Stabilizes a crashed teammate's terminal in a cold-preserved state, preventing further HP drain for 1 round while another teammate executes a full Revive on their next turn.",
    flavor: "Freeze the damage. Buy the team time."
  },
  {
    id: "q4",
    role: "qa",
    roleName: "QA Intern",
    name: "Regression Lock",
    category: "Defense",
    cost: 1,
    effect: "Targets the Sub-Boss or Final Boss during the Chain-Link Combo phase. Pauses one of the 3 sequential Epic Ticket timers for 1 round, giving the assigned role more time to clear their puzzle step.",
    flavor: "We do not move forward until this passes testing."
  },
  {
    id: "q5",
    role: "qa",
    roleName: "QA Intern",
    name: "Frostbite Audit",
    category: "Offense",
    cost: 1,
    effect: "Scans the board for all active Bugs and marks one hidden glitch that has not yet spawned a visible red target icon, making it immediately targetable by any teammate.",
    flavor: "You cannot fix what you cannot see. Now you see it."
  },
  {
    id: "q6",
    role: "qa",
    roleName: "QA Intern",
    name: "Cold Storage",
    category: "Support",
    cost: 1,
    effect: "Preserves one of your 2 class cards in a frost-locked state, exempting it from the Ultra-Scarcity Rule for this match. The stored card can be used a second time before the Final Boss phase.",
    flavor: "One more test run. Just in case."
  }
];

export default function LobbyPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabType>("lobby");
  const [displayName, setDisplayName] = useState("");
  const [activeRulesTab, setActiveRulesTab] = useState<"mission" | "victory" | "flow" | "roles" | "bugs">("mission");
  const [activeCardsTab, setActiveCardsTab] = useState<"webdev" | "pm" | "qa">("webdev");
  const [logs, setLogs] = useState<string[]>([]);
  const logsContainerRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll logs inside container only
  useEffect(() => {
    if (logsContainerRef.current) {
      logsContainerRef.current.scrollTop = logsContainerRef.current.scrollHeight;
    }
  }, [logs]);

  // Interactive HUD Settings
  const [showScanlines, setShowScanlines] = useState(true);
  const [animateScanlines, setAnimateScanlines] = useState(true);
  const [showSettingsPanel, setShowSettingsPanel] = useState(false);
  const [hoveredClassId, setHoveredClassId] = useState<string | null>(null);

  // Load display name
  useEffect(() => {
    const saved = localStorage.getItem("display_name") || "";
    setDisplayName(saved);

    // Initial logs
    setLogs([
      `[${new Date().toLocaleTimeString()}] System: Initialized Make or Break Hub...`,
      `[${new Date().toLocaleTimeString()}] Socket: Secure operational channel online`,
      `[${new Date().toLocaleTimeString()}] Session: Ready for Operator identification`,
    ]);
  }, []);

  const handleNameChange = (val: string) => {
    setDisplayName(val);
    localStorage.setItem("display_name", val);
  };

  const handleTabChange = (tab: TabType) => {
    if (tab === activeTab) return;
    setActiveTab(tab);
    const time = new Date().toLocaleTimeString();
    let tabName = "Game Lobby";
    if (tab === "registry") tabName = "Character Registry";
    if (tab === "cards") tabName = "Card Registry";
    if (tab === "rules") tabName = "Field Manual";
    setLogs((prev) => [...prev, `[${time}] Router: Switched view to ${tabName}`]);
  };

  const handleRulesTabChange = (tab: "mission" | "victory" | "flow" | "roles" | "bugs") => {
    if (tab === activeRulesTab) return;
    setActiveRulesTab(tab);
    const time = new Date().toLocaleTimeString();
    setLogs((prev) => [...prev, `[${time}] Manual: Accessed chapter [${tab.toUpperCase()}]`]);
  };

  const handleCardTabChange = (role: "webdev" | "pm" | "qa") => {
    if (role === activeCardsTab) return;
    setActiveCardsTab(role);
    const time = new Date().toLocaleTimeString();
    const roleName = role === "webdev" ? "Web Dev Intern" : role === "pm" ? "PM Intern" : "QA Intern";
    setLogs((prev) => [...prev, `[${time}] Manual: Accessed card deck for [${roleName}]`]);
  };

  const handleToggleScanlines = (checked: boolean) => {
    setShowScanlines(checked);
    const time = new Date().toLocaleTimeString();
    setLogs((prev) => [...prev, `[${time}] System: CRT scanline overlay ${checked ? "ENABLED" : "DISABLED"}`]);
  };

  const handleToggleAnimate = (checked: boolean) => {
    setAnimateScanlines(checked);
    const time = new Date().toLocaleTimeString();
    setLogs((prev) => [...prev, `[${time}] System: CRT animation ${checked ? "ACTIVE" : "STANDBY"}`]);
  };

  const handleNameBlur = () => {
    const trimmed = displayName.trim();
    const time = new Date().toLocaleTimeString();
    if (trimmed) {
      setLogs((prev) => [...prev, `[${time}] Identity: Synced operator signature "${trimmed}"`]);
    } else {
      setLogs((prev) => [...prev, `[${time}] Identity: Warning - signature cleared`]);
    }
  };

  const handleStart = () => {
    const name = displayName.trim() || "Anonymous Intern";
    localStorage.setItem("display_name", name);
    // Add log
    setLogs((prev) => [
      ...prev,
      `[${new Date().toLocaleTimeString()}] User: ${name} initiated matchmaking...`,
      `[${new Date().toLocaleTimeString()}] Router: Redirecting to room setup...`,
    ]);
    setTimeout(() => {
      router.push("/room");
    }, 400);
  };

  const classes = [
    { id: "webdev", name: "Web Dev Intern", core: "Builders", desc: "Debug code syntax & databases", playable: true, element: "Lightning" },
    { id: "pm", name: "PM Intern", core: "Strategists", desc: "Manage turn timers & block scope creep", playable: true, element: "Earth" },
    { id: "qa", name: "QA Intern", core: "Enforcers", desc: "Find edge cases & write assertions", playable: true, element: "Ice" },
    { id: "mobile", name: "Mobile Dev Intern", core: "Builders", desc: "Fix touch interactions & mobile layout", playable: false, element: "Sonic" },
    { id: "design", name: "Design Intern", core: "Builders", desc: "Correct layout inconsistencies", playable: false, element: "Light" },
    { id: "po", name: "Product Owner Intern", core: "Strategists", desc: "Rank user stories by business priority", playable: false, element: "Gravity" },
    { id: "ops", name: "Operations Intern", core: "Strategists", desc: "Rearrange workflow automation steps", playable: false, element: "Time" },
    { id: "devops", name: "DevOps Intern", core: "Enforcers", desc: "Identify failing pipeline nodes & fix", playable: false, element: "Fire" },
    { id: "bizdev", name: "Biz Dev Intern", core: "Enforcers", desc: "Synthesize market research insights", playable: false, element: "Metal" },
  ];

  const hasName = displayName.trim().length > 0;

  return (
    <div className="bg-[#0C0D1B] text-[#E3E0F5] min-h-screen font-sans selection:bg-[#5BFFB5]/30 selection:text-[#5BFFB5] relative">
      {/* CRT Scanline overlay (controlled by state) */}
      {showScanlines && (
        <div
          className={`fixed inset-0 pointer-events-none z-50 opacity-35 bg-repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.12) 2px, rgba(0,0,0,0.12) 4px) ${animateScanlines ? "animate-pulse" : ""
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
            <button
              onClick={() => handleTabChange("lobby")}
              className={`flex items-center gap-2 p-3 font-semibold uppercase tracking-wider transition-all border-l-2 text-left ${activeTab === "lobby"
                  ? "bg-[#5BFFB5]/10 text-[#5BFFB5] border-[#5BFFB5] font-bold"
                  : "text-zinc-400 border-transparent hover:bg-zinc-900 hover:text-white"
                }`}
            >
              <span>❖</span>
              <span>Game Lobby</span>
            </button>

            <button
              onClick={() => handleTabChange("registry")}
              className={`flex items-center gap-2 p-3 font-semibold uppercase tracking-wider transition-all border-l-2 text-left ${activeTab === "registry"
                  ? "bg-[#5BFFB5]/10 text-[#5BFFB5] border-[#5BFFB5] font-bold"
                  : "text-zinc-400 border-transparent hover:bg-zinc-900 hover:text-white"
                }`}
            >
              <span>☵</span>
              <span>Character Registry</span>
            </button>

            <button
              onClick={() => handleTabChange("cards")}
              className={`flex items-center gap-2 p-3 font-semibold uppercase tracking-wider transition-all border-l-2 text-left ${activeTab === "cards"
                  ? "bg-[#5BFFB5]/10 text-[#5BFFB5] border-[#5BFFB5] font-bold"
                  : "text-zinc-400 border-transparent hover:bg-zinc-900 hover:text-white"
                }`}
            >
              <span>⧉</span>
              <span>Card Registry</span>
            </button>

            <button
              onClick={() => handleTabChange("rules")}
              className={`flex items-center gap-2 p-3 font-semibold uppercase tracking-wider transition-all border-l-2 text-left ${activeTab === "rules"
                  ? "bg-[#5BFFB5]/10 text-[#5BFFB5] border-[#5BFFB5] font-bold"
                  : "text-zinc-400 border-transparent hover:bg-zinc-900 hover:text-white"
                }`}
            >
              <span>☰</span>
              <span>How to Play</span>
            </button>

            <button
              onClick={() => {
                setShowSettingsPanel((prev) => !prev);
                const time = new Date().toLocaleTimeString();
                setLogs((prev) => [...prev, `[${time}] System: Settings panel ${!showSettingsPanel ? "OPENED" : "CLOSED"}`]);
              }}
              className={`flex items-center justify-between p-3 font-semibold uppercase tracking-wider transition-all border-l-2 text-left ${showSettingsPanel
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
                  onChange={(e) => handleToggleScanlines(e.target.checked)}
                  className="rounded bg-black border-zinc-800 text-[#FFB347] focus:ring-0 w-3.5 h-3.5"
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">CRT Animation</span>
                <input
                  type="checkbox"
                  checked={animateScanlines}
                  onChange={(e) => handleToggleAnimate(e.target.checked)}
                  className="rounded bg-black border-zinc-800 text-[#FFB347] focus:ring-0 w-3.5 h-3.5"
                />
              </div>
            </motion.div>
          )}

          {/* Persistent continue container placeholder if needed, or simply empty */}
        </aside>

        {/* MAIN CANVAS */}
        <main className="flex-1 p-6 md:p-8 flex flex-col gap-6 overflow-y-auto max-h-[calc(100vh-57px)]">
          <AnimatePresence mode="wait">
            {activeTab === "lobby" && (
              <motion.div
                key="lobby"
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
                    <div className="bg-[#121220] border border-zinc-800 p-6 relative">
                      <div className="absolute top-0 left-0 w-8 h-px bg-[#5BFFB5]"></div>
                      <div className="absolute top-0 left-0 w-px h-8 bg-[#5BFFB5]"></div>
                      <h2 className="font-mono text-xs text-[#5BFFB5] uppercase tracking-widest mb-3">
                        Sprint Initialization
                      </h2>
                      <p className="text-zinc-300 text-sm leading-relaxed">
                        Your team is one step from launch. Set your identity and prepare for deployment.
                      </p>
                    </div>

                    {/* Session Setup (Name Input) */}
                    <div className="bg-[#121220] border border-zinc-800 p-6">
                      <h2 className="font-mono text-xs text-zinc-400 uppercase tracking-widest mb-4">
                        Session Setup
                      </h2>
                      <div className="flex flex-col gap-3 font-mono">
                        <div className="flex items-center gap-2 border border-zinc-800 bg-[#0c0d1b] p-2 focus-within:border-[#5BFFB5] transition-colors">
                          <span className="text-[#5BFFB5] px-2 font-bold font-mono">&gt;</span>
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
                        {displayName.trim().length === 0 && (
                          <p className="text-[10px] text-[#FF4D4D] mt-1">
                            ⚠ Display name is required to initialize matchmaking.
                          </p>
                        )}
                      </div>
                    </div>

                    {/* What happens next */}
                    <div className="bg-[#121220] border border-zinc-800 p-6 font-mono text-xs">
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
                                  step.completed ? "bg-[#5BFFB5]/30" : "bg-zinc-800"
                                }`}
                              />
                            )}

                            {/* Indicator square */}
                            <div
                              className={`w-5 h-5 flex items-center justify-center font-bold text-[10px] shrink-0 border relative z-10 ${
                                step.completed
                                  ? "bg-[#5BFFB5] text-[#0c0d1b] border-[#5BFFB5] shadow-[0_0_8px_rgba(91,255,181,0.3)]"
                                  : "border-zinc-800 bg-[#0c0d1b] text-zinc-550"
                              }`}
                            >
                              {step.id}
                            </div>

                            {/* Text label */}
                            <div
                              className={`pt-0.5 text-xs transition-colors duration-200 ${
                                step.completed ? "text-[#5BFFB5] font-semibold" : "text-zinc-405"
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
                    <div className="bg-[#121220] border border-zinc-850 p-6 font-mono text-xs space-y-4">
                      <h3 className="text-[#5BFFB5] uppercase font-bold tracking-wider">
                        Match Readiness
                      </h3>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between border-b border-zinc-900 pb-2">
                          <span className="text-zinc-400">Connection established</span>
                          <span className="text-[#5BFFB5] font-bold">✓</span>
                        </div>
                        <div className="flex items-center justify-between border-b border-zinc-900 pb-2">
                          <span className="text-zinc-400">Identity synchronized</span>
                          <span className={hasName ? "text-[#5BFFB5] font-bold" : "text-[#FF4D4D] font-bold"}>
                            {hasName ? "✓" : "○"}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-zinc-400">Awaiting room initialization</span>
                          <span className="text-[#FFB347] font-bold">Pending</span>
                        </div>
                      </div>
                    </div>

                    {/* Next Required Action Box */}
                    <div className="bg-[#121220] border border-[#FFB347]/30 p-6 font-mono text-xs relative overflow-hidden">
                      <div className="absolute top-0 left-0 w-8 h-px bg-[#FFB347]"></div>
                      <div className="absolute top-0 left-0 w-px h-8 bg-[#FFB347]"></div>
                      <h3 className="text-[#FFB347] uppercase font-bold tracking-wider mb-2">
                        Next Action Required
                      </h3>
                      {!hasName ? (
                        <p className="text-zinc-300 leading-relaxed">
                          Please enter your display name in the <b style={{ color: '#5BFFB5' }}>Session Setup</b> section to configure your user profile.
                        </p>
                      ) : (
                        <p className="text-zinc-300 leading-relaxed">
                          Ready to proceed! Click the <b style={{ color: '#5BFFB5' }}>Initialize</b> button to configure or join an active room.
                        </p>
                      )}
                    </div>

                    {/* Initialize Action Button */}
                    <button
                      onClick={handleStart}
                      disabled={!hasName}
                      className={`w-full font-bold font-mono py-4 uppercase tracking-widest text-xs transition-all active:scale-[0.98] text-center border ${hasName
                          ? "bg-[#5BFFB5] hover:bg-[#5BFFB5]/90 text-[#0C0D1B] border-[#5BFFB5] shadow-[0_0_25px_rgba(91,255,181,0.25)]"
                          : "bg-zinc-950 border-zinc-800 text-zinc-600 cursor-not-allowed"
                        }`}
                    >
                      {hasName ? "▶ Initialize Matchmaking" : "Awaiting Configuration"}
                    </button>
                  </div>

                </div>
              </motion.div>
            )}

            {activeTab === "registry" && (
              <motion.div
                key="registry"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="max-w-5xl w-full mx-auto space-y-6"
              >
                <div className="border-b border-zinc-800 pb-4">
                  <h1 className="font-mono text-3xl font-extrabold uppercase tracking-tighter text-white">
                    Character Registry
                  </h1>
                  <p className="font-mono text-xs text-zinc-500 mt-1">
                    ENCYCLOPEDIA OF SPECIALIZED INTERN DISCIPLINES
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {classes.map((cls) => (
                    <div
                      key={cls.id}
                      onMouseEnter={() => setHoveredClassId(cls.id)}
                      onMouseLeave={() => setHoveredClassId(null)}
                      className={`p-5 border bg-[#121220] relative overflow-hidden transition-all duration-200 ${cls.playable
                          ? "border-zinc-800 hover:border-[#5BFFB5]/30"
                          : "opacity-45 border-zinc-900 grayscale"
                        }`}
                    >
                      {!cls.playable && (
                        <div className="absolute top-2 right-2 px-2 py-0.5 bg-[#ff4d4d]/10 text-[9px] text-[#ff4d4d] font-bold border border-[#ff4d4d]/30 font-mono">
                          LOCKED V2
                        </div>
                      )}
                      {cls.playable && (
                        <div className="absolute top-2 right-2 px-2 py-0.5 bg-[#5BFFB5]/10 text-[9px] text-[#5BFFB5] font-bold border border-[#5BFFB5]/30 font-mono">
                          PLAYABLE
                        </div>
                      )}
                      
                      {/* Character sprite visual wrapper */}
                      <div className="h-32 mb-4 relative overflow-hidden bg-[#0c0c0f] border border-zinc-800/60 flex items-center justify-center">
                        {cls.playable ? (
                          <AnimatedSprite classId={cls.id} alt={cls.name} size={96} isHovered={hoveredClassId === cls.id} />
                        ) : (
                          <div className="text-zinc-650 text-2xl select-none">🔒</div>
                        )}
                      </div>

                      <h3 className="font-bold text-base text-white">{cls.name}</h3>
                      <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mt-1">
                        Core: {cls.core} • Element: {cls.element}
                      </p>
                      <p className="text-xs text-zinc-400 mt-3 font-mono leading-relaxed">
                        {cls.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === "cards" && (
              <motion.div
                key="cards"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="max-w-5xl w-full mx-auto space-y-6"
              >
                <div className="border-b border-zinc-800 pb-4">
                  <h1 className="font-mono text-3xl font-extrabold uppercase tracking-tighter text-white">
                    Card Registry
                  </h1>
                  <p className="font-mono text-xs text-zinc-500 mt-1">
                    ACTION DECKS AND OPERATIONAL SCRIPTS PER INTERN CLASS
                  </p>
                </div>

                <div className="border border-zinc-800 bg-[#08080C] overflow-hidden flex flex-col min-h-[420px]">
                  {/* Card Class Sub-Tabs */}
                  <div className="flex border-b border-zinc-900 bg-[#050508]/30 font-mono text-[10px] tracking-wider uppercase">
                    {([
                      { id: "webdev", label: "Web Dev (Lightning)", color: "#5BFFB5" },
                      { id: "pm", label: "PM (Earth)", color: "#FFB347" },
                      { id: "qa", label: "QA (Ice)", color: "#7B9CFF" }
                    ] as const).map((subTab) => (
                      <button
                        key={subTab.id}
                        onClick={() => handleCardTabChange(subTab.id)}
                        className={`flex-1 py-3 text-center border-b-2 transition-all font-bold cursor-pointer ${
                          activeCardsTab === subTab.id
                            ? "border-[#5BFFB5] text-[#5BFFB5] bg-[#0A0A0F]"
                            : "border-transparent text-zinc-650 hover:text-zinc-400"
                        }`}
                      >
                        {subTab.label}
                      </button>
                    ))}
                  </div>

                  {/* Tab Contents */}
                  <div className="p-6 flex-1 space-y-6">
                    {(() => {
                      const roleId = activeCardsTab;
                      const roleName = roleId === "webdev" ? "Web Dev Intern" : roleId === "pm" ? "PM Intern" : "QA Intern";
                      const roleColor = roleId === "webdev" ? "#5BFFB5" : roleId === "pm" ? "#FFB347" : "#7B9CFF";
                      const elementText = roleId === "webdev" ? "⚡ LIGHTNING" : roleId === "pm" ? "🪨 EARTH" : "🧊 ICE";
                      const roleCards = cardRegistryData.filter(c => c.role === roleId);

                      return (
                        <div className="space-y-4">
                          <div className="flex items-center gap-3 border-b border-zinc-900 pb-2">
                            <h2 className="font-mono text-lg font-bold uppercase tracking-wide" style={{ color: roleColor }}>
                              {roleName}
                            </h2>
                            <span className="font-mono text-[10px] text-zinc-500 tracking-wider">
                              [{elementText}]
                            </span>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {roleCards.map((card) => (
                              <div
                                key={card.id}
                                className="bg-[#121220] border border-zinc-800 p-5 rounded-sm flex flex-col justify-between hover:border-zinc-700 transition-colors relative"
                              >
                                <div className="space-y-3">
                                  <div className="flex justify-between items-start">
                                    <span className="font-mono text-xs font-bold uppercase tracking-wider text-white">
                                      {card.name}
                                    </span>
                                    <span
                                      className="font-mono text-[9px] font-bold px-2 py-0.5 rounded-sm"
                                      style={{
                                        background: `${roleColor}12`,
                                        color: roleColor,
                                        border: `1px solid ${roleColor}25`
                                      }}
                                    >
                                      {card.cost} AP
                                    </span>
                                  </div>
                                  <div className="font-mono text-[9px] text-zinc-500 uppercase tracking-widest">
                                    Type: {card.category}
                                  </div>
                                  <p className="font-mono text-xs text-zinc-450 leading-relaxed">
                                    {card.effect}
                                  </p>
                                </div>
                                <div className="mt-4 pt-3 border-t border-zinc-900 text-[10px] italic text-zinc-500 font-mono">
                                  {card.flavor}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === "rules" && (
              <motion.div
                key="rules"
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

                <div className="border border-zinc-800 bg-[#08080C] overflow-hidden flex flex-col min-h-[420px]">
                  {/* Manual Navigation Tabs */}
                  <div className="flex border-b border-zinc-900 bg-[#050508]/30 font-mono text-[10px] tracking-wider uppercase">
                    {(["mission", "victory", "flow", "roles", "bugs"] as const).map((tab) => (
                      <button
                        key={tab}
                        onClick={() => handleRulesTabChange(tab)}
                        className={`flex-1 py-3 text-center border-b-2 transition-all ${activeRulesTab === tab
                            ? "border-[#5BFFB5] text-[#5BFFB5] bg-[#0A0A0F]"
                            : "border-transparent text-zinc-650 hover:text-zinc-400"
                          }`}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>

                  {/* Manual Content Panel */}
                  <div className="p-6 flex-1 font-mono text-xs text-zinc-300 leading-relaxed space-y-4">
                    {activeRulesTab === "mission" && (
                      <div className="space-y-4">
                        <div className="border border-[#5BFFB5]/20 bg-[#0A120E]/40 p-4 rounded-sm">
                          <span className="text-[#5BFFB5] font-bold block mb-1">▶ THE CORE MECHANIC</span>
                          <p className="text-zinc-400">
                            Interns must debug code tickets to drive sprint progress from 0% to 100%. Morale pool drops if tickets go unresolved. Keep at least one player active to survive the Micromanager.
                          </p>
                        </div>
                        <div className="border border-zinc-900 p-4">
                          <span className="text-[#FFB347] font-bold block mb-1">▶ COOPERATIVE TEAMPLAY</span>
                          <p className="text-zinc-500">
                            Manage action points cooperatively, pass deployment assets, and block project scope creep before it consumes team capacity.
                          </p>
                        </div>
                      </div>
                    )}

                    {activeRulesTab === "victory" && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="border border-[#5BFFB5]/20 bg-[#0A120E]/20 p-4">
                          <span className="text-[#5BFFB5] font-bold block mb-2">[ SUCCESS ] SPRINT_RELEASED</span>
                          <ul className="space-y-1 text-zinc-400 list-disc list-inside">
                            <li>Reach 100% sprint progress.</li>
                            <li>Survive quarterly reviews.</li>
                            <li>Morale pool is above 0%.</li>
                          </ul>
                        </div>
                        <div className="border border-[#FF4D4D]/20 bg-[#1C0F10]/20 p-4">
                          <span className="text-[#FF4D4D] font-bold block mb-2">[ FAILURE ] SHUTDOWN</span>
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
                          <span className="text-[#5BFFB5] font-bold block mb-3">▶ SPRINT LOOP SEQUENCE</span>
                          <div className="space-y-2">
                            <p className="flex gap-2">
                              <span className="text-[#5BFFB5] font-bold shrink-0">STEP 1:</span>
                              <span className="text-zinc-400">DRAW — Draw incoming JIRA tickets.</span>
                            </p>
                            <p className="flex gap-2">
                              <span className="text-[#5BFFB5] font-bold shrink-0">STEP 2:</span>
                              <span className="text-zinc-400">RESOLVE — Use code edits to patch assertions.</span>
                            </p>
                            <p className="flex gap-2">
                              <span className="text-[#5BFFB5] font-bold shrink-0">STEP 3:</span>
                              <span className="text-zinc-400">DEPLOY — Accumulate sprint velocity metrics.</span>
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {activeRulesTab === "roles" && (
                      <div className="grid grid-cols-1 gap-3">
                        <div className="border border-zinc-900 p-3 bg-[#0a0a14]">
                          <strong className="text-[#5BFFB5]">WEB DEV INTERN</strong> — Syntax validation, database edits, SQL query checks.
                        </div>
                        <div className="border border-zinc-900 p-3 bg-[#0a0a14]">
                          <strong className="text-[#FFB347]">PM INTERN</strong> — Timeline control, blocker mitigation, ticket priority adjustments.
                        </div>
                        <div className="border border-zinc-900 p-3 bg-[#0a0a14]">
                          <strong className="text-[#7B9CFF]">QA INTERN</strong> — Form bounds checking, parameter stress, test asserts.
                        </div>
                      </div>
                    )}

                    {activeRulesTab === "bugs" && (
                      <div className="space-y-4">
                        <div className="border border-[#FF4D4D]/25 bg-[#1C0F10]/20 p-4">
                          <span className="text-[#FF4D4D] font-bold block mb-1">⚠ PRODUCTION ANOMALIES</span>
                          <p className="text-zinc-400">
                            Failing pipeline tickets trigger console warnings and system errors. Screens will blur or shake, and input lockouts will occur until resolved.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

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
                <div key={idx} className={log.includes("Warning") || log.includes("Router") ? "text-[#FFB347]" : log.includes("Error") ? "text-[#ff4d4d]" : ""}>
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
