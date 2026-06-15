export interface Room {
  id: string;
  code: string; // 6-char unique
  host_id: string;
  status: "lobby" | "active" | "ended";
  theme: string;
  created_at: string;
}

export interface Player {
  id: string;
  room_id: string;
  session_token: string;
  display_name: string;
  avatar_color: string;
  class_id: "webdev" | "pm" | "qa" | string;
  hp: number;
  ap: number;
  cards_remaining: number;
  is_crashed: boolean;
  is_host: boolean;
  joined_at: string;
}

export interface GameState {
  id: string;
  room_id: string;
  sprint_progress: number;
  current_ticket_role: string;
  turn_phase: "draw" | "bug_spawn" | "active_puzzle" | "reaction" | "resolution";
  boss_active: boolean;
  boss_hp: number;
  global_timer_ends_at: string | null;
  ticket_timer_ends_at: string | null;
  created_at: string;
  updated_at: string;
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
  room_id: string;
  drop_type: DropType;
  claimed_by_player_id: string | null;
  dropped_at: string;
  claimed_at: string | null;
}

export interface EventLog {
  id: string;
  room_id: string;
  event_type: string;
  payload: Record<string, unknown>;
  created_at: string;
}
