-- Create Rooms table
CREATE TABLE rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(6) UNIQUE NOT NULL,
  host_id UUID NOT NULL,
  status VARCHAR(20) NOT NULL CHECK (status IN ('lobby', 'active', 'ended')),
  theme VARCHAR(50) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create Players table
CREATE TABLE players (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID REFERENCES rooms(id) ON DELETE CASCADE,
  session_token UUID NOT NULL,
  display_name VARCHAR(100) NOT NULL,
  avatar_color VARCHAR(20) NOT NULL,
  class_id VARCHAR(50) NOT NULL,
  hp INTEGER NOT NULL DEFAULT 100,
  ap INTEGER NOT NULL DEFAULT 3,
  cards_remaining INTEGER NOT NULL DEFAULT 6,
  is_crashed BOOLEAN NOT NULL DEFAULT FALSE,
  is_host BOOLEAN NOT NULL DEFAULT FALSE,
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create Game State table
CREATE TABLE game_state (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID REFERENCES rooms(id) ON DELETE CASCADE,
  sprint_progress INTEGER NOT NULL DEFAULT 0,
  current_ticket_role VARCHAR(50),
  turn_phase VARCHAR(50) NOT NULL DEFAULT 'draw',
  boss_active BOOLEAN NOT NULL DEFAULT TRUE,
  boss_hp INTEGER NOT NULL DEFAULT 100,
  global_timer_ends_at TIMESTAMP WITH TIME ZONE,
  ticket_timer_ends_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create Cache Drops table
CREATE TABLE cache_drops (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID REFERENCES rooms(id) ON DELETE CASCADE,
  drop_type VARCHAR(50) NOT NULL CHECK (drop_type IN (
    'checkpoint_commit', 'cold_boot', 'warm_boot', 'hotfix',
    'system_patch', 'full_reboot', 'sprint_buffer', 'scope_waiver'
  )),
  claimed_by_player_id UUID,
  dropped_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  claimed_at TIMESTAMP WITH TIME ZONE
);

-- Create Event Log table
CREATE TABLE event_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID REFERENCES rooms(id) ON DELETE CASCADE,
  event_type VARCHAR(100) NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);
