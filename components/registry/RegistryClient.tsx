"use client";

import { useState } from "react";
import Link from "next/link";
import AnimatedSprite from "@/components/character/AnimatedSprite";

export default function RegistryClient() {
  const [hoveredClassId, setHoveredClassId] = useState<string | null>(null);
  const classes = [
    { id: "webdev", name: "Web Dev Intern", core: "Builders", desc: "Debug code syntax & databases", playable: true, element: "Lightning" },
    { id: "pm", name: "PM Intern", core: "Strategists", desc: "Manage turn timers & block scope creep", playable: true, element: "Earth" },
    { id: "qa", name: "QA Intern", core: "Enforcers", desc: "Find edge cases & write assertions", playable: true, element: "Ice" },
    { id: "mobile", name: "Mobile Dev Intern", core: "Builders", desc: "Fix touch interactions & mobile layout", playable: false, element: "Sonic" },
    { id: "design", name: "Design Intern", core: "Builders", desc: "Correct layout inconsistencies", playable: false, element: "Light" },
    { id: "po", name: "Product Owner Intern", core: "Strategists", desc: "Rank user stories by business priority", playable: false, element: "Gravity" },
    { id: "operations", name: "Operations Intern", core: "Enforcers", desc: "Hardware stabilization. Hardens system defenses and prevents \"RUNTIME_EXCEPTIONS\" from wiping the squad.", playable: false, element: "Stability" },
    { id: "devops", name: "DevOps Intern", core: "Enforcers", desc: "Identify failing pipeline nodes & fix", playable: false, element: "Fire" },
    { id: "bizdev", name: "Biz Dev Intern", core: "Enforcers", desc: "Synthesize market research insights", playable: false, element: "Metal" },
  ];

  return (
    <main className="min-h-screen bg-workspace p-6 text-foreground">
      <div className="max-w-5xl mx-auto space-y-8">
        <header className="flex justify-between items-center border-b border-zinc-800 pb-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-cyan-primary via-amber-primary to-coral-primary bg-clip-text text-transparent">
              Character Registry
            </h1>
            <p className="text-sm text-zinc-400">Encyclopedia of the MAKE Guild disciplines.</p>
          </div>
          <Link href="/" className="px-4 py-2 bg-terminal border border-zinc-800 rounded hover:border-zinc-700 text-sm font-mono">
            Back to Home
          </Link>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {classes.map((cls) => (
            <div
              key={cls.id}
              onMouseEnter={() => setHoveredClassId(cls.id)}
              onMouseLeave={() => setHoveredClassId(null)}
              className={`p-6 border rounded-xl bg-terminal relative overflow-hidden transition-all ${
                cls.playable ? "border-zinc-800 hover:border-zinc-700" : "opacity-40 border-zinc-850"
              }`}
            >
              {!cls.playable && (
                <div className="absolute top-2 right-2 px-2 py-0.5 bg-zinc-800 text-[10px] text-zinc-400 font-bold rounded font-mono">
                  [V 2] LOCKED
                </div>
              )}
              
              {/* Character sprite visual wrapper */}
              <div className="h-32 mb-4 relative overflow-hidden bg-bg-darkest rounded-lg border border-zinc-800/60 flex items-center justify-center">

                {cls.playable ? (
                  <AnimatedSprite classId={cls.id} alt={cls.name} size={96} isHovered={hoveredClassId === cls.id} />
                ) : (
                  <div className="text-zinc-650 text-3xl select-none">🔒</div>
                )}
              </div>

              <h3 className="font-bold text-lg">{cls.name}</h3>
              <p className="text-xs text-zinc-500 mb-2 font-mono">{cls.core} • {cls.element}</p>
              <p className="text-sm text-zinc-405 font-mono leading-relaxed">{cls.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
