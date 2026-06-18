"use client";

import MatchTopBar from "./MatchTopBar";
import PlayerPanel from "./PlayerPanel";
import TeamPanel from "./TeamPanel";
import EventLogPanel from "./EventLogPanel";
import { AlertTriangle, Lightbulb } from "lucide-react";
import { ClassId } from "@/lib/game/characters";
import { Button } from "@/components/ui/Button";

interface GameClientProps {
  code: string;
  classId: string;
}

export default function GameClient({ code, classId }: GameClientProps) {
  return (
    <div className="min-h-screen bg-[#0c0c0e] text-zinc-100 font-sans overflow-hidden crt-flicker selection:bg-cyan-primary selection:text-workspace relative">
      <div className="scanline-overlay"></div>
      
      {/* HUD: Top Bar */}
      <MatchTopBar code={code} />

      {/* Main Interface: Multi-Panel */}
      {/* top-[104px] accounts for top bar height, bottom-32 accounts for event log height */}
      <main className="fixed inset-0 top-[104px] bottom-32 flex gap-4 p-4 overflow-hidden bg-[#0c0c0e]">
        
        {/* HUD: Left Panel */}
        <PlayerPanel classId={classId as ClassId} />

        {/* Center Panel: Task / Puzzle Area */}
        <section className="flex-grow bg-panel-dark border border-zinc-800 rounded-sm flex flex-col overflow-hidden relative">
          
          {/* Ticket Header */}
          <div className="p-4 border-b border-zinc-800 bg-bg-darkest">
            <div className="flex items-center gap-4 mb-2">
              <span className="bg-coral-primary text-workspace px-2.5 py-1.5 font-bold uppercase text-[9px] rounded-sm">CRITICAL</span>
              <h3 className="font-bold text-lg text-zinc-100">Ticket #12 — API endpoint returning 404</h3>
            </div>
            <p className="font-mono text-xs text-zinc-500 italic">&quot;The Sprint Board has mutated. Scope creep is spreading.&quot;</p>
          </div>

          {/* Puzzle Zone Placeholder */}
          <div className="flex-grow p-8 flex flex-col items-center justify-center relative">
            
            {/* Glitch Anomaly Overlay Example */}
            <div className="absolute inset-0 bg-bg-darkest/60 backdrop-blur-[2px] z-20 flex items-center justify-center pointer-events-none">
              <div className="border border-coral-primary p-6 bg-bg-darkest text-center flex flex-col items-center gap-4 animate-pulse">
                <AlertTriangle className="text-coral-primary w-10 h-10" />
                <div className="space-y-1">
                  <h4 className="font-mono text-coral-primary font-bold glitch-text text-lg">ANOMALY DETECTED</h4>
                  <p className="font-mono text-coral-primary/80 text-[10px] max-w-xs">Render pipeline corrupted. Visual integrity compromised.</p>
                </div>
              </div>
            </div>

            {/* Code Block (Simulated) */}
            <div className="w-full max-w-2xl bg-bg-darkest border border-zinc-855 p-6 font-mono text-sm text-zinc-300 relative shadow-2xl rounded-sm">
              <div className="flex gap-2 mb-4 border-b border-zinc-855 pb-2">
                <div className="w-3 h-3 rounded-full bg-coral-primary/50"></div>
                <div className="w-3 h-3 rounded-full bg-amber-primary/50"></div>
                <div className="w-3 h-3 rounded-full bg-cyan-primary/50"></div>
              </div>
              <pre className="overflow-x-auto">
<span className="text-amber-primary">export default async function</span> <span className="text-cyan-primary">Component</span>{`({ params }) {`}
  <span className="text-zinc-500">{`// FATAL: Unable to resolve route`}</span>
  <span className="text-amber-primary">const</span> data = <span className="text-coral-primary font-bold">await fetch</span>(<span className="bg-coral-primary/20 text-coral-primary">{`\`/api/v1/user/\${params.id}\``}</span>);
  
  <span className="text-amber-primary">if</span> (!data.ok) {`{`}
    <span className="text-zinc-500">{`// TODO: Add error boundary here`}</span>
    <span className="text-coral-primary underline decoration-wavy">throw new Error(&quot;404_NOT_FOUND&quot;);</span>
  {`}`}

  <span className="text-amber-primary">return</span> (
    {`<div>{data.user.name}</div>`}
  );
{`}`}
              </pre>
            </div>
          </div>

          {/* Interaction Bar */}
          <div className="p-6 bg-bg-darkest border-t border-zinc-800 flex items-center gap-4 justify-between z-30">
            <div className="flex gap-4">
              <Button variant="primary" className="px-8 py-3 text-sm uppercase tracking-wide bloom-cyan cursor-pointer">
                Submit
              </Button>
              <Button variant="terminal" className="px-6 py-3 text-sm uppercase tracking-wide flex items-center gap-2 border-cyan-primary/40 text-cyan-primary hover:bg-cyan-primary/10 cursor-pointer">
                <Lightbulb className="w-4 h-4" />
                Clue (1 AP)
              </Button>
            </div>
            <div className="flex items-center gap-2 text-zinc-500 font-mono text-[10px]">
              Resolve the endpoint mismatch to push commit
            </div>
          </div>
        </section>

        {/* HUD: Right Panel */}
        <TeamPanel />

      </main>

      {/* HUD: Bottom Panel */}
      <EventLogPanel />
      
    </div>
  );
}
