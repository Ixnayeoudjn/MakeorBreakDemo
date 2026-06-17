"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { AnimatedGrid } from "../ui/AnimateGrid";
import { useRoom } from "@/hooks/useRoom";
import { getPusherClient } from "@/lib/pusher/client";

interface SetupClientProps {
  code: string;
  classId: string;
}

export default function SetupClient({ code }: SetupClientProps) {
  const router = useRouter();

  // Call useRoom to fetch active players list dynamically from database
  const { players, room, isLoading } = useRoom(code);
  const [copied, setCopied] = useState(false);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Retrieve user session particulars
  const [sessionToken] = useState<string | null>(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("session_token");
    }
    return null;
  });

  const isSolo = players.length === 1;

  // Identify if the local operator is the session host
  const myPlayer = players.find((p) => p.sessionToken === sessionToken);
  const isHost = myPlayer ? myPlayer.isHost : false;

  // Listen for role-selection-started Pusher event
  useEffect(() => {
    if (!code) return;

    const pusher = getPusherClient();
    const channelName = `room-${code}`;
    const channel = pusher.subscribe(channelName);

    channel.bind("role-selection-started", () => {
      router.push(`/select?code=${code}`);
    });

    return () => {
      channel.unbind("role-selection-started");
      pusher.unsubscribe(channelName);
    };
  }, [code, router]);

  // Poll-based fallback redirect if database status transitions to 'selecting'
  useEffect(() => {
    if (room && room.status === "selecting") {
      router.push(`/select?code=${code}`);
    }
  }, [room, code, router]);

  // Copy code utility
  const handleCopyCode = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Commence Selection trigger
  const handleCommenceSelection = async () => {
    try {
      setStarting(true);
      setError(null);

      const res = await fetch(`/api/room/${code}/start-selection`, {
        method: "POST",
      });

      if (!res.ok) {
        throw new Error(await res.text() || "Failed to commence selection.");
      }

      // Transition host to select
      router.push(`/select?code=${code}`);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Error commencing character selection");
      setStarting(false);
    }
  };

  return (
    <main className="grow flex flex-col md:flex-row bg-[#0c0c0e] relative overflow-hidden min-h-screen">
      <AnimatedGrid />

      {/* Main Content Canvas */}
      <div className="grow p-8 md:p-12 flex flex-col gap-8 relative z-10 max-w-7xl mx-auto w-full">
        {/* Breadcrumbs / Session Info */}
        <div className="flex justify-between items-end border-b border-zinc-800 pb-4 flex-wrap gap-4 font-mono">
          <div>
            <h2 className="text-2xl font-bold text-brand-neon uppercase tracking-tight">
              SQUAD STAGING HQ
            </h2>
            <p className="text-xs text-zinc-550 mt-1">
              STATUS: {isSolo ? "SOLO SPRINT SIMULATION ACTIVE" : `SQUAD COORDINATION ONLINE // SPRINT CODE: ${code}`}
            </p>
          </div>
          <div className="flex gap-3">
            <div className="bg-panel-dark px-3 py-2 border border-zinc-800 flex items-center gap-2">
              <div className="w-2 h-2 bg-brand-neon animate-pulse rounded-full"></div>
              <span className="text-xs text-brand-neon uppercase">MISSION_COMMS_ONLINE</span>
            </div>
          </div>
        </div>

        {/* Error Feedback Display */}
        {error && (
          <div className="bg-danger-red/10 border border-danger-red/30 p-3 text-danger-red text-center font-mono text-xs rounded">
            ⚠ {error}
          </div>
        )}

        {/* Bento Layout Setup */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Zone Briefing Card (Large) */}
          <section className="lg:col-span-7 bg-panel-dark border border-zinc-800 relative overflow-hidden p-6 rounded-sm">
            <div className="relative z-20 h-full flex flex-col justify-between gap-6">
              <div>
                <span className="font-mono text-[10px] bg-brand-neon text-bg-darkest px-2 py-0.5 uppercase tracking-widest inline-block font-bold">
                  SPRINT_DESTRUCTION_SITE
                </span>
                <h3 className="text-xl font-bold text-white mt-3 uppercase tracking-tight font-mono">
                  {isSolo ? "Simulator: Zone 0 (Private Sandbox Loop)" : "Mission: Zone 1 (The Broken Build Floor)"}
                </h3>
              </div>

              <div className="grow space-y-4 font-mono">
                <div className="aspect-video bg-bg-darkest border border-zinc-850 relative overflow-hidden group rounded-sm">
                  <Image
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuB_my99UJQn859jfaNPQYUDKlQ9Nu-D5-LajidGR5Ub9YBCe-AAr948fmupLfP3Q0yfgAB8f-mr5LmnbBqFWz3OUl5q4pnLt3BlMqZ14W0tWmgL9tZFQrq3Q2JfAktUKUm593KFUDfanx0utiFLZxODdnSuMr5ObdQ1Wzoha6U1133J-gc3qd6wUloo5CpWIjUJnhnsnr-z9J2UaL5mUw8e8l-tvXXT3Omyxt3wCziX6A6GCckU5Bp9NLwmpRIsoeytf5ff8bQKon8"
                    alt="Deployment site"
                    loading="eager"
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover opacity-50 group-hover:scale-[1.02] transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-bg-darkest via-bg-darkest/20 to-transparent"></div>
                  <div className="absolute bottom-4 left-4 text-[9px] text-brand-neon uppercase tracking-wider bg-bg-darkest/90 px-3 py-1.5 border border-zinc-850">
                    SECTOR: ZONE_1_BUILD_FLOOR
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                  <div className="bg-bg-darkest p-3 border border-zinc-850/80 rounded-sm">
                    <span className="text-[9px] text-brand-neon uppercase tracking-wider block font-bold">MISSION OBJECTIVE</span>
                    <p className="text-[10px] text-zinc-350 mt-1 leading-normal">
                      Cooperate to progress sprint velocity, resolve bug tickets, and defeat the Micromanager.
                    </p>
                  </div>
                  <div className="bg-bg-darkest p-3 border border-zinc-850/80 rounded-sm">
                    <span className="text-[9px] text-warning-amber uppercase tracking-wider block font-bold">DISRUPTIONS & THREATS</span>
                    <p className="text-[10px] text-zinc-350 mt-1 leading-normal">
                      Automated bugs, server outage events, and boss micro-management fatigue.
                    </p>
                  </div>
                  <div className="bg-bg-darkest p-3 border border-zinc-850/80 rounded-sm">
                    <span className="text-[9px] text-brand-neon uppercase tracking-wider block font-bold">SUCCESS CRITERIA</span>
                    <p className="text-[10px] text-zinc-350 mt-1 leading-normal">
                      Fill the Sprint Gauge to 100% and survive the final deployment phase.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex gap-8 border-t border-zinc-850/60 pt-4 font-mono text-xs">
                <div className="flex flex-col">
                  <span className="text-[10px] text-zinc-500 uppercase tracking-widest">THREAT_LEVEL</span>
                  <span className="font-bold text-brand-neon mt-1 uppercase">{isSolo ? "sprint_sim" : "easy"}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-zinc-500 uppercase tracking-widest">EST_COMPLETION</span>
                  <span className="font-bold text-warning-amber mt-1 uppercase">1_min_30_sec</span>
                </div>
              </div>
            </div>
          </section>

          {/* Roster & Controls Panel (Side) */}
          <section className="lg:col-span-5 flex flex-col gap-6 font-mono">
            {/* Prominent Squad Code Display */}
            <div className="bg-panel-dark border border-zinc-850 p-6 rounded-sm flex flex-col gap-3">
              <span className="text-[10px] text-zinc-550 uppercase tracking-widest font-bold">TACTICAL SQUAD CODE</span>
              <div className="flex gap-2">
                <div className="grow text-2xl font-extrabold text-brand-neon tracking-widest bg-bg-darkest border border-brand-neon/20 px-4 py-2.5 rounded-sm text-center">
                  {code}
                </div>
                <button
                  onClick={handleCopyCode}
                  className="px-4 bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs uppercase transition-colors rounded-sm cursor-pointer"
                >
                  {copied ? "COPIED" : "COPY"}
                </button>
              </div>
              <p className="text-[10px] text-zinc-500 italic text-center mt-1">
                Share this code so teammates can join the sprint before you start
              </p>
            </div>

            {/* Mission Constraints / Rules Chips */}
            <div className="bg-panel-dark border border-zinc-850 p-6 rounded-sm flex flex-col gap-3 font-mono">
              <span className="text-[10px] text-zinc-550 uppercase tracking-widest font-bold">MISSION CONSTRAINTS</span>
              <div className="flex flex-wrap gap-2 pt-1">
                <span className="text-[9px] bg-zinc-950 text-brand-neon border border-brand-neon/20 px-2 py-1 rounded-sm uppercase font-bold tracking-wider">
                  ✦ 1-3 SQUAD SIZE
                </span>
                <span className="text-[9px] bg-zinc-950 text-warning-amber border border-warning-amber/20 px-2 py-1 rounded-sm uppercase font-bold tracking-wider">
                  ✦ UNIQUE CLASSES ONLY
                </span>
                <span className="text-[9px] bg-zinc-950 text-[#FF5A5A] border border-[#FF5A5A]/20 px-2 py-1 rounded-sm uppercase font-bold tracking-wider">
                  ✦ HOST-LAUNCHED DEPLOYMENT
                </span>
              </div>
            </div>

            {/* Live Roster Board */}
            <div className="bg-panel-dark border border-zinc-800 p-6 rounded-sm flex flex-col gap-4">
              <div className="flex justify-between items-center border-b border-zinc-850 pb-2">
                <span className="text-xs text-brand-neon uppercase tracking-widest font-bold">
                  SQUAD_LOADOUT_READY
                </span>
                <span className="text-xs text-zinc-555">
                  [{players.length} / 03 INTERNS]
                </span>
              </div>

              <div className="flex flex-col gap-3 font-mono">
                {isLoading ? (
                  <div className="text-center py-6 text-xs text-zinc-550 animate-pulse">
                    SYNCING SQUAD INTEGRITY...
                  </div>
                ) : (
                  Array.from({ length: 3 }).map((_, idx) => {
                    const player = players[idx];
                    if (player) {
                      return (
                        <div
                          key={player.id}
                          className="bg-bg-darkest border border-zinc-850 p-3.5 flex items-center justify-between rounded-sm relative overflow-hidden group transition-all"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-zinc-900 text-zinc-400 flex items-center justify-center font-bold text-xs rounded-sm">
                              {String(idx + 1).padStart(2, "0")}
                            </div>
                            <div>
                              <div className="flex items-center gap-1.5">
                                <span className="text-xs font-bold text-white uppercase">
                                  {player.displayName}
                                </span>
                                {player.isHost && (
                                  <span className="text-[8px] bg-brand-neon/10 text-brand-neon border border-brand-neon/20 px-1 rounded-sm uppercase tracking-wider font-bold">
                                    LEAD INTERN
                                  </span>
                                )}
                              </div>
                              <p className="text-[9px] text-brand-neon/60 uppercase">
                                STATUS: Awaiting Loadout Selection
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1 text-[10px] text-zinc-555">
                            <span>●</span>
                            <span className="font-bold tracking-wider text-[8px] uppercase">COMMITTED</span>
                          </div>
                        </div>
                      );
                    } else {
                      return (
                        <div
                          key={`empty-${idx}`}
                          className="bg-bg-darkest/40 border border-dashed border-zinc-850/60 p-3.5 flex items-center justify-between rounded-sm relative overflow-hidden transition-all"
                        >
                          <div className="flex items-center gap-3 opacity-50">
                            <div className="w-8 h-8 bg-zinc-950 text-zinc-650 flex items-center justify-center font-bold text-xs rounded-sm">
                              {String(idx + 1).padStart(2, "0")}
                            </div>
                            <div>
                              <span className="text-xs font-bold text-zinc-500 uppercase">
                                AWAITING CONNECTION...
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    }
                  })
                )}
              </div>

              {/* Validation panel */}
              <div className="mt-2 pt-4 border-t border-zinc-850/60 flex flex-col gap-3">
                <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">DEPLOYMENT STATUS</span>
                <ul className="text-[10px] space-y-2">
                  <li className="flex justify-between items-center">
                    <span className="text-zinc-550">Squad Integrity:</span>
                    {isSolo ? (
                      <span className="text-brand-neon font-bold">✓ SOLO DEPLOYMENT READY</span>
                    ) : (
                      <span className="text-brand-neon font-bold">✓ COOPERATIVE DEPLOYMENT READY ({players.length}/3)</span>
                    )}
                  </li>
                </ul>
              </div>
            </div>

            {/* Launch Button Trigger */}
            <div>
              {isHost ? (
                <button
                  onClick={handleCommenceSelection}
                  disabled={starting}
                  className="w-full bg-brand-neon text-bg-darkest font-extrabold py-5 uppercase tracking-wider text-sm hover:bg-brand-neon/90 active:scale-95 transition-all shadow-[0_0_20px_rgba(93,202,165,0.2)] disabled:opacity-40 disabled:cursor-not-allowed rounded-sm cursor-pointer"
                >
                  {starting
                    ? "COMMENCING PHASE..."
                    : isSolo
                    ? "LAUNCH SOLO SPRINT RUN"
                    : "LAUNCH SQUAD SPRINT RUN"}
                </button>
              ) : (
                <div className="bg-zinc-900 border border-zinc-850 p-4 text-center rounded-sm">
                  <p className="text-[10px] text-zinc-400 animate-pulse uppercase tracking-wider">
                    WAITING FOR LEAD INTERN TO LAUNCH SPRINT DEPLOYMENT...
                  </p>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
