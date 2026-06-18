"use client";

import { useState } from "react";
import { motion } from "motion/react";
import AnimatedSprite from "@/components/character/AnimatedSprite";
import { Zap, Mountain, Snowflake, Waves, Sun, Orbit, Shield, Flame, Magnet } from "lucide-react";

export default function LobbyRegistryClient() {
  const [hoveredClassId, setHoveredClassId] = useState<string | null>(null);

  const getElementIcon = (element: string) => {
    const size = 12;
    switch (element.toLowerCase()) {
      case "lightning":
        return <Zap size={size} className="text-brand-neon" />;
      case "earth":
        return <Mountain size={size} className="text-warning-amber" />;
      case "ice":
        return <Snowflake size={size} className="text-accent-blue" />;
      case "sonic":
        return <Waves size={size} className="text-coral-primary" />;
      case "light":
        return <Sun size={size} className="text-yellow-400" />;
      case "gravity":
        return <Orbit size={size} className="text-purple-400" />;
      case "stability":
        return <Shield size={size} className="text-emerald-400" />;
      case "fire":
        return <Flame size={size} className="text-orange-500" />;
      case "metal":
        return <Magnet size={size} className="text-zinc-400" />;
      default:
        return null;
    }
  };

  const classes = [
    { id: "webdev", name: "Web Dev Intern", core: "Builders", desc: "Debug code syntax & databases", playable: true, element: "Lightning" },
    { id: "pm", name: "PM Intern", core: "Strategists", desc: "Manage turn timers & block scope creep", playable: true, element: "Earth" },
    { id: "qa", name: "QA Intern", core: "Enforcers", desc: "Find edge cases & write assertions", playable: true, element: "Ice" },
    { id: "mobile", name: "Mobile Dev Intern", core: "Builders", desc: "Fix touch interactions & mobile layout", playable: false, element: "Sonic" },
    { id: "design", name: "Design Intern", core: "Builders", desc: "Correct layout inconsistencies", playable: false, element: "Light" },
    { id: "po", name: "Product Owner Intern", core: "Strategists", desc: "Rank user stories by business priority", playable: false, element: "Gravity" },
    { id: "operations", name: "Operations Intern", core: "Strategists", desc: "Hardware stabilization. Hardens system defenses and prevents \"RUNTIME_EXCEPTIONS\" from wiping the squad.", playable: false, element: "Stability" },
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

      <div className="space-y-10">
        {[
          { name: "Builders", desc: "Architects of reality", color: "text-brand-neon" },
          { name: "Strategists", desc: "Masters of the timeline", color: "text-warning-amber" },
          { name: "Enforcers", desc: "Guardians of quality, sales, and marketing", color: "text-danger-red" }
        ].map((core) => {
          const coreClasses = classes.filter(cls => cls.core === core.name);
          return (
            <div key={core.name} className="space-y-4">
              <div className="border-b border-zinc-800 pb-2 font-mono">
                <h2 className={`text-lg font-bold uppercase tracking-wider ${core.color}`}>
                  {core.name}
                </h2>
                <p className="text-[10px] text-zinc-550 mt-0.5">{core.desc}</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {coreClasses.map((cls) => (
                  <div
                    key={cls.id}
                    onMouseEnter={() => setHoveredClassId(cls.id)}
                    onMouseLeave={() => setHoveredClassId(null)}
                    className={`p-5 border bg-panel-dark relative overflow-hidden transition-all duration-200 ${
                      cls.playable ? "border-zinc-800 hover:border-brand-neon/30" : "opacity-45 border-zinc-900 grayscale"
                    }`}
                  >
                    {/* Character sprite visual wrapper */}
                    <div className="h-32 mb-4 relative overflow-hidden bg-bg-darkest border border-zinc-800/60 flex items-center justify-center">

                      {cls.playable ? (
                        <AnimatedSprite classId={cls.id} alt={cls.name} size={96} isHovered={hoveredClassId === cls.id} />
                      ) : (
                        <div className="text-zinc-650 text-2xl select-none">🔒</div>
                      )}
                    </div>

                    <h3 className="font-bold text-base text-white">{cls.name}</h3>
                    <p className="text-[10px] font-mono text-zinc-550 uppercase tracking-widest mt-1 flex items-center gap-1.5">
                      Core: {cls.core} • <span className="flex items-center gap-1">Element: {getElementIcon(cls.element)}{cls.element}</span>
                    </p>
                    <p className="text-xs text-zinc-400 mt-3 font-mono leading-relaxed">
                      {cls.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
