"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { AnimatedGrid } from "../ui/AnimateGrid";
import { useRoom } from "@/hooks/useRoom";
import { getPusherClient } from "@/lib/pusher/client";
import { Target, AlertTriangle, CheckCircle2 } from "lucide-react";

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
  const [activeTab, setActiveTab] = useState<"objective" | "threats" | "criteria">("objective");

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

  // Leave room logic
  const handleLeaveRoom = async () => {
    if (!sessionToken) {
      router.push("/room");
      return;
    }

    try {
      setStarting(true);
      setError(null);

      const res = await fetch(`/api/room/${code}/leave`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionToken }),
      });

      if (!res.ok) {
        throw new Error(await res.text() || "Failed to leave room.");
      }

      if (typeof window !== "undefined") {
        localStorage.removeItem("session_token");
      }
      router.push("/room");
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Error leaving room");
      setStarting(false);
    }
  };

  // Auto-redirect if the player is removed from the roster or room ends
  useEffect(() => {
    if (!isLoading && players.length > 0 && sessionToken) {
      const exists = players.some((p) => p.sessionToken === sessionToken);
      if (!exists) {
        router.push("/room");
      }
    }
  }, [isLoading, players, sessionToken, router]);

  // Redirect if room ended
  useEffect(() => {
    if (room && (room.status === "ended" || room.status === "active")) {
      router.push("/room");
    }
  }, [room, router]);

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
              SPRINT STAGING
            </h2>
            <p className="text-xs text-zinc-550 mt-1">
              {isSolo ? "SOLO SPRINT TRIALS" : `SQUAD COORDINATION ONLINE // SPRINT CODE: ${code}`}
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleLeaveRoom}
              disabled={starting}
              className="px-3 py-2 bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700 transition-colors uppercase font-mono text-xs cursor-pointer rounded-sm disabled:opacity-50"
            >
              Leave Room
            </button>
            <div className="bg-panel-dark px-3 py-2 border border-zinc-800 flex items-center gap-2">
              <div className="w-2 h-2 bg-brand-neon animate-pulse rounded-full"></div>
              <span className="text-xs text-brand-neon uppercase">MISSION COMMS ONLINE</span>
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
          {/* Zone Briefing Card (Large) - Level 1: Main Mission (Borderless & aligned) */}
          <section className="lg:col-span-7 flex flex-col justify-between">
            <div className="relative z-20 h-full flex flex-col justify-between gap-6">
              <div className="font-mono mb-2">
                <span className="text-[9px] bg-brand-neon/15 text-brand-neon px-2.5 py-1 uppercase tracking-widest inline-block font-bold rounded-sm mb-2">
                  SPRINT DESTRUCTION SITE
                </span>
                <h3 className="text-xl font-bold text-white uppercase tracking-tight">
                  Zone 1: The Broken Build Floor
                </h3>
              </div>

              <div className="grow space-y-6 font-mono">
                <div className="aspect-video bg-bg-darkest border border-zinc-850 relative overflow-hidden group rounded-sm">
                  <Image
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuB_my99UJQn859jfaNPQYUDKlQ9Nu-D5-LajidGR5Ub9YBCe-AAr948fmupLfP3Q0yfgAB8f-mr5LmnbBqFWz3OUl5q4pnLt3BlMqZ14W0tWmgL9tZFQrq3Q2JfAktUKUm593KFUDfanx0utiFLZxODdnSuMr5ObdQ1Wzoha6U1133J-gc3qd6wUloo5CpWIjUJnhnsnr-z9J2UaL5mUw8e8l-tvXXT3Omyxt3wCziX6A6GCckU5Bp9NLwmpRIsoeytf5ff8bQKon8"
                    alt="Deployment site"
                    loading="eager"
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover opacity-40 group-hover:scale-[1.01] transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#111115] via-transparent to-transparent"></div>
                  <div className="absolute bottom-4 left-4 text-[9px] text-brand-neon uppercase tracking-wider bg-bg-darkest/90 px-3 py-1.5 border border-zinc-850">
                    EST. SPRINT DURATION: 1 MIN 30 SEC
                  </div>
                </div>                {/* Level 3 Info: Mission Brief tabbed selector */}
                <div className="space-y-4">
                  {/* Tab Headers */}
                  <div className="flex border-b border-zinc-850 gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveTab("objective")}
                      className={`flex items-center gap-1.5 px-3 py-2 text-[10px] font-bold uppercase tracking-wider transition-colors border-b-2 cursor-pointer ${
                        activeTab === "objective"
                          ? "border-brand-neon text-brand-neon bg-brand-neon/5"
                          : "border-transparent text-zinc-500 hover:text-zinc-350"
                      }`}
                    >
                      <Target size={12} className={activeTab === "objective" ? "text-brand-neon" : "text-zinc-500"} />
                      OBJECTIVE
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab("threats")}
                      className={`flex items-center gap-1.5 px-3 py-2 text-[10px] font-bold uppercase tracking-wider transition-colors border-b-2 cursor-pointer ${
                        activeTab === "threats"
                          ? "border-danger-red text-danger-red bg-danger-red/5"
                          : "border-transparent text-zinc-500 hover:text-zinc-350"
                      }`}
                    >
                      <AlertTriangle size={12} className={activeTab === "threats" ? "text-danger-red" : "text-zinc-500"} />
                      THREATS
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab("criteria")}
                      className={`flex items-center gap-1.5 px-3 py-2 text-[10px] font-bold uppercase tracking-wider transition-colors border-b-2 cursor-pointer ${
                        activeTab === "criteria"
                          ? "border-warning-amber text-warning-amber bg-warning-amber/5"
                          : "border-transparent text-zinc-500 hover:text-zinc-350"
                      }`}
                    >
                      <CheckCircle2 size={12} className={activeTab === "criteria" ? "text-warning-amber" : "text-zinc-500"} />
                      CRITERIA
                    </button>
                  </div>

                  {/* Tab Content Display */}
                  <div className="min-h-[60px] flex items-start gap-3.5 bg-bg-darkest/30 p-3 rounded-sm">
                    {activeTab === "objective" && (
                      <>
                        <Target size={18} className="text-brand-neon shrink-0 mt-0.5" />
                        <div>
                          <span className="text-[9px] text-brand-neon font-bold block uppercase tracking-wider">Mission Objective</span>
                          <p className="text-[11px] text-zinc-350 leading-relaxed mt-1">
                            Cooperate to progress sprint velocity, resolve bug tickets, and defeat the Micromanager.
                          </p>
                        </div>
                      </>
                    )}
                    {activeTab === "threats" && (
                      <>
                        <AlertTriangle size={18} className="text-danger-red shrink-0 mt-0.5" />
                        <div>
                          <span className="text-[9px] text-danger-red font-bold block uppercase tracking-wider">Disruptions & Threats</span>
                          <p className="text-[11px] text-zinc-350 leading-relaxed mt-1">
                            Automated bugs, server outage events, and boss micro-management fatigue.
                          </p>
                        </div>
                      </>
                    )}
                    {activeTab === "criteria" && (
                      <>
                        <CheckCircle2 size={18} className="text-warning-amber shrink-0 mt-0.5" />
                        <div>
                          <span className="text-[9px] text-warning-amber font-bold block uppercase tracking-wider">Success Criteria</span>
                          <p className="text-[11px] text-zinc-350 leading-relaxed mt-1">
                            Fill the Sprint Gauge to 100% and survive the final deployment phase.
                          </p>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Roster & Controls Panel (Side) */}
          <section className="lg:col-span-5 flex flex-col gap-6 font-mono">
            {/* Prominent Squad Code Display - Level 2 Interactive */}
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

            {/* Mission Constraints / Rules Chips - Floating directly */}
            <div className="flex flex-wrap gap-2.5 px-1 font-mono">
              <span className="text-[9px] bg-brand-neon/10 text-brand-neon border border-brand-neon/20 px-2.5 py-1.5 rounded-full uppercase font-bold tracking-wider">
                ✦ 1-3 INTERNS
              </span>
              <span className="text-[9px] bg-warning-amber/10 text-warning-amber border border-warning-amber/20 px-2.5 py-1.5 rounded-full uppercase font-bold tracking-wider">
                ✦ PICK UNIQUE CLASSES
              </span>
              <span className="text-[9px] bg-[#FF5A5A]/10 text-[#FF5A5A] border border-[#FF5A5A]/20 px-2.5 py-1.5 rounded-full uppercase font-bold tracking-wider">
                ✦ HOST LAUNCHES SPRINT
              </span>
            </div>

            {/* Live Roster Board - Consolidated list */}
            <div className="bg-panel-dark border border-zinc-850 rounded-sm overflow-hidden">
              <div className="flex justify-between items-center bg-bg-darkest border-b border-zinc-850 px-5 py-4">
                <span className="text-xs text-brand-neon uppercase tracking-widest font-bold">
                  SQUAD LOADOUT READY
                </span>
                <span className="text-xs text-zinc-500 font-bold">
                  [{players.length} / 03 INTERNS]
                </span>
              </div>

              <div className="divide-y divide-zinc-850 font-mono">
                {isLoading ? (
                  <div className="text-center py-8 text-xs text-zinc-550 animate-pulse">
                    SYNCING SQUAD INTEGRITY...
                  </div>
                ) : (
                  Array.from({ length: 3 }).map((_, idx) => {
                    const player = players[idx];
                    if (player) {
                      return (
                        <div
                          key={player.id}
                          className="p-4 flex items-center justify-between hover:bg-bg-darkest/45 transition-colors group"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-6 h-6 bg-zinc-900/60 border border-zinc-800 text-zinc-400 flex items-center justify-center font-bold text-[10px] rounded-sm">
                              {String(idx + 1).padStart(2, "0")}
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-white uppercase tracking-wide">
                                  {player.displayName}
                                </span>
                                {player.isHost && (
                                  <span className="text-[8px] bg-brand-neon/10 text-brand-neon border border-brand-neon/20 px-1 rounded-sm uppercase tracking-wider font-bold">
                                    LEAD
                                  </span>
                                )}
                              </div>
                              <p className="text-[8px] text-brand-neon/60 uppercase mt-0.5">
                                STATUS: Awaiting Loadout Selection
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 text-[10px]">
                            <span className="w-1.5 h-1.5 bg-brand-neon rounded-full"></span>
                            <span className="font-bold tracking-wider text-[8px] text-zinc-400 uppercase">COMMITTED</span>
                          </div>
                        </div>
                      );
                    } else {
                      return (
                        <div
                          key={`empty-${idx}`}
                          className="p-4 flex items-center justify-between opacity-40 border-dashed border-zinc-850"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-6 h-6 bg-zinc-950/60 border border-dashed border-zinc-800 text-zinc-600 flex items-center justify-center font-bold text-[10px] rounded-sm">
                              {String(idx + 1).padStart(2, "0")}
                            </div>
                            <span className="text-xs font-bold text-zinc-500 uppercase tracking-wide italic">
                              AWAITING INTERN...
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 text-[10px]">
                            <span className="w-1.5 h-1.5 bg-zinc-750 rounded-full"></span>
                            <span className="font-bold tracking-wider text-[8px] text-zinc-600 uppercase">STANDBY</span>
                          </div>
                        </div>
                      );
                    }
                  })
                )}
              </div>

              {/* Validation panel */}
              <div className="bg-bg-darkest/30 p-4 border-t border-zinc-850 flex justify-between items-center text-[10px]">
                <span className="text-zinc-500 font-bold uppercase tracking-wider">Squad Integrity:</span>
                {isSolo ? (
                  <span className="text-brand-neon font-bold">✓ SOLO READY</span>
                ) : (
                  <span className="text-brand-neon font-bold">✓ READY ({players.length}/3)</span>
                )}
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
