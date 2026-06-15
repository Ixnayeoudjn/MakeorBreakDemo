"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LobbyPage() {
  const router = useRouter();
  const [roomCode, setRoomCode] = useState("");

  const handleCreateRoom = () => {
    // Generate a random 6-character room code
    const newCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    router.push(`/select?code=${newCode}&host=true`);
  };

  const handleJoinRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (roomCode.length !== 6) return;
    router.push(`/select?code=${roomCode.toUpperCase()}`);
  };

  return (
    <main className="min-h-screen bg-workspace flex items-center justify-center p-6 text-foreground">
      <div className="w-full max-w-lg bg-terminal border border-zinc-800 rounded-xl p-8 shadow-xl space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-amber-primary to-coral-primary bg-clip-text text-transparent">
            Game Lobby
          </h2>
          <p className="text-sm text-zinc-400">
            Create a new game room or join an existing session.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
          {/* Create Room Option */}
          <div className="flex flex-col justify-between p-6 bg-workspace border border-zinc-800 rounded-lg space-y-4">
            <div className="space-y-2">
              <h3 className="font-bold text-lg text-cyan-primary">Host a Match</h3>
              <p className="text-xs text-zinc-500">Start a new lobby and invite team members.</p>
            </div>
            <button
              onClick={handleCreateRoom}
              className="w-full py-3 bg-cyan-primary text-workspace font-bold rounded-lg hover:bg-cyan-light transition-all duration-300 shadow-md shadow-cyan-primary/10"
            >
              Create Room
            </button>
          </div>

          {/* Join Room Option */}
          <div className="flex flex-col justify-between p-6 bg-workspace border border-zinc-800 rounded-lg space-y-4">
            <div className="space-y-2">
              <h3 className="font-bold text-lg text-amber-primary">Join Room</h3>
              <p className="text-xs text-zinc-500">Enter a 6-character room code from your host.</p>
            </div>
            <form onSubmit={handleJoinRoom} className="space-y-2">
              <input
                type="text"
                maxLength={6}
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                className="w-full px-3 py-2 bg-terminal border border-zinc-700 rounded-md text-foreground focus:outline-none focus:border-amber-primary transition-colors text-center font-mono tracking-widest text-lg"
                placeholder="XXXXXX"
              />
              <button
                type="submit"
                disabled={roomCode.length !== 6}
                className="w-full py-2 bg-amber-primary text-workspace font-bold rounded-lg hover:bg-amber-light transition-all duration-300 disabled:opacity-50"
              >
                Join
              </button>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}
