"use client";

import { useState, type CSSProperties } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useRouter } from "next/navigation";
import { useGlitchText } from "@/hooks/useGlitchText";

function AnimatedGrid() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {/* Grid */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `linear-gradient(rgba(91,255,181,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(91,255,181,0.035) 1px, transparent 1px)`,
          backgroundSize: "48px 48px",
        }}
      />
      {/* Moving scanline */}
      <motion.div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          height: 2,
          background:
            "linear-gradient(90deg, transparent 0%, rgba(91,255,181,0.12) 30%, rgba(91,255,181,0.25) 50%, rgba(91,255,181,0.12) 70%, transparent 100%)",
        }}
        animate={{ top: ["-2%", "102%"] }}
        transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
      />
      {/* Secondary scanline */}
      <motion.div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          height: 1,
          background:
            "linear-gradient(90deg, transparent, rgba(91,255,181,0.06), transparent)",
        }}
        animate={{ top: ["-1%", "101%"] }}
        transition={{ duration: 9, repeat: Infinity, ease: "linear", delay: 3 }}
      />
      {/* CRT vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(0,0,0,0.75) 100%)",
        }}
      />
      {/* Scanline texture */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.12) 2px, rgba(0,0,0,0.12) 4px)",
          opacity: 0.6,
        }}
      />
    </div>
  );
}

function CornerDecor({ pos }: { pos: "tl" | "tr" | "bl" | "br" }) {
  const style: CSSProperties = {
    position: "absolute",
    width: 40,
    height: 40,
    borderColor: "rgba(91,255,181,0.25)",
    borderStyle: "solid",
    ...(pos === "tl" ? { top: 24, left: 24, borderWidth: "1px 0 0 1px" } : {}),
    ...(pos === "tr" ? { top: 24, right: 24, borderWidth: "1px 1px 0 0" } : {}),
    ...(pos === "bl" ? { bottom: 24, left: 24, borderWidth: "0 0 1px 1px" } : {}),
    ...(pos === "br" ? { bottom: 24, right: 24, borderWidth: "0 1px 1px 0" } : {}),
  };
  return <div style={style} />;
}

