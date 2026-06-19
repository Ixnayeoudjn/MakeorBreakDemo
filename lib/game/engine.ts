import { GameState, Player } from "./types";
import { ZONE_RULES, ZoneKey } from "./constants";
import { CLASS_CARDS, Card } from "./cards";

/**
 * Returns the ZoneKey associated with the current sprint progress value.
 */
export function getZone(progress: number): ZoneKey {
  if (progress >= 90) return "finalboss";
  if (progress >= 51) return "level3";
  if (progress === 50) return "subboss";
  if (progress >= 25) return "level2";
  return "level1";
}

/**
 * Deal 2 random cards for a player's class.
 */
export function dealCardHand(classId: string): Card[] {
  const deck = CLASS_CARDS.filter((c) => c.classId === classId);
  if (deck.length === 0) return [];
  // Shuffle and pick 2
  const shuffled = [...deck].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, 2);
}

/**
 * Resolves a player's puzzle solution and returns the updated GameState and updated list of Players.
 */
export function resolveTurn(
  currentState: GameState,
  players: Player[],
  activePlayerId: string,
  success: boolean
): { gameState: GameState; players: Player[] } {
  const prevZone = getZone(currentState.sprintProgress);
  const rule = ZONE_RULES[prevZone];
  const playerCount = players.length;

  const effectsList = currentState.activeEffects ? currentState.activeEffects.split(",").filter(Boolean) : [];
  const hasScopeWall = effectsList.includes("scope_wall");
  const hasMilestoneMarker = effectsList.includes("milestone_marker");
  const hasFaultLine = effectsList.includes("fault_line");
  const hasPipelineAccelerator = effectsList.includes("pipeline_accelerator");

  let nextProgress = currentState.sprintProgress;
  let nextBossHp = currentState.bossHp;

  if (success) {
    let gain = rule.gain;
    if (hasMilestoneMarker) {
      gain += 5;
    }
    if (hasPipelineAccelerator) {
      gain += 3;
    }
    nextProgress = Math.min(currentState.sprintProgress + gain, 100);
    // Boss damage on success
    let bossDamage = prevZone === "finalboss" ? 20 : prevZone === "subboss" ? 15 : 10;
    if (hasFaultLine) {
      bossDamage = Math.round(bossDamage * 1.2);
    }
    nextBossHp = Math.max(currentState.bossHp - bossDamage, 0);
  } else {
    // Apply sprint progress miss penalty
    nextProgress = Math.max(currentState.sprintProgress - rule.missPenalty, 0);
  }

  const nextZone = getZone(nextProgress);
  const didAdvanceZone = nextProgress > currentState.sprintProgress && prevZone !== nextZone;

  // Calculate HP/card/AP updates for players
  const updatedPlayers = players.map((p) => {
    let nextHp = p.hp;
    const isActive = p.id === activePlayerId;

    if (!success) {
      if (isActive) {
        nextHp = Math.max(p.hp - rule.activeHpPenalty, 0);
      } else {
        // Only apply non-active penalty if there are multiple players
        // Scope Wall fully absorbs splash damage for non-locked/non-active teammates
        const nonActivePenalty = (playerCount > 1 && !hasScopeWall) ? rule.nonActiveHpPenalty : 0;
        nextHp = Math.max(p.hp - nonActivePenalty, 0);
      }
    }

    // Refresh AP for next puzzle (max 3)
    const nextAp = Math.min(p.ap + 1, 3);

    // Deal cards if we advanced to a new zone
    let nextCards = p.cards ? [...p.cards] : [];
    if (didAdvanceZone) {
      const drawn = dealCardHand(p.classId);
      nextCards = [...nextCards, ...drawn];
    }

    return {
      ...p,
      hp: nextHp,
      ap: nextAp,
      cards: nextCards,
      cardsRemaining: nextCards.length,
      isCrashed: nextHp <= 0,
    };
  });

  // Consume resolved status effects
  const nextEffects = effectsList.filter(
    (eff) =>
      !(success && (eff === "milestone_marker" || eff === "fault_line" || eff === "pipeline_accelerator")) &&
      !(!success && eff === "scope_wall")
  );

  const updatedGameState: GameState = {
    ...currentState,
    sprintProgress: nextProgress,
    bossHp: nextBossHp,
    activeEffects: nextEffects.join(","),
    updatedAt: new Date().toISOString(),
  };

  return {
    gameState: updatedGameState,
    players: updatedPlayers,
  };
}
