export interface Card {
  id: string;
  name: string;
  classId: "webdev" | "pm" | "qa" | "bizdev" | "operations" | "any";
  cost: number;
  category: "Offense" | "Defense" | "Support";
  effect: string;
  flavor: string;
}

export const CLASS_CARDS: Card[] = [
  // Web Dev Intern Cards
  {
    id: "wd-card-1",
    name: "Arc Flash Injection",
    classId: "webdev",
    cost: 1,
    category: "Offense",
    effect: "Deals direct damage to one active Bug on the Live Sprint Stream, instantly removing its visual glitch effect from the board.",
    flavor: "No bug survives a direct hit from the backend."
  },
  {
    id: "wd-card-2",
    name: "Tailwind Utility Flare",
    classId: "webdev",
    cost: 1,
    category: "Offense",
    effect: "Strikes all active Bugs on the stream simultaneously, clearing every glitch filter in one burst. Can only be used once per match.",
    flavor: "One class, infinite power."
  },
  {
    id: "wd-card-3",
    name: "Static Shield",
    classId: "webdev",
    cost: 1,
    category: "Defense",
    effect: "Wraps your terminal in a conductive barrier. Negates the next Button Lockout Bug that targets your action panel this turn.",
    flavor: "Grounded. Literally."
  },
  {
    id: "wd-card-4",
    name: "Voltage Spike",
    classId: "webdev",
    cost: 1,
    category: "Offense",
    effect: "Overloads an active Bug, doubling its damage-taken value for one round, making it easier for teammates to finish off with a 2 AP Attack.",
    flavor: "Soften the target. Let the team finish it."
  },
  {
    id: "wd-card-5",
    name: "API Reroute",
    classId: "webdev",
    cost: 1,
    category: "Support",
    effect: "Transfers 1 of your unused AP this turn to any teammate whose panel has been hit by the Button Lockout Bug, allowing them to take one more action.",
    flavor: "If the endpoint is blocked, you find another route."
  },
  {
    id: "wd-card-6",
    name: "Surge Recovery",
    classId: "webdev",
    cost: 1,
    category: "Support",
    effect: "Restores 15 HP to a teammate currently under Target Lock, reducing the damage they take if the round timer expires before their puzzle clears.",
    flavor: "A live server is a healthy server."
  },

  // PM Intern Cards
  {
    id: "pm-card-1",
    name: "Scope Wall",
    classId: "pm",
    cost: 1,
    category: "Defense",
    effect: "Erects a stone firewall around the entire party. The next Splash Damage instance from a boss attack is fully absorbed and deals 0 damage to non-locked teammates.",
    flavor: "The scope does not move. The wall does not move."
  },
  {
    id: "pm-card-2",
    name: "Bedrock Stance",
    classId: "pm",
    cost: 1,
    category: "Defense",
    effect: "Anchors the PM's own terminal. Makes the PM immune to all Bug glitch effects — CSS Blur, UI Scrambler, and Button Lockout — for 1 full round.",
    flavor: "You cannot shake something already buried in the ground."
  },
  {
    id: "pm-card-3",
    name: "Milestone Marker",
    classId: "pm",
    cost: 1,
    category: "Support",
    effect: "Immediately fills the Sprint Deployment Gauge by an additional 5% after any successfully cleared puzzle ticket this turn, stacking on top of the standard 15%.",
    flavor: "Every sprint ends with a checkpoint. Make yours count."
  },
  {
    id: "pm-card-4",
    name: "Fault Line",
    classId: "pm",
    cost: 1,
    category: "Offense",
    effect: "Opens a crack beneath the active Sub-Boss or Final Boss, reducing their defense value by 20% for one round. All teammate attacks this turn deal increased damage.",
    flavor: "Find the crack. Apply pressure."
  },
  {
    id: "pm-card-5",
    name: "Immovable Deadline",
    classId: "pm",
    cost: 1,
    category: "Defense",
    effect: "Grants the currently Target-Locked player a 10-second extension on the active round timer, giving them more time to clear their puzzle before boss damage triggers.",
    flavor: "The deadline is non-negotiable. So is your survival."
  },
  {
    id: "pm-card-6",
    name: "Contingency Plan",
    classId: "pm",
    cost: 1,
    category: "Support",
    effect: "Cancels a pending Peer Assistance that a teammate has already paid 2 AP for and fully refunds their AP if the active player has declined, with no AP lost on either side.",
    flavor: "A good PM always has a fallback."
  },

  // QA Intern Cards
  {
    id: "qa-card-1",
    name: "Freeze Frame",
    classId: "qa",
    cost: 1,
    category: "Defense",
    effect: "Flash-freezes one active Bug on the Live Sprint Stream, halting its effect for 1 full round. The frozen Bug cannot deal glitch damage while locked in ice.",
    flavor: "Bugs don't break things when they can't move."
  },
  {
    id: "qa-card-2",
    name: "Boundary Breach",
    classId: "qa",
    cost: 1,
    category: "Offense",
    effect: "Exploits an edge-case crack in a Bug's logic, dealing bonus damage and permanently bypassing its resistance layer. The next Attack action against this Bug costs 1 AP instead of 2.",
    flavor: "Every system has an edge. QA finds it first."
  },
  {
    id: "qa-card-3",
    name: "Cryo Patch",
    classId: "qa",
    cost: 1,
    category: "Support",
    effect: "Stabilizes a crashed teammate's terminal in a cold-preserved state, preventing further HP drain for 1 round while another teammate executes a full Revive on their next turn.",
    flavor: "Freeze the damage. Buy the team time."
  },
  {
    id: "qa-card-4",
    name: "Regression Lock",
    classId: "qa",
    cost: 1,
    category: "Defense",
    effect: "Targets the Sub-Boss or Final Boss during the Chain-Link Combo phase. Pauses one of the 3 sequential Epic Ticket timers for 1 round, giving the assigned role more time to clear their puzzle step.",
    flavor: "We do not move forward until this passes testing."
  },
  {
    id: "qa-card-5",
    name: "Frostbite Audit",
    classId: "qa",
    cost: 1,
    category: "Offense",
    effect: "Scans the board for all active Bugs and marks one hidden glitch that has not yet spawned a visible red target icon, making it immediately targetable by any teammate.",
    flavor: "You cannot fix what you cannot see. Now you see it."
  },
  {
    id: "qa-card-6",
    name: "Cold Storage",
    classId: "qa",
    cost: 1,
    category: "Support",
    effect: "Preserves one of your 2 class cards in a frost-locked state, exempting it from the Ultra-Scarcity Rule for this match. The stored card can be used a second time before the Final Boss phase.",
    flavor: "One more test run. Just in case."
  },

  // Biz Dev Intern Cards
  {
    id: "bd-card-1",
    name: "Market Pull",
    classId: "bizdev",
    cost: 1,
    category: "Offense",
    effect: "Magnetizes all active Bugs on the board toward a single target, pulling them into one location. The next teammate attack against any Bug deals damage to all stacked Bugs simultaneously.",
    flavor: "Every deal closes faster when you control where the gravity falls."
  },
  {
    id: "bd-card-2",
    name: "Stakeholder Shield",
    classId: "bizdev",
    cost: 1,
    category: "Defense",
    effect: "Erects a magnetic deflection field around the full party. The next Bug that spawns during this turn's Reaction Phase is delayed by one full round before it activates its disruption effect.",
    flavor: "A well-aligned stakeholder is the best bug repellent you'll ever find."
  },
  {
    id: "bd-card-3",
    name: "Pipeline Accelerator",
    classId: "bizdev",
    cost: 1,
    category: "Support",
    effect: "Charges the Sprint Deployment Gauge with momentum from a closed deal — immediately advances the gauge by an additional 3% on top of the standard puzzle clear reward. Stacks with PM's Milestone Marker.",
    flavor: "Revenue closes gaps. Always has."
  },
  {
    id: "bd-card-4",
    name: "Iron Clause",
    classId: "bizdev",
    cost: 1,
    category: "Defense",
    effect: "Locks the active player's puzzle submit button into an unbreakable state, making it immune to Button Lockout Bugs for the remainder of this turn. Cannot be dispelled by any bug disruption type.",
    flavor: "Non-negotiable. Read the contract."
  },
  {
    id: "bd-card-5",
    name: "Leverage Point",
    classId: "bizdev",
    cost: 1,
    category: "Offense",
    effect: "Identifies a structural weakness in the Sub-Boss or Final Boss and applies magnetic pressure — reduces the boss's current HP by a flat 5% chunk regardless of defense layers. Bypasses all active shields.",
    flavor: "Every negotiation has a pivot. Find it before they do."
  },
  {
    id: "bd-card-6",
    name: "Compass Reading",
    classId: "bizdev",
    cost: 1,
    category: "Support",
    effect: "Reveals the hidden type of the next Bug that will spawn this match, giving the team one full turn to prepare a counter card before it activates. The revealed Bug type is broadcast to all players on the Reaction Panel.",
    flavor: "You don't walk into a market without doing your research first."
  },

  // Operations Intern Cards
  {
    id: "op-card-1",
    name: "Rewind Protocol",
    classId: "operations",
    cost: 1,
    category: "Support",
    effect: "Rolls back the Sprint Gauge miss penalty from the most recent failed puzzle, restoring the lost gauge progress as if the puzzle had been skipped cleanly. Can only be used once per level.",
    flavor: "Operational excellence means never paying for the same mistake twice."
  },
  {
    id: "op-card-2",
    name: "Overtime Clock",
    classId: "operations",
    cost: 1,
    category: "Defense",
    effect: "Extends the active player's current puzzle timer by 15 seconds. Can be played at any point during the active turn, including after a Bug disruption has applied. Stacks with PM's Immovable Deadline for a combined 25-second extension.",
    flavor: "The clock doesn't run the process. The process runs the clock."
  },
  {
    id: "op-card-3",
    name: "Bottleneck Audit",
    classId: "operations",
    cost: 1,
    category: "Offense",
    effect: "Scans all active Bugs and identifies the one causing the highest HP drain per round. Deals targeted damage to that Bug equal to 1.5× a standard attack, prioritising the worst offender on the board.",
    flavor: "You fix the constraint, not the symptom."
  },
  {
    id: "op-card-4",
    name: "Standby Mode",
    classId: "operations",
    cost: 1,
    category: "Defense",
    effect: "Suspends all non-active player HP drain for 1 full round — including Final Boss periodic damage ticks — allowing the team to recover without taking passive attrition. Does not affect the active player's HP.",
    flavor: "Idle is not the same as wasted. Know the difference."
  },
  {
    id: "op-card-5",
    name: "SLA Override",
    classId: "operations",
    cost: 1,
    category: "Support",
    effect: "Forces the current bug encounter to resolve as a neutral non-event — the Bug auto-clears without dealing any disruption damage or gauge penalty, as if the active player had solved the puzzle under clean conditions.",
    flavor: "Sometimes the fastest fix is making the incident never happen."
  },
  {
    id: "op-card-6",
    name: "Parallel Process",
    classId: "operations",
    cost: 1,
    category: "Support",
    effect: "Grants all non-active players 1 bonus AP this turn only, allowing the full team to take an additional Reaction Phase action simultaneously. Cannot push any player above their 3 AP cap.",
    flavor: "If only one person is working at a time, you're not running operations. You're running errands."
  }
];
