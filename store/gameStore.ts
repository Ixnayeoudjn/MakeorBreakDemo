import { create } from "zustand";
import { GameState, Player } from "@/lib/game/types";

interface LocalGameState {
  gameState: GameState | null;
  players: Player[];
  activePlayerId: string | null;
  setGameState: (state: GameState) => void;
  setPlayers: (players: Player[]) => void;
  setActivePlayerId: (id: string | null) => void;
}

export const useGameStore = create<LocalGameState>((set) => ({
  gameState: null,
  players: [],
  activePlayerId: null,
  setGameState: (state) => set({ gameState: state }),
  setPlayers: (players) => set({ players }),
  setActivePlayerId: (id) => set({ activePlayerId: id }),
}));
