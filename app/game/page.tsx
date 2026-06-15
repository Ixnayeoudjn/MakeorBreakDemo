"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import Link from "next/link";

function GameDashboard() {
  const searchParams = useSearchParams();
  const code = searchParams.get("code") || "XXXXXX";
  const classId = searchParams.get("class") || "webdev";

  return (
    <main className="min-h-screen bg-workspace p-6 text-foreground space-y-6 flex flex-col">
      <header className="flex justify-between items-center border-b border-zinc-800 pb-4">
        <div>
          <h1 className="text-xl font-bold bg-gradient-to-r from-cyan-primary to-coral-primary bg-clip-text text-transparent">
            Make or Break: Matches
          </h1>
          <p className="text-xs text-zinc-500">Room: {code} • Role: {classId}</p>
        </div>
        <div className="flex gap-4">
          <Link href="/game/puzzle" className="px-4 py-2 bg-terminal border border-zinc-800 rounded hover:border-zinc-700 text-sm">
            Puzzle View
          </Link>
          <Link href="/game/boss" className="px-4 py-2 bg-terminal border border-zinc-800 rounded hover:border-zinc-700 text-sm">
            Boss Event
          </Link>
          <Link href="/results" className="px-4 py-2 bg-coral-primary text-workspace font-bold rounded text-sm">
            End Match
          </Link>
        </div>
      </header>

      <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Sprint / Boss Panel */}
        <div className="md:col-span-2 space-y-6">
          <div className="p-6 bg-terminal border border-zinc-800 rounded-xl space-y-4">
            <h2 className="font-bold text-lg">Sprint Progress</h2>
            <div className="w-full bg-workspace rounded-full h-4 overflow-hidden border border-zinc-700">
              <div className="bg-cyan-primary h-full rounded-full transition-all duration-500" style={{ width: "35%" }} />
            </div>
            <div className="flex justify-between text-xs text-zinc-400">
              <span>Sprint: 35%</span>
              <span>Goal: 100%</span>
            </div>
          </div>

          <div className="p-6 bg-terminal border border-zinc-800 rounded-xl space-y-4">
            <h2 className="font-bold text-lg text-coral-primary">Micromanager</h2>
            <div className="w-full bg-workspace rounded-full h-4 overflow-hidden border border-zinc-700">
              <div className="bg-coral-primary h-full rounded-full transition-all duration-500" style={{ width: "80%" }} />
            </div>
            <div className="flex justify-between text-xs text-zinc-400">
              <span>Boss HP: 80%</span>
              <span>Sub-Boss Alert: 50%</span>
            </div>
          </div>
        </div>

        {/* Player State Roster */}
        <div className="p-6 bg-terminal border border-zinc-800 rounded-xl space-y-4">
          <h2 className="font-bold text-lg">Team Roster</h2>
          <div className="space-y-3">
            <div className="flex justify-between items-center p-3 bg-workspace rounded border border-zinc-800">
              <div>
                <span className="font-bold text-sm">Intern #42 (You)</span>
                <p className="text-[10px] text-zinc-500">{classId}</p>
              </div>
              <div className="text-right">
                <span className="text-xs font-mono text-cyan-primary">HP: 100/100</span>
                <p className="text-[10px] text-zinc-400">AP: 3</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function GamePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-workspace flex items-center justify-center text-foreground">Loading dashboard...</div>}>
      <GameDashboard />
    </Suspense>
  );
}