export default function HomeClient() {
  const router = useRouter();
  const titleLine1 = useGlitchText("MAKE OR BREAK", 4000);
  const titleLine2 = useGlitchText("THE INTERN TRIALS", 5500);
  const [showHowToPlay, setShowHowToPlay] = useState(false);
  const [activeTab, setActiveTab] = useState<
    "mission" | "victory" | "flow" | "roles" | "bugs"
  >("mission");

  const onEnterLobby = () => {
    router.push("/lobby");
  };

  const onHowToPlay = () => {
    setActiveTab("mission");
    setShowHowToPlay(true);
  };

  return (
    <main
      className="relative w-full flex flex-col items-center justify-center overflow-hidden min-h-screen"
      style={{ background: "#0D0D14" }}
    >
      <AnimatedGrid />

      {/* Corner decorations */}
      <CornerDecor pos="tl" />
      <CornerDecor pos="tr" />
      <CornerDecor pos="bl" />
      <CornerDecor pos="br" />

      {/* Top system bar */}
      <div
        className="absolute top-0 left-0 right-0 flex items-center justify-between px-8"
        style={{
          height: 44,
          borderBottom: "1px solid rgba(91,255,181,0.08)",
          background: "rgba(10,10,18,0.8)",
          backdropFilter: "blur(4px)",
          zIndex: 10,
        }}
      >
        <div className="flex items-center gap-6">
          <div
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "9px",
              color: "#3b3b52ff",
              letterSpacing: "0.2em",
            }}
          >
            MAKE GUILD://DARK_REPOSITORY_v1.0
          </div>
          <div
            style={{
              width: 1,
              height: 12,
              background: "rgba(91,255,181,0.15)",
            }}
          />
          <div
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "9px",
              color: "#3b3b52ff",
              letterSpacing: "0.12em",
            }}
          >
            V1 // INTERN TRIALS
          </div>
        </div>
        <div className="flex items-center gap-3">
          <motion.div
            animate={{ opacity: [1, 0.3, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            style={{
              width: 6,
              height: 6,
              borderRadius: "50%",
              background: "#5BFFB5",
              boxShadow: "0 0 8px rgba(91,255,181,0.8)",
            }}
          />
          <div
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "9px",
              color: "#5BFFB5",
              letterSpacing: "0.12em",
            }}
          >
            SYSTEM ONLINE
          </div>
        </div>
      </div>

      {/* Main content */}
      <motion.div
        className="relative z-10 flex flex-col items-center px-4"
        style={{ gap: 40 }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, ease: "easeOut" }}
      >
        {/* Studio label */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "14px",
            color: "#FFB347",
            letterSpacing: "0.35em",
            textTransform: "uppercase",
          }}
        >
          ◆ MAKE GUILD PRESENTS ◆
        </motion.div>

        {/* Title */}
        <div
          className="flex flex-col items-center"
          style={{ gap: 8, textAlign: "center" }}
        >
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.6 }}
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "clamp(44px, 7.5vw, 100px)",
              fontWeight: 700,
              color: "#E8E8F0",
              letterSpacing: "-0.02em",
              lineHeight: 1,
              textTransform: "uppercase",
              userSelect: "none",
            }}
          >
            {titleLine1}
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.6 }}
            className="flex items-center w-full max-w-lg gap-4"
          >
            <div
              style={{
                flex: 1,
                height: 1,
                background:
                  "linear-gradient(90deg, transparent, rgba(91,255,181,0.4))",
              }}
            />
            <div
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "clamp(14px, 2.5vw, 32px)",
                fontWeight: 500,
                color: "#5BFFB5",
                letterSpacing: "0.28em",
                textTransform: "uppercase",
                whiteSpace: "nowrap",
              }}
            >
              {titleLine2}
            </div>
            <div
              style={{
                flex: 1,
                height: 1,
                background:
                  "linear-gradient(90deg, rgba(91,255,181,0.4), transparent)",
              }}
            />
          </motion.div>
        </div>

        {/* Tagline */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="flex flex-col items-center"
          style={{ gap: 6, textAlign: "center" }}
        >
          <div
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "14px",
              color: "#8A8A9A",
              letterSpacing: "0.04em",
            }}
          >
            Ship before the boss kills team morale.
          </div>
          <div
            className="max-w-md text-xs sm:text-sm"
            style={{
              fontFamily: "var(--font-mono)",
              color: "#535368ff",
              letterSpacing: "0.06em",
            }}
          >
            Survive the Dark Repository. Solve the tickets. Deploy the final build.
            Escape.
          </div>
        </motion.div>

        {/* Boss transmission */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.9 }}
          style={{
            border: "1px solid rgba(255,77,77,0.2)",
            background: "rgba(255,77,77,0.04)",
            padding: "16px 24px",
            maxWidth: 460,
            textAlign: "center",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: 1,
              background:
                "linear-gradient(90deg, transparent, rgba(255,77,77,0.5), transparent)",
            }}
          />
          <div
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "8px",
              color: "rgba(255,77,77,0.5)",
              letterSpacing: "0.2em",
              marginBottom: 10,
            }}
          >
            {"// INTERCEPTED TRANSMISSION — MICROMANAGER_CHANNEL"}
          </div>
          <div
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "13px",
              color: "#FF4D4D",
              lineHeight: 1.6,
            }}
          >
            {'"A corrupted workflow is in progress."'}
            <br />
            {'"Clear it before it clears you."'}
          </div>
          <div
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              height: 1,
              background:
                "linear-gradient(90deg, transparent, rgba(255,77,77,0.3), transparent)",
            }}
          />
        </motion.div>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.1 }}
          className="flex flex-col sm:flex-row items-center gap-4"
        >
          <button
            onClick={onEnterLobby}
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "13px",
              fontWeight: 700,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              padding: "14px 40px",
              background: "#5BFFB5",
              color: "#0D0D14",
              border: "none",
              cursor: "pointer",
              boxShadow:
                "0 0 24px rgba(91,255,181,0.35), 0 0 60px rgba(91,255,181,0.1)",
              transition: "all 0.2s",
              position: "relative",
              overflow: "hidden",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow =
                "0 0 36px rgba(91,255,181,0.55), 0 0 80px rgba(91,255,181,0.15)";
              e.currentTarget.style.transform = "translateY(-1px)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow =
                "0 0 24px rgba(91,255,181,0.35), 0 0 60px rgba(91,255,181,0.1)";
              e.currentTarget.style.transform = "";
            }}
          >
            ▶ ENTER LOBBY
          </button>

          <button
            onClick={onHowToPlay}
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "13px",
              fontWeight: 700,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              padding: "14px 40px",
              background: "transparent",
              color: "#8A8A9A",
              border: "1px solid rgba(91,255,181,0.2)",
              cursor: "pointer",
              transition: "all 0.2s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "rgba(91,255,181,0.5)";
              e.currentTarget.style.color = "#5BFFB5";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "rgba(91,255,181,0.2)";
              e.currentTarget.style.color = "#8A8A9A";
            }}
          >
            ? HOW TO PLAY
          </button>
        </motion.div>

        {/* Spec badges */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.3 }}
          className="flex flex-wrap items-center justify-center gap-3 sm:gap-4"
        >
          {["1–3 PLAYERS", "CO-OP SURVIVAL", "DESKTOP WEB", "VERSION 1.0"].map(
            (b) => (
              <div
                key={b}
                className="flex items-center gap-2"
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "10px",
                  color: "#8A8A9A",
                  letterSpacing: "0.08em",
                  padding: "4px 10px",
                  background: "rgba(255, 255, 255, 0.02)",
                  border: "1px solid rgba(255, 255, 255, 0.05)",
                  borderRadius: "4px",
                }}
              >
                <span
                  style={{
                    width: 4,
                    height: 4,
                    borderRadius: "50%",
                    background: b.includes("VERSION") ? "#FFB347" : "#5BFFB5",
                    opacity: 0.6,
                  }}
                />
                {b}
              </div>
            )
          )}
        </motion.div>
      </motion.div>

      {/* Bottom bar */}
      <div
        className="absolute bottom-0 left-0 right-0 flex items-center justify-between px-8"
        style={{
          height: 36,
          borderTop: "1px solid rgba(91,255,181,0.06)",
          background: "rgba(10,10,18,0.6)",
          zIndex: 10,
        }}
      >
        <div
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "8px",
            color: "#3b3b52ff",
            letterSpacing: "0.1em",
          }}
        >
          MAKE GUILD STUDIO // THE DARK REPOSITORY IS WATCHING
        </div>
        <div
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "8px",
            color: "#3b3b52ff",
            letterSpacing: "0.1em",
          }}
        >
          ACADEMY SHOP + KNOWLEDGE CENTER: COMING V2
        </div>
      </div>

      {/* Interactive Cyber-Terminal Modal */}
      <AnimatePresence>
        {showHowToPlay && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20, rotateX: 5 }}
              animate={{ scale: 1, y: 0, rotateX: 0 }}
              exit={{ scale: 0.95, y: 20, rotateX: 5 }}
              transition={{ type: "spring", damping: 25, stiffness: 350 }}
              className="relative w-full max-w-2xl overflow-hidden rounded-lg border border-[#5BFFB5]/30 bg-[#08080C] text-[#E8E8F0] shadow-[0_0_60px_rgba(91,255,181,0.12)] flex flex-col"
              style={{ height: "530px", maxHeight: "90vh" }}
            >
              {/* Scanline CRT overlay for modal */}
              <div className="absolute inset-0 pointer-events-none bg-repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.15) 2px, rgba(0,0,0,0.15) 4px) opacity-25" />

              {/* Modal header */}
              <div className="flex items-center justify-between px-6 py-3 border-b border-[#5BFFB5]/10 bg-[#050508]">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs uppercase tracking-widest text-[#5BFFB5] font-semibold">
                    DB_MANUAL://HOW_TO_PLAY
                  </span>
                </div>
                <button
                  onClick={() => {
                    setShowHowToPlay(false);
                    setActiveTab("mission");
                  }}
                  className="font-mono text-sm text-[#8A8A9A] hover:text-[#5BFFB5] transition-all duration-200 w-6 h-6 flex items-center justify-center bg-[#111116] hover:bg-[#161622] rounded-sm border border-zinc-800 hover:border-[#5BFFB5]/30"
                  aria-label="Close modal"
                >
                  ✕
                </button>
              </div>

              {/* Top Section: Mission Tagline & Quick Start */}
              <div className="px-6 pt-5 pb-4 border-b border-[#5BFFB5]/5 bg-[#07070A]/50">
                <div className="text-center mb-4">
                  <p className="text-xs text-[#5BFFB5] font-semibold tracking-wider font-mono">
                    “Learn the rules, clear the bugs, keep the sprint alive.”
                  </p>
                </div>

                {/* 3 Quick-Start Steps */}
                <div className="grid grid-cols-3 gap-3 font-mono">
                  <div className="bg-[#050508]/60 p-2.5 rounded border border-zinc-900 text-center">
                    <div className="text-[10px] text-[#5BFFB5]/50 mb-0.5">
                      01 // SELECT
                    </div>
                    <div className="text-xs font-semibold text-[#D8D8DF]">
                      Pick a role
                    </div>
                  </div>
                  <div className="bg-[#050508]/60 p-2.5 rounded border border-zinc-900 text-center">
                    <div className="text-[10px] text-[#5BFFB5]/50 mb-0.5">
                      02 // ACTIONS
                    </div>
                    <div className="text-xs font-semibold text-[#D8D8DF]">
                      Survive turns
                    </div>
                  </div>
                  <div className="bg-[#050508]/60 p-2.5 rounded border border-zinc-900 text-center">
                    <div className="text-[10px] text-[#5BFFB5]/50 mb-0.5">
                      03 // DEPLOY
                    </div>
                    <div className="text-xs font-semibold text-[#D8D8DF]">
                      Sprint to 100%
                    </div>
                  </div>
                </div>
              </div>

              {/* Navigation Tabs (Secondary Detail Controls) */}
              <div className="flex border-b border-zinc-900 bg-[#050508]/30 font-mono text-[11px]">
                {(["mission", "victory", "flow", "roles", "bugs"] as const).map(
                  (tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`flex-1 py-2.5 text-center border-b-2 tracking-widest uppercase transition-all ${
                        activeTab === tab
                          ? "border-[#5BFFB5] text-[#5BFFB5] bg-[#0A0A0F]"
                          : "border-transparent text-[#5A5A6A] hover:text-[#8A8A9A]"
                      }`}
                    >
                      {tab === "flow" ? "flow" : tab}
                    </button>
                  )
                )}
              </div>

              {/* Scrollable detail area */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4 font-mono text-sm leading-relaxed scrollbar-thin">
                {activeTab === "mission" && (
                  <motion.div
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-3"
                  >
                    <div className="border border-[#5BFFB5]/20 bg-[#0A120E]/40 p-4 rounded">
                      <span className="text-[#5BFFB5] text-xs font-bold block mb-1">
                        ▶ THE CORE MECHANIC
                      </span>
                      <p className="text-xs text-[#A9A9B5] leading-relaxed">
                        Interns must solve puzzle tickets to drive sprint progress
                        from 0% to 100%. Morale (HP) drops if tickets go unresolved.
                        Survive the boss threats to escape the repository.
                      </p>
                    </div>

                    <div className="border border-zinc-800 bg-[#07070A]/50 p-4 rounded">
                      <span className="text-[#5BFFB5] text-xs font-bold block mb-1">
                        ▶ COOPERATIVE SURVIVAL
                      </span>
                      <p className="text-xs text-[#A9A9B5] leading-relaxed">
                        Play with 1–3 developers. Share action points, deploy code
                        patches, and shield teammates from micromanagement events.
                      </p>
                    </div>
                  </motion.div>
                )}

                {activeTab === "victory" && (
                  <motion.div
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="grid grid-cols-1 md:grid-cols-2 gap-4"
                  >
                    <div className="border border-[#FFB347]/30 bg-[#16120E]/40 p-4 rounded flex flex-col justify-between">
                      <div>
                        <span className="text-[#FFB347] text-xs font-bold block mb-2">
                          [ SUCCESS ] GOAL: DEPLOYED
                        </span>
                        <ul className="space-y-1.5 text-xs text-[#A9A9B5] list-disc list-inside">
                          <li>Reach 100% sprint progress.</li>
                          <li>Defeat the Micromanager boss.</li>
                          <li>Keep at least one player active.</li>
                        </ul>
                      </div>
                    </div>

                    <div className="border border-[#FF4D4D]/30 bg-[#1C0F10]/40 p-4 rounded flex flex-col justify-between">
                      <div>
                        <span className="text-[#FF4D4D] text-xs font-bold block mb-2">
                          [ FAILURE ] SYSTEM SHUTDOWN
                        </span>
                        <ul className="space-y-1.5 text-xs text-[#A9A9B5] list-disc list-inside">
                          <li>Morale/HP pool drops to 0%.</li>
                          <li>Deadline timer runs out.</li>
                        </ul>
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeTab === "flow" && (
                  <motion.div
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-3"
                  >
                    <div className="border border-[#5BFFB5]/20 bg-[#0A120E]/40 p-4 rounded">
                      <span className="text-[#5BFFB5] text-xs font-bold block mb-3">
                        ▶ THE TURN CYCLE
                      </span>
                      <div className="space-y-2.5 font-mono text-xs">
                        <div className="flex items-center gap-2">
                          <span className="text-[#5BFFB5] font-semibold w-20 shrink-0">
                            STEP 01.
                          </span>
                          <span className="text-[#A9A9B5]">
                            DRAW — Draw a role-specific coding puzzle ticket.
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[#5BFFB5] font-semibold w-20 shrink-0">
                            STEP 02.
                          </span>
                          <span className="text-[#A9A9B5]">
                            DEBUG — Solve the puzzles before timer runs out.
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[#5BFFB5] font-semibold w-20 shrink-0">
                            STEP 03.
                          </span>
                          <span className="text-[#A9A9B5]">
                            ASSIST — Teammates spend AP to play cards or offer
                            help.
                          </span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeTab === "roles" && (
                  <motion.div
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-3"
                  >
                    <div className="grid grid-cols-1 gap-2.5">
                      {/* Web Dev Card */}
                      <div className="border border-[#5BFFB5]/20 bg-[#0A120E]/20 p-3 rounded">
                        <div className="flex items-center gap-2 mb-1">
                          <svg
                            className="w-4 h-4 text-[#5BFFB5]"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <polyline points="16 18 22 12 16 6" />
                            <polyline points="8 6 2 12 8 18" />
                          </svg>
                          <span className="text-[#5BFFB5] text-xs font-bold uppercase tracking-wider">
                            WEB DEV INTERN
                          </span>
                        </div>
                        <p className="text-xs text-[#A9A9B5]">
                          Code Debugging. Inspect syntax files (SQL, JS, Git) and
                          select target fixes.
                        </p>
                      </div>

                      {/* PM Card */}
                      <div className="border border-[#FFB347]/20 bg-[#16120E]/20 p-3 rounded">
                        <div className="flex items-center gap-2 mb-1">
                          <svg
                            className="w-4 h-4 text-[#FFB347]"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <line x1="8" y1="6" x2="21" y2="6" strokeWidth="2.5" />
                            <line
                              x1="8"
                              y1="12"
                              x2="21"
                              y2="12"
                              strokeWidth="2.5"
                            />
                            <line
                              x1="8"
                              y1="18"
                              x2="21"
                              y2="18"
                              strokeWidth="2.5"
                            />
                            <line x1="3" y1="6" x2="3.01" y2="6" strokeWidth="3" />
                            <line
                              x1="3"
                              y1="12"
                              x2="3.01"
                              y2="12"
                              strokeWidth="3"
                            />
                            <line
                              x1="3"
                              y1="18"
                              x2="3.01"
                              y2="18"
                              strokeWidth="3"
                            />
                          </svg>
                          <span className="text-[#FFB347] text-xs font-bold uppercase tracking-wider">
                            PM INTERN
                          </span>
                        </div>
                        <p className="text-xs text-[#A9A9B5]">
                          Scope Creep. Assess incoming feature requests and block
                          out-of-scope tickets.
                        </p>
                      </div>

                      {/* QA Card */}
                      <div className="border border-[#47D5FF]/20 bg-[#0E161C]/20 p-3 rounded">
                        <div className="flex items-center gap-2 mb-1">
                          <svg
                            className="w-4 h-4 text-[#47D5FF]"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <circle cx="11" cy="11" r="8" />
                            <line x1="21" y1="21" x2="16.65" y2="16.65" />
                          </svg>
                          <span className="text-[#47D5FF] text-xs font-bold uppercase tracking-wider">
                            QA INTERN
                          </span>
                        </div>
                        <p className="text-xs text-[#A9A9B5]">
                          Edge Cases. Input extreme parameters and boundary values
                          to stress-test forms.
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeTab === "bugs" && (
                  <motion.div
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-3"
                  >
                    {/* Primary Highlighted Card */}
                    <div className="border border-[#FF4D4D]/25 bg-[#1C0F10]/20 p-3.5 rounded">
                      <div className="flex items-center gap-2 mb-1">
                        <svg
                          className="w-4 h-4 text-[#FF4D4D]"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
                          <line x1="12" y1="9" x2="12" y2="13" strokeWidth="2" />
                          <line
                            x1="12"
                            y1="17"
                            x2="12.01"
                            y2="17"
                            strokeWidth="2"
                          />
                        </svg>
                        <span className="text-[#FF4D4D] text-xs font-bold uppercase tracking-wider">
                          SYSTEM DISRUPTIONS
                        </span>
                      </div>
                      <p className="text-xs text-[#A9A9B5]">
                        Morale drops and layouts break when bugs trigger. Active
                        player interfaces may suffer Blur, Screen Shake, or key
                        lockouts.
                      </p>
                    </div>

                    {/* Action Panel Card */}
                    <div className="border border-zinc-800 bg-[#07070A]/50 p-4 rounded">
                      <div className="flex items-center gap-2 mb-1">
                        <svg
                          className="w-4 h-4 text-[#5BFFB5]"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                        </svg>
                        <span className="text-[#5BFFB5] text-xs font-bold uppercase tracking-wider">
                          REACTION REMEDIES
                        </span>
                      </div>
                      <p className="text-xs text-[#A9A9B5] leading-relaxed">
                        Teammates can spend Action Points (AP) to cast cards and
                        resolve bugs to clear screen disruptions.
                      </p>
                    </div>
                  </motion.div>
                )}
              </div>

              {/* Modal footer */}
              <div className="px-6 py-3 border-t border-zinc-900 bg-[#050508] flex items-center justify-between font-mono text-[9px] text-[#8A8A9A]/50">
                <span>SYSTEM VERSION: 1.0_STABLE</span>
                <span>SECURED PROTOCOL</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
