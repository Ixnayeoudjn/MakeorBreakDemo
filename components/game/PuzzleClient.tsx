"use client";

import Link from "next/link";

export default function PuzzleClient() {
  return (
    <main className="min-h-screen bg-workspace p-6 text-foreground flex flex-col justify-between">
      <header className="flex justify-between items-center border-b border-zinc-800 pb-4">
        <div>
          <h1 className="text-xl font-bold">Active Ticket Puzzle</h1>
          <p className="text-xs text-zinc-500">Solve the ticket to advance sprint progress.</p>
        </div>
        <Link href="/game" className="px-4 py-2 bg-terminal border border-zinc-800 rounded hover:border-zinc-700 text-sm">
          Back to Dashboard
        </Link>
      </header>

      <div className="max-w-2xl mx-auto w-full bg-terminal border border-zinc-800 rounded-xl p-8 shadow-lg space-y-6 my-auto">
        <div className="flex justify-between items-center">
          <span className="text-xs font-bold text-amber-primary uppercase tracking-widest px-2 py-0.5 bg-amber-primary/10 rounded">
            Level 1: Tutorial
          </span>
          <span className="text-sm font-mono text-zinc-400">Timer: 90s</span>
        </div>

        <div className="space-y-4">
          <h2 className="text-lg font-bold">Debug Broken Code Syntax</h2>
          <div className="p-4 bg-workspace rounded-lg border border-zinc-700 font-mono text-sm overflow-x-auto text-zinc-300">
            <code>{"export default function Button({ label }) {\n  return (\n    <button className=\"btn\">\n      {/* Syntax Error here */}\n      {label\n    </button>\n  );\n}"}</code>
          </div>
        </div>

        <div className="flex justify-between items-center pt-4 border-t border-zinc-800">
          <button className="px-4 py-2 bg-workspace hover:bg-zinc-800 border border-zinc-700 rounded text-sm text-zinc-300">
            Use Clue (1 AP)
          </button>
          <button className="px-6 py-2 bg-cyan-primary text-workspace font-bold rounded hover:bg-cyan-light transition-all duration-300">
            Submit Solution
          </button>
        </div>
      </div>

      <footer className="text-center text-xs text-zinc-650 mt-6">
        MAKE Guild Intern Trials v1.0
      </footer>
    </main>
  );
}
