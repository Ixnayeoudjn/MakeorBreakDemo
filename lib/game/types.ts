export interface Room {
  id: string;
  code: string; // 6-char unique
  hostId: string;
  status: "lobby" | "selecting" | "active" | "ended";
  theme: string;
  createdAt: string;
}

export interface Player {
  id: string;
  roomId: string;
  sessionToken: string;
  displayName: string;
  avatarColor: string;
  classId: "webdev" | "pm" | "qa" | string;
  hp: number;
  ap: number;
  cardsRemaining: number;
  cards?: import("./cards").Card[];
  isCrashed: boolean;
  isHost: boolean;
  joinedAt: string;
}

export interface GameState {
  id: string;
  roomId: string;
  sprintProgress: number;
  currentTicketRole: string | null;
  currentPuzzleId: string | null;
  turnPhase: "draw" | "bug_spawn" | "active_puzzle" | "reaction" | "resolution" | string;
  bossActive: boolean;
  bossHp: number;
  activeEffects?: string;
  globalTimerEndsAt: string | null;
  ticketTimerEndsAt: string | null;
  ticketsSolved: number;
  ticketsFailed: number;
  createdAt: string;
  updatedAt: string;
}

export type DropType =
  | "checkpoint_commit"
  | "cold_boot"
  | "warm_boot"
  | "hotfix"
  | "system_patch"
  | "full_reboot"
  | "sprint_buffer"
  | "scope_waiver";

export interface CacheDrop {
  id: string;
  roomId: string;
  dropType: DropType;
  claimedByPlayerId: string | null;
  droppedAt: string;
  claimedAt: string | null;
}

export interface EventLog {
  id: string;
  roomId: string;
  eventType: string;
  payload: Record<string, unknown>;
  createdAt: string;
}
