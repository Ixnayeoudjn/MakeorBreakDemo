"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";

function AnimatedGrid() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {/* Grid */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `linear-gradient(rgba(91,255,181,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(91,255,181,0.035) 1px, transparent 1px)`,
          backgroundSize: "48px 48px",
        }}
      />
      {/* Moving scanline */}
      <motion.div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          height: 2,
          background:
            "linear-gradient(90deg, transparent 0%, rgba(91,255,181,0.12) 30%, rgba(91,255,181,0.25) 50%, rgba(91,255,181,0.12) 70%, transparent 100%)",
        }}
        animate={{ top: ["-2%", "102%"] }}
        transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
      />
      {/* CRT vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(0,0,0,0.75) 100%)",
        }}
      />
      {/* Scanline texture */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.12) 2px, rgba(0,0,0,0.12) 4px)",
          opacity: 0.6,
        }}
      />
    </div>
  );
}

export default function RoomClient() {
  const router = useRouter();
  const [roomCode, setRoomCode] = useState("");
  const [tab, setTab] = useState<"create" | "join">("create");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreateRoom = async () => {
    try {
      setLoading(true);
      setError(null);

      // In V1 lobby, we retrieve the display name or assign a random operator ID
      const hostId = crypto.randomUUID();
      const res = await fetch("/api/room/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hostId, theme: "Broken Build Floor" }),
      });

      if (!res.ok) {
        throw new Error(await res.text() || "Failed to initialize room session");
      }

      const data = await res.json();
      router.push(`/select?code=${data.room.code}&host=true`);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Error creating room");
    } finally {
      setLoading(false);
    }
  };

  const handleJoinRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (roomCode.length !== 6) return;

    try {
      setLoading(true);
      setError(null);

      // Verify if the room exists in our database before letting them select a character
      const uppercaseCode = roomCode.toUpperCase();
      const res = await fetch(`/api/room/${uppercaseCode}`);
      
      if (!res.ok) {
        if (res.status === 404) {
          throw new Error("Lobby session not found. Please verify the code.");
        }
        throw new Error(await res.text() || "Failed to search for session");
      }

      router.push(`/select?code=${uppercaseCode}`);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Error joining room");
    } finally {
      setLoading(false);
    }
  };


  return (
    <main
      className="relative min-h-screen flex items-center justify-center p-6 bg-bg-darkest"
    >
      <AnimatedGrid />

      <div className="relative z-10 w-full max-w-xl bg-bg-darkest border border-brand-neon/30 rounded-lg p-8 shadow-[0_0_60px_rgba(93,202,165,0.12)] flex flex-col gap-6">
        <div className="absolute inset-0 pointer-events-none bg-repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.15) 2px, rgba(0,0,0,0.15) 4px) opacity-25" />

        <div className="text-center space-y-2 relative">
          <h2 className="text-3xl font-bold tracking-tight text-[#E8E8F0] font-display uppercase">
            ROOM CONFIGURATION
          </h2>
          <p className="text-xs text-[#8A8A9A] font-mono">
            STAGING_SERVER_04 // REGION: US-EAST-GLITCH
          </p>
        </div>

        {/* Error Feedback Display */}
        {error && (
          <div className="bg-danger-red/10 border border-danger-red/30 p-3 text-danger-red text-center font-mono text-xs relative z-10">
            ⚠ {error}
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-1 relative z-10 font-mono">
          {(["create", "join"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              disabled={loading}
              className={`flex-1 py-2 text-center text-xs font-bold tracking-widest uppercase transition-all duration-150 border cursor-pointer ${
                tab === t
                  ? "bg-brand-neon text-bg-darkest border-brand-neon"
                  : "bg-transparent text-zinc-550 border-brand-neon/15"
              }`}
            >
              {t === "create" ? "HOST A MATCH" : "JOIN SESSION"}
            </button>
          ))}
        </div>

        <div className="relative z-10 pt-2">
          {tab === "create" ? (
            <div className="space-y-4">
              <p className="text-sm text-[#8A8A9A] font-mono text-center leading-relaxed">
                Initialize a new lobby instance. You will serve as the host operator.
              </p>
              <button
                onClick={handleCreateRoom}
                disabled={loading}
                className="w-full py-3 bg-brand-neon text-bg-darkest font-bold font-mono tracking-widest text-xs uppercase hover:bg-brand-neon/90 transition-all shadow-[0_0_15px_rgba(93,202,165,0.25)] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "INITIALIZING..." : "DEPLOY NEW INSTANCE"}
              </button>
            </div>
          ) : (
            <form onSubmit={handleJoinRoom} className="space-y-4 font-mono">
              <p className="text-sm text-[#8A8A9A] text-center leading-relaxed">
                Enter the 6-character session code generated by the host.
              </p>
              <div className="flex flex-col gap-2">
                <input
                  type="text"
                  maxLength={6}
                  value={roomCode}
                  onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                  disabled={loading}
                  className="w-full px-4 py-3 bg-bg-darkest border border-brand-neon/25 rounded-sm text-center text-xl font-bold tracking-widest text-brand-neon focus:outline-none focus:border-brand-neon focus:ring-0 transition-colors uppercase placeholder:text-brand-neon/20"
                  placeholder="XXXXXX"
                />
              </div>
              <button
                type="submit"
                disabled={roomCode.length !== 6 || loading}
                className={`w-full py-3 font-bold text-xs tracking-widest uppercase transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed ${
                  roomCode.length === 6 ? "bg-warning-amber text-bg-darkest shadow-[0_0_15px_rgba(255,179,71,0.25)]" : "bg-[#1A1A28] text-zinc-550"
                }`}
              >
                {loading ? "CONNECTING..." : "CONNECT TO LOBBY"}
              </button>
            </form>
          )}
        </div>

        <div className="border-t border-zinc-900 pt-4 flex justify-between items-center text-[10px] text-[#5A5A6A] font-mono relative z-10">
          <span>SECURED CONNECTION</span>
          <button
            onClick={() => router.push("/lobby")}
            className="hover:text-brand-neon transition-colors"
          >
            &lt; RETURN TO HUB
          </button>
        </div>
      </div>
    </main>

  );
}
