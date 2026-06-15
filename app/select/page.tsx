"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useState, Suspense } from "react";

function SelectContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const code = searchParams.get("code") || "UNKNOWN";
  const [selectedClass, setSelectedClass] = useState<string | null>(null);

  const classes = [
    { id: "webdev", name: "Web Dev Intern", core: "Builders", desc: "Debug code syntax & databases", playable: true, element: "Lightning" },
    { id: "pm", name: "PM Intern", core: "Strategists", desc: "Manage turn timers & block scope creep", playable: true, element: "Earth" },
    { id: "qa", name: "QA Intern", core: "Enforcers", desc: "Find edge cases & write assertions", playable: true, element: "Ice" },
    { id: "mobile", name: "Mobile Dev Intern", core: "Builders", desc: "Fix touch interactions & mobile layout", playable: false, element: "Sonic" },
    { id: "design", name: "Design Intern", core: "Builders", desc: "Correct layout inconsistencies", playable: false, element: "Light" },
  ];

  const handleStartGame = () => {
    if (!selectedClass) return;
    router.push(`/game?code=${code}&class=${selectedClass}`);
  };

  return (
    <main className="min-h-screen bg-workspace p-6 text-foreground">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-extrabold tracking-tight">Select Your Role</h2>
          <p className="text-zinc-400">Room Code: <span className="font-mono text-cyan-primary font-bold">{code}</span></p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {classes.map((cls) => (
            <div
              key={cls.id}
              onClick={() => cls.playable && setSelectedClass(cls.id)}
              className={`p-6 border rounded-xl transition-all duration-300 relative overflow-hidden ${
                cls.playable
                  ? "cursor-pointer hover:border-cyan-primary/50 bg-terminal"
                  : "opacity-55 cursor-not-allowed bg-zinc-900 border-zinc-800"
              } ${selectedClass === cls.id ? "border-cyan-primary ring-2 ring-cyan-primary/20" : "border-zinc-800"}`}
            >
              {!cls.playable && (
                <div className="absolute top-2 right-2 px-2 py-0.5 bg-zinc-800 text-[10px] text-zinc-400 font-bold rounded">
                  [V 2] LOCKED
                </div>
              )}
              <h3 className="font-bold text-lg">{cls.name}</h3>
              <p className="text-xs text-zinc-500 mb-2">{cls.core} • {cls.element}</p>
              <p className="text-sm text-zinc-400">{cls.desc}</p>
            </div>
          ))}
        </div>

        <div className="flex justify-center pt-8">
          <button
            onClick={handleStartGame}
            disabled={!selectedClass}
            className="px-8 py-3 bg-cyan-primary text-workspace font-bold rounded-lg hover:bg-cyan-light transition-all duration-300 disabled:opacity-50"
          >
            Lock In & Ready
          </button>
        </div>
      </div>
    </main>
  );
}

export default function SelectPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-workspace flex items-center justify-center text-foreground">Loading...</div>}>
      <SelectContent />
    </Suspense>
  );
}
