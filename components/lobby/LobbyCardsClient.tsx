"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { useLobby } from "@/app/lobby/LobbyContext";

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

export default function LobbyCardsClient() {
  const { addLog } = useLobby();
  const [activeCardsTab, setActiveCardsTab] = useState<"webdev" | "pm" | "qa">("webdev");

  const handleCardTabChange = (role: "webdev" | "pm" | "qa") => {
    if (role === activeCardsTab) return;
    setActiveCardsTab(role);
    const roleName = role === "webdev" ? "Web Dev Intern" : role === "pm" ? "PM Intern" : "QA Intern";
    addLog(`Manual: Accessed card deck for [${roleName}]`);
  };

  const roleId = activeCardsTab;
  const roleName = roleId === "webdev" ? "Web Dev Intern" : roleId === "pm" ? "PM Intern" : "QA Intern";
  
  // Tailwind class names corresponding to class themes
  const roleTextClass = roleId === "webdev" ? "text-brand-neon" : roleId === "pm" ? "text-warning-amber" : "text-accent-blue";
  const roleBgClass = roleId === "webdev" ? "bg-brand-neon/10" : roleId === "pm" ? "bg-warning-amber/10" : "bg-accent-blue/10";
  const roleBorderClass = roleId === "webdev" ? "border-brand-neon/20" : roleId === "pm" ? "border-warning-amber/20" : "border-accent-blue/20";
  
  const elementText = roleId === "webdev" ? "⚡ LIGHTNING" : roleId === "pm" ? "🪨 EARTH" : "🧊 ICE";
  const roleCards = cardRegistryData.filter((c) => c.role === roleId);

  return (
    <motion.div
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

      <div className="border border-zinc-800 bg-bg-darkest overflow-hidden flex flex-col min-h-[420px]">
        {/* Card Class Sub-Tabs */}
        <div className="flex border-b border-zinc-900 bg-bg-darkest/30 font-mono text-[10px] tracking-wider uppercase">
          {([
            { id: "webdev", label: "Web Dev (Lightning)", activeClass: "border-brand-neon text-brand-neon bg-bg-darkest" },
            { id: "pm", label: "PM (Earth)", activeClass: "border-warning-amber text-warning-amber bg-bg-darkest" },
            { id: "qa", label: "QA (Ice)", activeClass: "border-accent-blue text-accent-blue bg-bg-darkest" },
          ] as const).map((subTab) => (
            <button
              key={subTab.id}
              onClick={() => handleCardTabChange(subTab.id)}
              className={`flex-1 py-3 text-center border-b-2 transition-all font-bold cursor-pointer ${
                activeCardsTab === subTab.id
                  ? subTab.activeClass
                  : "border-transparent text-zinc-400 hover:text-zinc-350"
              }`}
            >
              {subTab.label}
            </button>
          ))}
        </div>

        {/* Tab Contents */}
        <div className="p-6 flex-1 space-y-6">
          <div className="space-y-4">
            <div className="flex items-center gap-3 border-b border-zinc-900 pb-2">
              <h2 className={`font-mono text-lg font-bold uppercase tracking-wide ${roleTextClass}`}>
                {roleName}
              </h2>
              <span className="font-mono text-[10px] text-zinc-500 tracking-wider">[{elementText}]</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {roleCards.map((card) => (
                <div
                  key={card.id}
                  className="bg-panel-dark border border-zinc-800 p-5 rounded-sm flex flex-col justify-between hover:border-zinc-700 transition-colors relative"
                >
                  <div className="space-y-3">
                    <div className="flex justify-between items-start">
                      <span className="font-mono text-xs font-bold uppercase tracking-wider text-white">
                        {card.name}
                      </span>
                      <span
                        className={`font-mono text-[9px] font-bold px-2 py-0.5 rounded-sm border ${roleBgClass} ${roleTextClass} ${roleBorderClass}`}
                      >
                        {card.cost} AP
                      </span>
                    </div>
                    <div className="font-mono text-[9px] text-zinc-500 uppercase tracking-widest">
                      Type: {card.category}
                    </div>
                    <p className="font-mono text-xs text-zinc-400 leading-relaxed">{card.effect}</p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-zinc-900 text-[10px] italic text-zinc-500 font-mono">
                    {card.flavor}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

