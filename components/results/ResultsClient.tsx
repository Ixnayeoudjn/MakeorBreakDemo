"use client";

import Link from "next/link";

export default function ResultsClient() {
  return (
    <main className="min-h-screen bg-workspace p-6 text-foreground flex flex-col justify-between">
      <div className="max-w-2xl mx-auto w-full bg-terminal border border-zinc-800 rounded-xl p-8 shadow-lg text-center space-y-8 my-auto">
        <span className="text-xs font-bold text-cyan-primary uppercase tracking-widest px-3 py-1 bg-cyan-primary/10 rounded-full border border-cyan-primary/20">
          Trial Complete
        </span>

        <h2 className="text-4xl font-extrabold text-cyan-primary">DEPLOYMENT SUCCESSFUL</h2>
        <p className="text-sm text-zinc-400">
          Congratulations! The interns have defeated the Micromanager and successfully deployed the sprint backlog.
        </p>

        <div className="border-t border-b border-zinc-800 py-6 space-y-4 text-left">
          <h3 className="font-bold text-lg text-zinc-200">Team Performance</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="p-3 bg-workspace rounded border border-zinc-800">
              <span className="text-zinc-500">Tickets Solved</span>
              <p className="text-xl font-bold text-cyan-primary">12</p>
            </div>
            <div className="p-3 bg-workspace rounded border border-zinc-800">
              <span className="text-zinc-500">Bugs Cleared</span>
              <p className="text-xl font-bold text-amber-primary">8</p>
            </div>
            <div className="p-3 bg-workspace rounded border border-zinc-800">
              <span className="text-zinc-500">Cards Cast</span>
              <p className="text-xl font-bold text-coral-primary">18</p>
            </div>
            <div className="p-3 bg-workspace rounded border border-zinc-800">
              <span className="text-zinc-500">Time Elapsed</span>
              <p className="text-xl font-bold text-zinc-200">24m 42s</p>
            </div>
          </div>
        </div>

        <div className="flex justify-center gap-4">
          <Link href="/lobby" className="px-6 py-3 bg-cyan-primary text-workspace font-bold rounded hover:bg-cyan-light transition-all duration-300">
            Play Again
          </Link>
          <Link href="/" className="px-6 py-3 bg-workspace border border-zinc-700 hover:border-zinc-500 text-sm font-semibold rounded text-zinc-300">
            Back to Home
          </Link>
        </div>
      </div>

      <footer className="text-center text-xs text-zinc-650 mt-6">
        MAKE Guild Intern Trials v1.0
      </footer>
    </main>
  );
}
