export interface Card {
  id: string;
  name: string;
  classId: "webdev" | "pm" | "qa" | "any";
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
  }
];
