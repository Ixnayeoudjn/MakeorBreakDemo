export const PLAYER_MAX_HP = 100;
export const BOSS_DIRECT_DAMAGE = 30;
export const BOSS_SPLASH_DAMAGE = 10;
export const SUBBOSS_DIRECT_DAMAGE = 20;
export const SUBBOSS_SPLASH_DAMAGE = 5;
export const SPRINT_PER_TICKET = 10; // GDD says 10% gain per puzzle
export const SUBBOSS_THRESHOLD = 50;
export const FINAL_BOSS_THRESHOLD = 90;
export const AP_PER_TURN = 3;
export const SOLO_AP_PER_TURN = 3; // Kept at 3 per user request
export const TIMER_NORMAL = 90; // seconds
export const TIMER_ESCALATED_2 = 70;
export const TIMER_ESCALATED_3 = 50;
export const CARD_CLUE_COST = 1;
export const CARD_ATTACK_BUG = 2;
export const CARD_PEER_ASSIST = 2;
export const CARD_REVIVE = 3;
export const REVIVE_HP_COLDBOOT = 25;
export const REVIVE_HP_WARMBOOT = 50;
export const MAX_PLAYER_PER_ROOM = 3;

// Global match deadline: 15 minutes from match start
export const GLOBAL_MATCH_DURATION_MS = 15 * 60 * 1000;

// Cards that affect other players — must go through the server's play-card route
// Self-only cards (AP boost, self-defense) can stay client-local
export const CROSS_PLAYER_CARD_IDS: string[] = [
  "wd-card-5", // API Reroute: transfers 1 AP to a teammate
  "wd-card-6", // Surge Recovery: restores 15 HP to a teammate
  "pm-card-5", // Immovable Deadline: grants timer extension to Target-Locked player
  "qa-card-3", // Cryo Patch: stabilizes a crashed teammate
];

export type ZoneKey = "level1" | "level2" | "subboss" | "level3" | "finalboss";

export interface ZoneRule {
  gain: number;
  missPenalty: number;
  activeHpPenalty: number;
  nonActiveHpPenalty: number;
}

// HP cost percentages are relative to PLAYER_MAX_HP (i.e. percentage -> absolute HP)
// Level 1: Active 5%, Non-active 3% (1P: active 5%) -> but wait! 
// Let's match GDD Level 1: 1P: Active 5%, Non-Active 0% | 2P/3P: Active 5%, Non-Active 3%.
// GDD specifies:
// Level 1: Gain 10%, Miss penalty None. HP cost: Active 5%, Non-active 3% (except for 1P where non-active is 0/none).
// Level 2: Gain 10%, Miss penalty 5%. HP cost: Active 5%, Non-active 3%.
// Sub-boss: Gain 10%, Miss penalty 5%. HP cost: Active 5%, Non-active 3%.
// Level 3: Gain 10%, Miss penalty 5%. HP cost: Active 5%, Non-active 3%.
// Final boss: Gain 10%, Miss penalty 10%. HP cost: Active 10%, Non-active 10%.
export const ZONE_RULES: Record<ZoneKey, ZoneRule> = {
  level1: { gain: 10, missPenalty: 0, activeHpPenalty: 5, nonActiveHpPenalty: 3 },
  level2: { gain: 10, missPenalty: 5, activeHpPenalty: 5, nonActiveHpPenalty: 3 },
  subboss: { gain: 10, missPenalty: 5, activeHpPenalty: 5, nonActiveHpPenalty: 3 },
  level3: { gain: 10, missPenalty: 5, activeHpPenalty: 5, nonActiveHpPenalty: 3 },
  finalboss: { gain: 10, missPenalty: 10, activeHpPenalty: 10, nonActiveHpPenalty: 10 },
};