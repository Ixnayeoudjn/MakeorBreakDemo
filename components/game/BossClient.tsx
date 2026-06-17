"use client";

import Link from "next/link";

export default function BossClient() {
  return (
    <main className="min-h-screen bg-workspace p-6 text-foreground flex flex-col justify-between">
      <header className="flex justify-between items-center border-b border-zinc-800 pb-4">
        <div>
          <h1 className="text-xl font-bold text-coral-primary">Boss Encounter</h1>
          <p className="text-xs text-zinc-500">Defeat the Micromanager to deploy successfully!</p>
        </div>
        <Link href="/game" className="px-4 py-2 bg-terminal border border-zinc-800 rounded hover:border-zinc-700 text-sm">
          Back to Dashboard
        </Link>
      </header>

      <div className="max-w-3xl mx-auto w-full bg-terminal border border-zinc-800 rounded-xl p-8 shadow-lg text-center space-y-6 my-auto">
        <span className="text-xs font-bold text-coral-primary uppercase tracking-widest px-3 py-1 bg-coral-primary/10 rounded-full border border-coral-primary/20">
          90% Final Boss Event
        </span>

        <h2 className="text-3xl font-extrabold text-zinc-100">THE MICROMANAGER</h2>
        
        {/* Boss HP Bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-zinc-405">
            <span>Critical Moral Threat</span>
            <span className="font-mono text-coral-primary">Boss HP: 95%</span>
          </div>
          <div className="w-full bg-workspace rounded-full h-6 overflow-hidden border border-zinc-700 p-0.5">
            <div className="bg-coral-primary h-full rounded-full transition-all duration-500" style={{ width: "95%" }} />
          </div>
        </div>

        <p className="text-sm text-zinc-400 max-w-md mx-auto">
          The Micromanager is breathing down your neck. Glitches, blur overlays, and button lockouts are active. Work together to resolve the ticket!
        </p>

        <div className="flex justify-center gap-4">
          <button className="px-6 py-3 bg-coral-primary text-workspace font-bold rounded hover:bg-coral-light transition-all duration-300">
            Attack Defense Layer (2 AP)
          </button>
          <button className="px-6 py-3 bg-terminal border border-zinc-700 rounded hover:border-zinc-500 text-sm font-semibold">
            Use Skill Card
          </button>
        </div>
      </div>

      <footer className="text-center text-xs text-zinc-650 mt-6">
        MAKE Guild Intern Trials v1.0
      </footer>
    </main>
  );
}
