import { GameState, Player } from "./types";
import { SPRINT_PER_TICKET } from "./constants";

/**
 * Resolves a player's puzzle solution and returns the updated GameState and Player state.
 */
export function resolveTurn(
  currentState: GameState,
  activePlayer: Player,
  success: boolean
): { gameState: GameState; player: Player } {
  const nextProgress = success
    ? Math.min(currentState.sprintProgress + SPRINT_PER_TICKET, 100)
    : currentState.sprintProgress;

  const bossDamage = success ? 10 : 0;
  const nextBossHp = Math.max(currentState.bossHp - bossDamage, 0);

  const updatedGameState: GameState = {
    ...currentState,
    sprintProgress: nextProgress,
    bossHp: nextBossHp,
    updatedAt: new Date().toISOString(),
  };

  const updatedPlayer: Player = {
    ...activePlayer,
    ap: Math.min(activePlayer.ap + 1, 3), // Add 1 AP at start of turn, max 3
  };

  return {
    gameState: updatedGameState,
    player: updatedPlayer,
  };
}
