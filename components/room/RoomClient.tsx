"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatedGrid } from "../ui/AnimateGrid";

export default function RoomClient() {
  const router = useRouter();

  // Operator display name states
  const [displayName, setDisplayName] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("display_name") || "";
    }
    return "";
  });

  const handleSaveName = (name: string) => {
    setDisplayName(name);
    if (typeof window !== "undefined") {
      localStorage.setItem("display_name", name);
    }
  };

  // State-driven UI flow
  const [tab, setTab] = useState<"create" | "join">("create");
  const [roomCodeInput, setRoomCodeInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 2. CREATE MULTIPLAYER LOBBY
  const handleCreateMultiplayer = async () => {
    const name = displayName.trim() || "Host Operator";
    handleSaveName(name);

    try {
      setLoading(true);
      setError(null);

      const hostId = crypto.randomUUID();
      const res = await fetch("/api/room/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hostId, theme: "Broken Build Floor" }),
      });

      if (!res.ok) {
        throw new Error(await res.text() || "Failed to initialize room");
      }

      const { room } = await res.json();

      // Automatically join as host
      const sessionToken = crypto.randomUUID();
      if (typeof window !== "undefined") {
        localStorage.setItem("session_token", sessionToken);
      }

      const joinRes = await fetch("/api/room/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: room.code,
          displayName: name,
          avatarColor: "#5DCAA5",
          classId: "unassigned",
          sessionToken,
          isHost: true,
        }),
      });

      if (!joinRes.ok) {
        throw new Error(await joinRes.text() || "Failed to register host session");
      }

      router.push(`/setup?code=${room.code}`);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Error creating room");
    } finally {
      setLoading(false);
    }
  };

  // 3. JOIN LOBBY
  const handleJoinMultiplayer = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = displayName.trim() || "Guest Operator";
    handleSaveName(name);

    if (roomCodeInput.length !== 6) {
      setError("Room code must be exactly 6 characters.");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const uppercaseCode = roomCodeInput.toUpperCase();
      const res = await fetch(`/api/room/${uppercaseCode}`);
      if (!res.ok) {
        if (res.status === 404) {
          throw new Error("Lobby session not found. Please verify the code.");
        }
        throw new Error(await res.text() || "Failed to verify room.");
      }

      const roomData = await res.json();
      if (roomData.status === "active") {
        throw new Error("Match has already started in this room.");
      }

      // Check capacity
      if (roomData.players && roomData.players.length >= 3) {
        throw new Error("Room is full (maximum 3 players).");
      }

      // Automatically join as guest player
      const sessionToken = crypto.randomUUID();
      if (typeof window !== "undefined") {
        localStorage.setItem("session_token", sessionToken);
      }

      const joinRes = await fetch("/api/room/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: uppercaseCode,
          displayName: name,
          avatarColor: "#FFB347",
          classId: "unassigned",
          sessionToken,
          isHost: false,
        }),
      });

      if (!joinRes.ok) {
        const errObj = await joinRes.json();
        throw new Error(errObj.error || "Failed to join room.");
      }

      router.push(`/setup?code=${uppercaseCode}`);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Error joining room");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative min-h-screen flex items-center justify-center p-6 bg-bg-darkest">
      <AnimatedGrid />

      <div className="relative z-10 w-full max-w-xl bg-bg-darkest border border-brand-neon/30 rounded-lg p-8 shadow-[0_0_60px_rgba(93,202,165,0.08)] flex flex-col gap-6">
        <div className="absolute inset-0 pointer-events-none bg-repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.15) 2px, rgba(0,0,0,0.15) 4px) opacity-25" />

        {/* Header Title */}
        <div className="flex justify-between items-center border-b border-zinc-800 pb-4 relative flex-wrap gap-4 font-mono">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-white uppercase">
              MISSION STAGING
            </h2>
            <p className="text-[10px] text-zinc-500 mt-1 ">
              Assemble your intern squad
            </p>
          </div>
          <div className="flex items-center gap-2 border border-zinc-800 bg-zinc-950 p-2 focus-within:border-brand-neon transition-colors rounded-sm">
            <span className="text-zinc-500 text-[10px] uppercase">Player Name:</span>
            <input
              type="text"
              value={displayName}
              onChange={(e) => handleSaveName(e.target.value)}
              disabled={loading}
              placeholder="Enter signature..."
              maxLength={16}
              className="bg-transparent border-none outline-none focus:ring-0 text-brand-neon font-bold placeholder:text-zinc-800 text-[10px] w-28 uppercase"
            />
          </div>
        </div>

        {/* Error Feedback Display */}
        {error && (
          <div className="bg-danger-red/10 border border-danger-red/30 p-3 text-danger-red text-center font-mono text-xs relative z-10 rounded">
            ⚠ {error}
          </div>
        )}

        {/* Mode Selectors */}
        <div className="flex gap-1 font-mono text-xs relative z-10">
          {(["create", "join"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setTab(m);
                setError(null);
              }}
              className={`flex-1 py-3 text-center font-bold tracking-widest uppercase transition-all duration-150 border cursor-pointer rounded-sm ${
                tab === m
                  ? "bg-brand-neon text-bg-darkest border-brand-neon shadow-[0_0_15px_rgba(93,202,165,0.15)]"
                  : "bg-transparent text-zinc-550 border-zinc-850 hover:border-zinc-700"
              }`}
            >
              {m === "create" ? "CREATE ROOM" : "JOIN ROOM"}
            </button>
          ))}
        </div>

        {/* Config Layout Block */}
        <div className="flex flex-col gap-6 relative z-10 font-mono">
          <div className="bg-zinc-900/40 border border-zinc-800 p-6 rounded-sm space-y-4 h-[145px] flex flex-col justify-start">
            <p className="text-xs text-zinc-400 leading-relaxed">
              {tab === "create" && "Host a cooperative sprint lobby for up to 3 interns. Progress through tickets, clear bugs, and bring down the Micromanager."}
              {tab === "join" && "Join an active mission by entering the 6-character squad code."}
            </p>

            {tab === "join" && (
              <div className="flex flex-col gap-2 pt-1">
                <label className="text-[9px] text-zinc-500 uppercase tracking-widest">TACTICAL SQUAD CODE</label>
                <input
                  type="text"
                  maxLength={6}
                  value={roomCodeInput}
                  onChange={(e) => setRoomCodeInput(e.target.value.toUpperCase())}
                  placeholder="XXXXXX"
                  className="w-full px-4 py-2 bg-bg-darkest border border-zinc-850 rounded-sm text-center text-lg font-bold tracking-widest text-brand-neon focus:outline-none focus:border-brand-neon transition-colors uppercase placeholder:text-zinc-905"
                />
              </div>
            )}
          </div>

          <div>
            {tab === "create" && (
              <button
                onClick={handleCreateMultiplayer}
                disabled={loading}
                className="w-full py-4 bg-brand-neon text-bg-darkest font-bold tracking-widest text-xs uppercase hover:bg-brand-neon/90 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed rounded-sm"
              >
                {loading ? "CREATING..." : "CREATE"}
              </button>
            )}

            {tab === "join" && (
              <button
                onClick={handleJoinMultiplayer}
                disabled={loading || roomCodeInput.length !== 6}
                className={`w-full py-4 font-bold tracking-widest text-xs uppercase transition-all rounded-sm disabled:opacity-50 disabled:cursor-not-allowed ${
                  roomCodeInput.length === 6
                    ? "bg-warning-amber text-bg-darkest hover:bg-warning-amber/90 active:scale-95 shadow-[0_0_15px_rgba(255,179,71,0.2)]"
                    : "bg-[#1A1A28] text-zinc-550 border border-zinc-850"
                }`}
              >
                {loading ? "JOINING..." : "JOIN"}
              </button>
            )}
          </div>
        </div>

        {/* Footer Connections Info */}
        <div className="border-t border-zinc-900 pt-4 flex justify-between items-center text-[10px] text-zinc-650 font-mono relative z-10">
          <span>MISSION LINK ESTABLISHED</span>
          <button
            onClick={() => router.push("/lobby")}
            className="hover:text-brand-neon transition-colors uppercase cursor-pointer"
          >
            &lt; BACK TO LOBBY
          </button>
        </div>
      </div>
    </main>
  );
}
