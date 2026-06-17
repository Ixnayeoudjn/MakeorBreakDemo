"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import Registry from "../ui/Registry";
import { AnimatedGrid } from "../ui/AnimateGrid";
import { useRoom } from "@/hooks/useRoom";
import { getPusherClient } from "@/lib/pusher/client";
import { classes } from "@/lib/game/characters";

export default function CharacterSelection() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const code = searchParams.get("code") || "UNKNOWN";
  
  // Real-time room and players sync
  const { players, room, isLoading } = useRoom(code);
  const [selectedClass, setSelectedClass] = useState<string | null>(null);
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

  const isSolo = room ? room.theme === "Solo Mode" : false;

  // Identify my player state and whether I'm the host
  const myPlayer = players.find((p) => p.sessionToken === sessionToken);
  const isHost = myPlayer ? myPlayer.isHost : false;

  // Track which classes have been locked in by OTHER players in this room
  const takenClasses = players
    .filter((p) => p.classId !== "unassigned" && p.sessionToken !== sessionToken)
    .map((p) => p.classId);

  // Check if everyone has chosen/locked a class
  const allPlayersLocked = players.length > 0 && players.every((p) => p.classId !== "unassigned");

  // Listen for match-started event via Pusher (to redirect guest players)
  useEffect(() => {
    if (!code || !selectedClass || !lockedIn) return;

    const pusher = getPusherClient();
    const channelName = `room-${code}`;
    const channel = pusher.subscribe(channelName);

    channel.bind("match-started", () => {
      router.push(`/game?code=${code}&class=${selectedClass}`);
    });

    return () => {
      channel.unbind("match-started");
      pusher.unsubscribe(channelName);
    };
  }, [code, selectedClass, lockedIn, router]);

  // Poll-based fallback redirect if database status transitions to 'active'
  useEffect(() => {
    if (room && room.status === "active" && selectedClass && lockedIn) {
      router.push(`/game?code=${code}&class=${selectedClass}`);
    }
  }, [room, code, selectedClass, lockedIn, router]);

  // Handle locking in the selected class
  const handleLockIn = async () => {
    if (!selectedClass || !sessionToken) return;

    try {
      setLoading(true);
      setError(null);

      const res = await fetch(`/api/room/${code}/select-class`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionToken,
          classId: selectedClass,
        }),
      });

      if (!res.ok) {
        throw new Error(await res.text() || "Failed to lock in class.");
      }

      setLockedIn(true);

      // If Solo Mode, start the game immediately
      if (isSolo) {
        await fetch(`/api/room/${code}/start`, { method: "POST" });
        router.push(`/game?code=${code}&class=${selectedClass}`);
      }
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Error selecting class");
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
        <section className="mb-8 border-l-4 border-brand-neon pl-8 flex justify-between items-end flex-wrap gap-4 font-mono">
          <div>
            <h1 className="text-4xl font-extrabold uppercase tracking-tighter text-brand-neon mb-1">
              Class Selection
            </h1>
            <p className="text-zinc-400 text-xs">
              {isSolo ? "SOLO TRAINING SESSION" : `MULTIPLAYER SESSION // ROOM CODE: ${code}`}
            </p>
          </div>
          <div className="flex gap-4 items-center">
            {/* Live picker status bar */}
            {!isSolo && (
              <div className="bg-panel-dark px-4 py-2 border border-zinc-800 rounded-sm text-xs flex gap-4">
                <span className="text-zinc-550">Locked operators:</span>
                <span className="text-brand-neon font-bold">
                  {players.filter((p) => p.classId !== "unassigned").length} / {players.length}
                </span>
              </div>
            )}
          </div>
        </section>

        {error && (
          <div className="bg-danger-red/10 border border-danger-red/30 p-3 text-danger-red text-center font-mono text-xs mb-6 rounded">
            ⚠ {error}
          </div>
        )}

        {/* Card Registry Grid */}
        <div className="relative">
          {isLoading ? (
            <div className="text-center py-24 text-sm font-mono text-zinc-550 animate-pulse">
              LOADING OPERATIONAL DISCIPLINES...
            </div>
          ) : (
            <Registry onSelectClass={(cId) => !lockedIn && setSelectedClass(cId)} selectedClass={selectedClass} takenClasses={takenClasses} />
          )}
        </div>

        {/* Action Controls Footer */}
        <div className="flex flex-col items-center justify-center pt-8 mt-12 border-t border-zinc-850 gap-4 font-mono">
          {!lockedIn ? (
            <button
              onClick={handleLockIn}
              disabled={!selectedClass || loading}
              className={`px-12 py-4 font-bold uppercase text-xs tracking-widest transition-all duration-300 rounded-sm ${
                selectedClass && !loading
                  ? "bg-brand-neon text-bg-darkest hover:bg-brand-neon/90 active:scale-95 shadow-[0_0_20px_rgba(93,202,165,0.25)] cursor-pointer"
                  : "bg-zinc-950 border border-zinc-850 text-zinc-650 cursor-not-allowed"
              }`}
            >
              {loading ? "LOCKING IN..." : "Lock In Operator"}
            </button>
          ) : (
            <div className="w-full max-w-md flex flex-col gap-4 items-center">
              <div className="text-center bg-brand-neon/5 border border-brand-neon/20 px-6 py-3 rounded-sm text-brand-neon text-xs">
                ✓ operator signature locked: {(classes.find(c => c.id === selectedClass)?.name || "").toUpperCase()}
              </div>

              {!isSolo && (
                <div className="w-full">
                  {isHost ? (
                    <button
                      onClick={handleStartGame}
                      disabled={!allPlayersLocked || loading}
                      className="w-full py-4 bg-brand-neon text-bg-darkest font-bold tracking-widest text-xs uppercase hover:bg-brand-neon/90 active:scale-95 transition-all shadow-[0_0_20px_rgba(93,202,165,0.2)] disabled:opacity-40 disabled:cursor-not-allowed rounded-sm cursor-pointer"
                    >
                      {loading ? "INITIALIZING MATRICES..." : allPlayersLocked ? "START MATCH DEPLOYMENT" : "AWAITING LOCK-IN OF ALL OPERATORS"}
                    </button>
                  ) : (
                    <div className="bg-zinc-900 border border-zinc-850 p-4 text-center rounded-sm w-full">
                      <p className="text-xs text-zinc-450 animate-pulse uppercase tracking-wider">
                        WAITING FOR HOST TO COMMENCE MATCH DEPLOYMENT...
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
