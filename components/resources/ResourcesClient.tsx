"use client";

import Link from "next/link";

export default function ResourcesClient() {
  return (
    <main className="min-h-screen bg-workspace p-6 text-foreground">
      <div className="max-w-4xl mx-auto space-y-8">
        <header className="flex justify-between items-center border-b border-zinc-800 pb-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">Knowledge Resource Center</h1>
            <p className="text-sm text-zinc-400">Master the SDLC concepts and tools.</p>
          </div>
          <Link href="/" className="px-4 py-2 bg-terminal border border-zinc-800 rounded hover:border-zinc-700 text-sm">
            Back to Home
          </Link>
        </header>

        <div className="bg-terminal border border-zinc-800 rounded-xl p-8 space-y-6">
          <div className="space-y-2">
            <h2 className="text-xl font-bold text-cyan-primary">Software Development Life Cycle (SDLC)</h2>
            <p className="text-sm text-zinc-400">
              The SDLC is a structured process used by software engineering teams to design, develop, test, and deploy high-quality software.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-zinc-800">
            <div className="space-y-2">
              <h3 className="font-bold text-amber-primary">Scope Creep</h3>
              <p className="text-xs text-zinc-500">
                Scope creep occurs when new features or requirements are added to a project without proper control, extending timelines and threatening delivery.
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="font-bold text-coral-primary">Deployment</h3>
              <p className="text-xs text-zinc-500">
                Deployment is the process of pushing finalized code changes into production environments where actual users can access them.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
