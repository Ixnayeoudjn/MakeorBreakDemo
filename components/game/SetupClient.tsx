"use client";

import { useRouter } from "next/navigation";
import Image from "next/image";
import { classes } from "@/lib/game/characters";
import { AnimatedGrid } from "../ui/AnimateGrid";

import { useRoom } from "@/hooks/useRoom";

interface SetupClientProps {
  code: string;
  classId: string;
}

export default function SetupClient({ code, classId }: SetupClientProps) {
  const router = useRouter();
  
  // Call useRoom to fetch active players list dynamically from database
  const { players, isLoading } = useRoom(code);

  // Map class ID to class details
  const selectedClass = classes.find((c) => c.id === classId);


  // Helper function to get element color styling
  const getElementColor = (core: string) => {
    switch (core) {
      case "Builders":
        return { bg: "bg-cyan-light", text: "text-cyan-primary" };
      case "Strategists":
        return { bg: "bg-amber-light", text: "text-amber-primary" };
      case "Enforcers":
        return { bg: "bg-coral-light", text: "text-coral-primary" };
      default:
        return { bg: "bg-zinc-800", text: "text-zinc-400" };
    }
  };

  const handleStartGame = () => {
    if (!selectedClass) return;
    router.push(`/game?code=${code}&class=${selectedClass.id}`);
  };

  return (
    <main className="grow flex flex-col md:flex-row bg-[#0c0c0e] relative overflow-hidden min-h-screen">
      <AnimatedGrid />
      {/* Main Content Canvas */}
      <div className="grow p-8 md:p-12 flex flex-col gap-8">
        {/* Breadcrumbs / Session Info */}
        <div className="flex justify-between items-end border-b border-zinc-800 pb-4">
          <div>
            <h2 className="text-2xl font-bold text-brand-neon uppercase tracking-tight">
              PRE-GAME_LOBBY
            </h2>
            <p className="font-mono text-xs text-zinc-500 mt-1">
              SESSION_ID: {code}
            </p>
          </div>
          <div className="flex gap-3">
            <div className="bg-panel-dark px-3 py-2 border border-zinc-800 flex items-center gap-2">
              <div className="w-2 h-2 bg-brand-neon animate-pulse rounded-full"></div>
              <span className="font-mono text-xs text-brand-neon uppercase">SERVER_STABLE</span>
            </div>
          </div>
        </div>

        {/* Bento Layout Setup */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Zone Briefing Card (Large) */}
          <section className="lg:col-span-7 bg-panel-dark border-2 border-zinc-800 relative overflow-hidden">
            <div className="p-8 relative z-20 h-full flex flex-col">
              <div className="mb-6">
                <span className="font-mono text-xs bg-danger-red text-white px-2 py-1 uppercase tracking-widest inline-block">
                  DEPLOYMENT_SITE
                </span>
                <h3 className="text-2xl font-bold text-brand-neon mt-3 uppercase tracking-tight">
                  Zone 1: The Broken Build Floor
                </h3>
              </div>

              <div className="grow">
                <div className="aspect-video bg-bg-darkest border border-zinc-800 mb-6 relative overflow-hidden group rounded">
                  <Image
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuB_my99UJQn859jfaNPQYUDKlQ9Nu-D5-LajidGR5Ub9YBCe-AAr948fmupLfP3Q0yfgAB8f-mr5LmnbBqFWz3OUl5q4pnLt3BlMqZ14W0tWmgL9tZFQrq3Q2JfAktUKUm593KFUDfanx0utiFLZxODdnSuMr5ObdQ1Wzoha6U1133J-gc3qd6wUloo5CpWIjUJnhnsnr-z9J2UaL5mUw8e8l-tvXXT3Omyxt3wCziX6A6GCckU5Bp9NLwmpRIsoeytf5ff8bQKon8"
                    alt="Deployment site"
                    loading="eager"
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover opacity-60 group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-bg-darkest to-transparent"></div>
                  <div className="absolute bottom-4 left-4">
                    <p className="font-mono text-xs text-brand-neon uppercase tracking-wider bg-bg-darkest/80 p-2 border border-zinc-800">
                      SIGNAL_STRENGTH: 42%
                    </p>
                  </div>
                </div>

                <p className="font-mono text-sm text-zinc-400 max-w-xl leading-relaxed italic">
                  A dark, cinematic view of a futuristic server room with tangled neon green fiber optic cables
                  resembling overgrown vines. The atmosphere is thick with industrial fog and flickering emergency
                  lights. Skeletal server racks are partially dismantled, emitting sparks.
                </p>
              </div>

              <div className="mt-8 flex gap-8">
                <div className="flex flex-col">
                  <span className="font-mono text-xs text-zinc-500 uppercase tracking-widest">
                    THREAT_LEVEL
                  </span>
                  <span className="text-xl uppercase font-bold text-brand-neon mt-1">easy</span>
                </div>
                <div className="flex flex-col">
                  <span className="font-mono text-xs text-zinc-500 uppercase tracking-widest">
                    EST_COMPLETION
                  </span>
                  <span className="text-xl uppercase font-bold text-warning-amber mt-1">1_minute_30_seconds</span>
                </div>
              </div>
            </div>
          </section>

          {/* Roster Summary (Side) */}
          <section className="lg:col-span-5 flex flex-col gap-4">
            <div className="bg-panel-dark border-2 border-zinc-800 p-6 grow">
              <div className="flex justify-between items-center mb-6">
                <span className="font-mono text-xs text-brand-neon uppercase tracking-widest font-bold">
                  ROSTER_ACTIVE
                </span>
                <span className="font-mono text-xs text-zinc-500">
                  [{String(players.length).padStart(2, "0")} / 03]
                </span>
              </div>

              <div className="flex flex-col gap-3">
                {isLoading ? (
                  <div className="text-center py-6 text-xs font-mono text-zinc-500 animate-pulse">
                    LOADING ROSTER DATA...
                  </div>
                ) : (
                  players.map((player, idx) => {
                    const charClass = classes.find((c) => c.id === player.class_id);
                    const colorData = getElementColor(charClass?.core || "Builders");

                    return (
                      <div
                        key={player.id}
                        className="bg-bg-darkest border border-zinc-800 p-3 flex items-center gap-4 relative overflow-hidden group transition-all hover:border-brand-neon"
                      >
                        <div className={`w-12 h-12 ${colorData.bg} text-bg-darkest flex items-center justify-center font-bold font-mono text-sm rounded`}>
                          {String(idx + 1).padStart(2, "0")}
                        </div>
                        <div className="grow">
                          <div className="flex justify-between mb-1">
                            <h4 className="font-mono text-sm text-brand-neon font-bold uppercase">
                              {player.display_name}
                            </h4>
                            <div className="flex items-center gap-2">
                              <span className="text-sm">✓</span>
                              <span className="font-mono text-xs text-brand-neon uppercase">READY</span>
                            </div>
                          </div>
                          <p className="font-mono text-xs text-zinc-500 uppercase">
                            {charClass?.name || "Intern"} • <span className="text-warning-amber">{charClass?.element || "Lightning"}</span>
                          </p>
                        </div>
                        <div className="absolute right-0 top-0 h-full w-1 bg-brand-neon"></div>
                      </div>
                    );
                  })

                )}
              </div>

              {/* Waiting for Players Message */}
              {players.length < 3 && (
                <div className="mt-6 p-4 bg-zinc-900 border border-zinc-800 rounded">
                  <p className="font-mono text-xs text-zinc-500 text-center">
                    Waiting for other players to join ({players.length}/3)...
                  </p>
                </div>
              )}
            </div>

            {/* Ready to Start Button */}
            <button
              onClick={handleStartGame}
              disabled={players.length === 0}
              className="w-full bg-brand-neon text-bg-darkest font-bold py-7 uppercase tracking-tighter font-mono text-3xl hover:bg-brand-neon/90 active:scale-95 transition-all duration-200 shadow-[0_0_20px_rgba(93,202,165,0.3)] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              start_match
            </button>
          </section>
        </div>
      </div>
    </main>
  );
}


