"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import Registry from "../ui/Registry";
import { AnimatedGrid } from "../ui/AnimateGrid";
import { useRoom } from "@/hooks/useRoom";
import { getPusherClient } from "@/lib/pusher/client";
import { classes, type ClassId } from "@/lib/game/characters";


export default function CharacterSelection() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const code = searchParams.get("code") || "UNKNOWN";

  // Real-time room and players sync
  const { players, room, isLoading } = useRoom(code);
  const [selectedClass, setSelectedClass] = useState<ClassId | null>(null);
  const [lockedIn, setLockedIn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Retrieve user session token
  const [sessionToken] = useState<string | null>(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("session_token");
    }
    return null;
  });

  // Leave room logic
  const handleLeaveRoom = async () => {
    if (!sessionToken) {
      router.push("/room");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const res = await fetch(`/api/room/${code}/leave`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionToken }),
      });

      if (!res.ok) {
        throw new Error(await res.text() || "Failed to leave room.");
      }

      if (typeof window !== "undefined") {
        localStorage.removeItem("session_token");
      }
      router.push("/room");
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Error leaving room");
      setLoading(false);
    }
  };

  // Auto-redirect if the player is removed from the roster or room ends
  useEffect(() => {
    if (!isLoading && players.length > 0 && sessionToken) {
      const exists = players.some((p) => p.sessionToken === sessionToken);
      if (!exists) {
        router.push("/room");
      }
    }
  }, [isLoading, players, sessionToken, router]);

  // Redirect if room ended
  useEffect(() => {
    if (room && (room.status === "ended" || room.status === "active")) {
      router.push("/room");
    }
  }, [room, router]);

  const isSolo = players.length === 1;

  // Identify my player state and whether I'm the host
  const myPlayer = players.find((p) => p.sessionToken === sessionToken);
  const isHost = myPlayer ? myPlayer.isHost : false;

  // Track which classes have been locked in by OTHER players in this room
  const takenClasses = players
    .filter((p) => p.classId !== "unassigned" && p.sessionToken?.toLowerCase() !== sessionToken?.toLowerCase())
    .map((p) => p.classId);

  // Resolve selected class metadata from shared classes data
  const selectedClassData = selectedClass ? classes.find((c) => c.id === selectedClass) : null;

  // Check if everyone has chosen/locked a class
  const allPlayersLocked = players.length > 0 && players.every((p) => p.classId !== "unassigned");

  // Handle temporary select click (sync to DB immediately)
  const handleSelectClass = async (classId: string) => {
    if (lockedIn || !sessionToken) return;

    try {
      setSelectedClass(classId);
      setError(null);

      const res = await fetch(`/api/room/${code}/select-class`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionToken,
          classId,
        }),
      });

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(errorText || "Failed to select role.");
      }
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Error selecting role");
    }
  };

  // If my selected class is taken by someone else in real-time, clear my selection during render phase
  if (selectedClass && takenClasses.includes(selectedClass)) {
    setSelectedClass(null);
  }

  // Listen for match-started event via Pusher (to redirect guest players)
  useEffect(() => {
    if (!code || !selectedClass || !lockedIn) return;

    const pusher = getPusherClient();
    const channelName = `room-${code}`;
    // Subscribe or reuse the existing channel — do NOT unsubscribe in cleanup
    // because useRoom owns the channel lifecycle for player-updated events
    const channel = pusher.subscribe(channelName);

    const onMatchStarted = () => {
      router.push(`/game?code=${code}&class=${selectedClass}`);
    };

    channel.bind("match-started", onMatchStarted);

    return () => {
      // Only unbind THIS specific handler — never unsubscribe the channel here
      // useRoom will clean it up when the component unmounts
      channel.unbind("match-started", onMatchStarted);
    };
  }, [code, selectedClass, lockedIn, router]);

  // Poll-based fallback redirect if database status transitions to 'active'
  useEffect(() => {
    if (room && room.status === "active" && selectedClass && lockedIn) {
      router.push(`/game?code=${code}&class=${selectedClass}`);
    }
  }, [room, code, selectedClass, lockedIn, router]);

  // Handle locking in the selected class (set local lockedIn state)
  const handleLockIn = async () => {
    if (!selectedClass || !sessionToken) return;

    try {
      setLoading(true);
      setError(null);

      setLockedIn(true);

      // If Solo Mode, start the game immediately
      if (isSolo) {
        await fetch(`/api/room/${code}/start`, { method: "POST" });
        router.push(`/game?code=${code}&class=${selectedClass}`);
      }
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Error locking class");
      setLockedIn(false);
    } finally {
      setLoading(false);
    }
  };

  // Host starts the match
  const handleStartGame = async () => {
    if (!selectedClass) return;
    try {
      setLoading(true);
      setError(null);

      const res = await fetch(`/api/room/${code}/start`, {
        method: "POST",
      });

      if (!res.ok) {
        throw new Error(await res.text() || "Failed to start match.");
      }

      // Transition host directly (other players transition via Pusher event bind)
      router.push(`/game?code=${code}&class=${selectedClass}`);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Error starting match");
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#0c0c0e] text-[#f8f8fa] p-8 relative">
      <AnimatedGrid />
      <div className="relative z-20 max-w-7xl mx-auto w-full">
        {/* Header Section */}
        <div className="flex justify-between items-end border-b border-zinc-800 pb-4 flex-wrap gap-4 font-mono mb-8">
          <div>
            <h1 className="text-2xl font-bold text-brand-neon uppercase tracking-tight">
              CHOOSE YOUR ROLE
            </h1>
            <p className="text-xs text-zinc-550 mt-1">
              {isSolo ? "SOLO SPRINT TRIALS" : `SQUAD LOADOUT LOBBY // SPRINT CODE: ${code}`}
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleLeaveRoom}
              disabled={loading}
              className="px-3 py-2 bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700 transition-colors uppercase font-mono text-xs cursor-pointer rounded-sm disabled:opacity-50"
            >
              Leave Room
            </button>
            {!isSolo && (
              <div className="bg-panel-dark px-3 py-2 border border-zinc-805 flex items-center gap-2">
                <span className="text-xs text-zinc-550 uppercase">COMMITTED:</span>
                <span className="text-xs text-brand-neon font-bold">
                  {players.filter((p) => p.classId !== "unassigned").length} / {players.length}
                </span>
              </div>
            )}
            <div className="flex items-center">
              {!lockedIn ? (
                <button
                  onClick={handleLockIn}
                  disabled={!selectedClass || loading}
                  className={`px-4 py-2 font-bold uppercase text-xs tracking-wider transition-all duration-300 border rounded-sm cursor-pointer ${selectedClass && !loading
                      ? "bg-brand-neon text-bg-darkest border-brand-neon hover:bg-brand-neon/90 shadow-[0_0_15px_rgba(93,202,165,0.2)]"
                      : "bg-zinc-950 border-zinc-850 text-zinc-650 cursor-not-allowed"
                    }`}
                >
                  {loading ? "SECURING..." : "LOCK IN ROLE"}
                </button>
              ) : (
                <>
                  {isSolo ? (
                    <div className="bg-panel-dark px-3 py-2 border border-brand-neon/30 text-xs text-brand-neon font-bold uppercase tracking-wider">
                      ✓ {selectedClassData?.name.toUpperCase() ?? "SECURED"}
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      {isHost ? (
                        <button
                          onClick={handleStartGame}
                          disabled={!allPlayersLocked || loading}
                          className={`px-4 py-2 font-bold uppercase text-xs tracking-wider transition-all duration-300 border rounded-sm cursor-pointer ${allPlayersLocked && !loading
                              ? "bg-brand-neon text-bg-darkest border-brand-neon hover:bg-brand-neon/90 shadow-[0_0_15px_rgba(93,202,165,0.2)]"
                              : "bg-zinc-950 border-zinc-850 text-zinc-600 cursor-not-allowed animate-pulse"
                            }`}
                        >
                          {loading ? "STARTING..." : allPlayersLocked ? "LAUNCH SPRINT" : "AWAITING SQUAD"}
                        </button>
                      ) : (
                        <div className="bg-panel-dark px-3 py-2 border border-zinc-800 text-xs text-zinc-550 font-bold uppercase tracking-wider animate-pulse">
                          AWAITING LEAD...
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-danger-red/10 border border-danger-red/30 p-3 text-danger-red text-center font-mono text-xs mb-6 rounded">
            ⚠ {error}
          </div>
        )}

        {/* Card Registry Grid */}
        <div className="relative">
          {isLoading ? (
            <div className="text-center py-24 text-sm font-mono text-zinc-550 animate-pulse">
              SYNCHRONIZING AVAILABLE SQUAD ROLES...
            </div>
          ) : (
            <Registry onSelectClass={handleSelectClass} selectedClass={selectedClass} takenClasses={takenClasses} players={players} />
          )}
        </div>


      </div>
    </main>
  );
}
