"use client";

import { useState } from "react";
import { motion } from "motion/react";
import AnimatedSprite from "@/components/character/AnimatedSprite";

export default function LobbyRegistryClient() {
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
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="max-w-5xl w-full mx-auto space-y-6"
    >
      <div className="border-b border-zinc-800 pb-4">
        <h1 className="font-mono text-3xl font-extrabold uppercase tracking-tighter text-white">
          Character Registry
        </h1>
        <p className="font-mono text-xs text-zinc-500 mt-1">
          Encyclopedia of Specialized Intern Disciples
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {classes.map((cls) => (
          <div
            key={cls.id}
            onMouseEnter={() => setHoveredClassId(cls.id)}
            onMouseLeave={() => setHoveredClassId(null)}
            className={`p-5 border bg-panel-dark relative overflow-hidden transition-all duration-200 ${
              cls.playable ? "border-zinc-800 hover:border-brand-neon/30" : "opacity-45 border-zinc-900 grayscale"
            }`}
          >
            {!cls.playable && (
              <div className="absolute top-2 right-2 px-2 py-0.5 bg-danger-red/10 text-[9px] text-danger-red font-bold border border-danger-red/30 font-mono">
                LOCKED V2
              </div>
            )}
            {cls.playable && (
              <div className="absolute top-2 right-2 px-2 py-0.5 bg-brand-neon/10 text-[9px] text-brand-neon font-bold border border-brand-neon/30 font-mono">
                PLAYABLE
              </div>
            )}

            {/* Character sprite visual wrapper */}
            <div className="h-32 mb-4 relative overflow-hidden bg-bg-darkest border border-zinc-800/60 flex items-center justify-center">

              {cls.playable ? (
                <AnimatedSprite classId={cls.id} alt={cls.name} size={96} isHovered={hoveredClassId === cls.id} />
              ) : (
                <div className="text-zinc-650 text-2xl select-none">🔒</div>
              )}
            </div>

            <h3 className="font-bold text-base text-white">{cls.name}</h3>
            <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mt-1">
              Core: {cls.core} • Element: {cls.element}
            </p>
            <p className="text-xs text-zinc-400 mt-3 font-mono leading-relaxed">
              {cls.desc}
            </p>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
