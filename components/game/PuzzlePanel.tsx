"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { Button } from "@/components/ui/Button";
import {
  AlertTriangle,
  CheckCircle,
  XCircle,
  Lightbulb,
  Zap,
  Shield,
  Check,
} from "lucide-react";
import type { Puzzle } from "@/lib/game/puzzles/types";
import { evaluateAnswer } from "@/lib/game/puzzles";
import { BugOverlay } from "@/components/game/BugOverlay";


// ─── Role colour tokens ────────────────────────────────────────────────────
const ROLE_META = {
  webdev: {
    accent: "text-cyan-primary",
    border: "border-cyan-primary",
    bg: "bg-cyan-primary/10",
    badge: "bg-cyan-primary/20 text-cyan-primary border-cyan-primary/40",
    label: "Web Dev",
    icon: Zap,
  },
  pm: {
    accent: "text-amber-primary",
    border: "border-amber-primary",
    bg: "bg-amber-primary/10",
    badge: "bg-amber-primary/20 text-amber-primary border-amber-primary/40",
    label: "PM",
    icon: Shield,
  },
  qa: {
    accent: "text-purple-400",
    border: "border-purple-500",
    bg: "bg-purple-500/10",
    badge: "bg-purple-500/20 text-purple-400 border-purple-500/40",
    label: "QA",
    icon: Shield,
  },
  bizdev: {
    accent: "text-emerald-400",
    border: "border-emerald-500",
    bg: "bg-emerald-500/10",
    badge: "bg-emerald-500/20 text-emerald-400 border-emerald-500/40",
    label: "Biz Dev",
    icon: Zap,
  },
  operations: {
    accent: "text-blue-400",
    border: "border-blue-500",
    bg: "bg-blue-500/10",
    badge: "bg-blue-500/20 text-blue-400 border-blue-500/40",
    label: "Operations",
    icon: Shield,
  },
  any: {
    accent: "text-coral-primary",
    border: "border-coral-primary",
    bg: "bg-coral-primary/10",
    badge: "bg-coral-primary/20 text-coral-primary border-coral-primary/40",
    label: "All Roles",
    icon: AlertTriangle,
  },
} as const;

const FACTION_COLORS = {
  webdev: {
    text: "text-cyan-primary",
    border: "border-cyan-primary",
    bgSelected: "bg-cyan-primary/8",
    bgHover: "hover:bg-[#2a2a27]",
    hoverBorder: "hover:border-cyan-primary",
    shadow: "shadow-[0_0_10px_rgba(91,255,181,0.15)]",
    hoverShadow: "hover:shadow-[0_0_10px_rgba(91,255,181,0.15)]",
  },
  pm: {
    text: "text-amber-primary",
    border: "border-amber-primary",
    bgSelected: "bg-amber-primary/8",
    bgHover: "hover:bg-[#2a2a27]",
    hoverBorder: "hover:border-amber-primary",
    shadow: "shadow-[0_0_10px_rgba(245,158,11,0.15)]",
    hoverShadow: "hover:shadow-[0_0_10px_rgba(245,158,11,0.15)]",
  },
  qa: {
    text: "text-purple-400",
    border: "border-purple-500",
    bgSelected: "bg-purple-500/8",
    bgHover: "hover:bg-[#2a2a27]",
    hoverBorder: "hover:border-purple-400",
    shadow: "shadow-[0_0_10px_rgba(168,85,247,0.15)]",
    hoverShadow: "hover:shadow-[0_0_10px_rgba(168,85,247,0.15)]",
  },
  bizdev: {
    text: "text-emerald-400",
    border: "border-emerald-500",
    bgSelected: "bg-emerald-500/8",
    bgHover: "hover:bg-[#2a2a27]",
    hoverBorder: "hover:border-emerald-400",
    shadow: "shadow-[0_0_10px_rgba(52,211,153,0.15)]",
    hoverShadow: "hover:shadow-[0_0_10px_rgba(52,211,153,0.15)]",
  },
  operations: {
    text: "text-blue-400",
    border: "border-blue-500",
    bgSelected: "bg-blue-500/8",
    bgHover: "hover:bg-[#2a2a27]",
    hoverBorder: "hover:border-blue-400",
    shadow: "shadow-[0_0_10px_rgba(96,165,250,0.15)]",
    hoverShadow: "hover:shadow-[0_0_10px_rgba(96,165,250,0.15)]",
  },
  any: {
    text: "text-coral-primary",
    border: "border-coral-primary",
    bgSelected: "bg-coral-primary/8",
    bgHover: "hover:bg-[#2a2a27]",
    hoverBorder: "hover:border-coral-primary",
    shadow: "shadow-[0_0_10px_rgba(255,107,107,0.15)]",
    hoverShadow: "hover:shadow-[0_0_10px_rgba(255,107,107,0.15)]",
  },
} as const;

const LEVEL_LABEL: Record<string, string> = {
  "1": "Level 1",
  "2": "Level 2",
  "3": "Level 3+",
  subboss: "Sub-Boss",
  finalboss: "Final Boss",
};

const cLog = "console" + ".log";

const BUGGY_PATTERNS = [
  "Authorization",
  "localhost:3001",
  "localhost:3000",
  "localhost:8080",
  "email = email",
  "res.json()",
  "count + 1",
  "method: 'GET'",
  "user.name",
  cLog + "('Server running on port 3000'",
  "user.js",
  "db.query('SELECT * FROM users WHERE team_id = $1'",
  "setResults(data)",
  "next()",
  "<<<<<<<",
  "=======",
  ">>>>>>>",
  "// Reality: many things can go wrong",
  "Valid transitions:"
];

interface PuzzlePanelProps {
  puzzle: Puzzle;
  playerAP: number;
  ticketNumber: number;
  onSubmit: (result: { isCorrect: boolean; score: number; selectedIds: string[] }) => void;
  onHint: () => void;
  onTimeout: () => void;
  onNext: () => void;
  activeEffects?: string;
  classId?: string;
  playerId?: string;
  ticketTimerEndsAt?: string | null;
}

export default function PuzzlePanel({
  puzzle,
  playerAP,
  ticketNumber,
  onSubmit,
  onHint,
  onTimeout,
  onNext,
  activeEffects = "",
  classId = "",
  playerId = "",
  ticketTimerEndsAt = null,
}: PuzzlePanelProps) {
  const [selected, setSelected] = useState<string[]>([]);
  const [phase, setPhase] = useState<"active" | "correct" | "wrong">("active");
  const [timeLeft, setTimeLeft] = useState(puzzle.timer);
  const [hintUsed, setHintUsed] = useState(false);
  const [result, setResult] = useState<{ isCorrect: boolean; score: number } | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const effectsList = useMemo(() => {
    return activeEffects ? activeEffects.split(",").filter(Boolean) : [];
  }, [activeEffects]);

  // Sync timer with server endsAt
  useEffect(() => {
    if (!ticketTimerEndsAt || phase !== "active") return;
    const endMs = new Date(ticketTimerEndsAt).getTime();
    const remaining = Math.max(0, Math.ceil((endMs - Date.now()) / 1000));
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTimeLeft(remaining);
  }, [ticketTimerEndsAt, phase]);

  const bugType = useMemo(() => {
    const isBugCleared =
      effectsList.includes("bug_cleared") ||
      effectsList.includes("freeze_frame") ||
      (effectsList.includes("bedrock_stance") && classId === "pm");

    if (phase !== "active" || isBugCleared) return null;

    // Stable seed from puzzle ID — same puzzle always gets same disruption type/roll
    const charSum = puzzle.id.split("").reduce((sum, char) => sum + char.charCodeAt(0), 0);

    // Explicitly flagged puzzles always disrupt
    const loopNum = typeof puzzle.loop === "number" ? puzzle.loop : 0;
    const shouldDisrupt =
      puzzle.hasBugDisruption ||
      // 30% chance for any loop-2 puzzle, 50% for loop-3+, always for subboss/finalboss
      (loopNum >= 2 && (charSum % 10) < 3) ||
      (loopNum >= 3 && (charSum % 10) < 5) ||
      puzzle.loop === "subboss" ||
      puzzle.loop === "finalboss";

    if (!shouldDisrupt) return null;

    const types: ("blur" | "shake" | "lockout")[] = ["blur", "shake", "lockout"];
    const chosenType = types[charSum % types.length];

    if (chosenType === "lockout" && (effectsList.includes(`static_shield:${playerId}`) || effectsList.includes(`iron_clause:${playerId}`))) {
      return null;
    }
    return chosenType;
  }, [puzzle.id, puzzle.hasBugDisruption, puzzle.loop, phase, effectsList, classId, playerId]);



  const role = ROLE_META[puzzle.role] ?? ROLE_META.any;
  const RoleIcon = role.icon;

  // Timer countdown
  useEffect(() => {
    if (phase !== "active") {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }

    intervalRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(intervalRef.current!);
          setPhase("wrong");
          onTimeout();
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [phase, onTimeout]);

  // Timer colour states
  const timerUrgency =
    timeLeft <= 10
      ? "text-coral-primary animate-pulse"
      : timeLeft <= 20
      ? "text-amber-primary"
      : "text-white";

  // Timer bar width
  const timerPct = Math.max(0, (timeLeft / puzzle.timer) * 100);
  const timerBarColour =
    timerPct > 50
      ? "bg-cyan-primary"
      : timerPct > 25
      ? "bg-amber-primary"
      : "bg-coral-primary";

  // Option toggle
  const toggleOption = useCallback(
    (id: string) => {
      if (phase !== "active") return;
      if (puzzle.type === "single") {
        setSelected([id]);
      } else {
        setSelected((prev) =>
          prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
        );
      }
    },
    [phase, puzzle.type]
  );

  // Submit
  const handleSubmit = useCallback(() => {
    if (phase !== "active" || selected.length === 0) return;
    const res = evaluateAnswer(puzzle, selected);
    setResult(res);
    setPhase(res.isCorrect ? "correct" : "wrong");
    onSubmit({ ...res, selectedIds: selected });
  }, [phase, selected, puzzle, onSubmit]);

  // Hint
  const handleHint = useCallback(() => {
    if (hintUsed || phase !== "active") return;
    if (puzzle.hintCost > 0 && playerAP < puzzle.hintCost) return;
    setHintUsed(true);
    onHint();
  }, [hintUsed, phase, puzzle.hintCost, playerAP, onHint]);

  // Helpers
  const isOptionSelected = (id: string) => selected.includes(id);
  const isOptionCorrect = (id: string) =>
    puzzle.options.find((o) => o.id === id)?.isCorrect ?? false;

  function optionClasses(id: string): string {
    const base =
      "w-full relative flex items-start gap-3 p-3 rounded-none border-[1px] cursor-pointer transition-all duration-150 font-mono text-xs select-none group text-left";

    const factionColor = FACTION_COLORS[puzzle.role] ?? FACTION_COLORS.any;

    if (phase === "active") {
      const sel = isOptionSelected(id);
      return sel
        ? `${base} ${factionColor.border} ${factionColor.bgSelected} ${factionColor.text} ${factionColor.shadow}`
        : `${base} border-[#3A3A4A] bg-[#232323] ${factionColor.bgHover} ${factionColor.hoverBorder} ${factionColor.hoverShadow} text-zinc-300 hover:text-zinc-100`;
    }

    const correct = isOptionCorrect(id);
    const sel = isOptionSelected(id);

    if (correct) return `${base} border-cyan-primary bg-cyan-primary/15 text-cyan-primary bloom-cyan`;
    if (sel && !correct)
      return `${base} border-coral-primary bg-coral-primary/10 text-coral-primary animate-shake`;
    return `${base} border-zinc-900 bg-zinc-950/40 text-zinc-650 opacity-40`;
  }

  return (
    <div
      className={`flex flex-col h-full w-full relative overflow-hidden bg-[#0D0D14] ambient-zone-1-border ${
        !!bugType ? " puzzle-disruption" : ""
      }`}
    >
      <BugOverlay type={bugType} isActive={!!bugType}>
        <div className="flex flex-col h-full w-full">

      <style>{`
        @keyframes card-shake {
          0%, 100% { transform: translateX(0); }
          20%, 60% { transform: translateX(-4px); }
          40%, 80% { transform: translateX(4px); }
        }
        .animate-shake {
          animation: card-shake 0.3s ease-in-out;
        }
      `}</style>

      {/* ── Ticket Header ────────────────────────────────────────────────── */}
      <div className="shrink-0 p-4 pb-3 border-b border-zinc-900 bg-[#0C0D1B]">
        <div className="flex items-start justify-between gap-6">
          <div className="flex-grow">
            {/* Badges and Ticket/Level info side-by-side */}
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={`inline-flex items-center gap-1 border px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest rounded-none ${role.badge}`}
              >
                <RoleIcon className="w-2.5 h-2.5" />
                {role.label}
              </span>

              <span className="text-zinc-700 font-mono text-[9px]">&bull;</span>

              <span className="font-mono text-[10px] tracking-wider uppercase text-zinc-400 font-semibold">
                TICKET #{ticketNumber}
              </span>

              <span className="text-zinc-700 font-mono text-[9px]">&bull;</span>

              <span className="font-mono text-[10px] tracking-wider uppercase text-zinc-400 font-semibold">
                {LEVEL_LABEL[String(puzzle.loop)]}
              </span>
            </div>
          </div>

          {/* Standalone large timer top-right */}
          <div className="shrink-0 mt-0.5">
            <div className={`font-mono text-2xl font-extrabold tracking-widest ${timerUrgency} drop-shadow-[0_0_8px_rgba(0,0,0,0.9)]`}>
              {String(timeLeft).padStart(2, "0")}s
            </div>
          </div>
        </div>

        {/* Puzzle H1 Title (Space Grotesk bold) */}
        <h1 className="font-display font-bold text-lg md:text-xl text-zinc-100 leading-tight mt-2.5 mb-1">
          {puzzle.title}
        </h1>

        {/* Timer progress bar */}
        <div className="mt-2.5 h-0.5 w-full bg-zinc-950 rounded-none overflow-hidden">
          <div
            className={`h-full rounded-none transition-all duration-1000 ${timerBarColour}`}
            style={{ width: `${timerPct}%` }}
          />
        </div>
      </div>

      {/* ── Scrollable Content ────────────────────────────────────────────── */}
      <div className="flex-grow overflow-y-auto px-5 py-3 space-y-3 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-zinc-850">
        {/* Scenario / Description (white, text-sm, text-justify, w-full, padding) */}
        <div className="py-0.5">
          <p className="text-white text-sm leading-relaxed font-sans font-medium text-justify w-full">
            {puzzle.scenario}
          </p>
        </div>

        {/* Broken code block (macOS Terminal-like window) */}
        {puzzle.brokenCode && (
          <div className="bg-[#16161a] border border-[#2d2d34] rounded-lg overflow-hidden my-2.5 shadow-lg">
            {/* macOS Title Bar */}
            <div className="flex items-center justify-between px-4 py-2 bg-[#212128] border-b border-[#2d2d34] select-none">
              {/* Traffic Light Windows Controls */}
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-[#FF5F56] border border-[#E0443E]" />
                <div className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E] border border-[#DEA123]" />
                <div className="w-2.5 h-2.5 rounded-full bg-[#27C93F] border border-[#1AAB29]" />
              </div>

              {/* Center terminal window label */}
              <span className="font-mono text-[9px] text-zinc-400 font-semibold tracking-wide">
                zsh &mdash; {puzzle.role}.ts
              </span>

              {/* Empty placeholder to balance spacing */}
              <div className="w-[44px]"></div>
            </div>

            {/* Terminal Body */}
            <pre className="p-3 md:p-3.5 bg-[#0F0F13] font-mono text-[11px] text-zinc-300 overflow-x-auto whitespace-pre-wrap leading-relaxed select-all">
              {puzzle.brokenCode.split("\n").map((line, idx) => {
                const isBuggy = BUGGY_PATTERNS.some((pat) => line.includes(pat));
                return (
                  <div
                    key={idx}
                    className={`px-3 py-0.5 -mx-3 ${
                      isBuggy
                        ? "bg-coral-primary/10 border-l-2 border-l-coral-primary text-zinc-100 font-semibold"
                        : ""
                    }`}
                  >
                    {line || " "}
                  </div>
                );
              })}
            </pre>
          </div>
        )}

        {/* Context clue */}
        {puzzle.context && (
          <p className="text-zinc-500 font-mono text-[9px] italic border-l-2 border-zinc-800 pl-3 my-2">
            {puzzle.context}
          </p>
        )}

        {/* Task instruction */}
        <p className="font-sans text-[13px] text-zinc-400 leading-relaxed my-2">
          {puzzle.task}
          {puzzle.type === "multi" && phase === "active" && (
            <span className="ml-1.5">
              (Select all that apply — multiple correct answers)
            </span>
          )}
        </p>


        {/* Answer Choices Zone */}
        <div className="pt-2 border-t border-zinc-900/50">


          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pb-1">
            {puzzle.options.map((opt, index) => {
              const letter = String.fromCharCode(65 + index);
              const factionColor = FACTION_COLORS[puzzle.role] ?? FACTION_COLORS.any;
              return (
                <button
                  key={opt.id}
                  onClick={() => toggleOption(opt.id)}
                  disabled={phase !== "active"}
                  className={optionClasses(opt.id)}
                  aria-pressed={isOptionSelected(opt.id)}
                >
                  {/* Selection indicator */}
                  {phase === "active" ? (
                    isOptionSelected(opt.id) ? (
                      <Check className={`shrink-0 mt-0.5 w-4 h-4 ${factionColor.text}`} />
                    ) : (
                      <span className="shrink-0 mt-0.5 w-4 h-4 rounded-none border border-zinc-650 bg-[#161614]" />
                    )
                  ) : (
                    <span
                      className={`shrink-0 mt-0.5 w-4 h-4 rounded-none border flex items-center justify-center text-[10px] font-bold transition-colors ${
                        isOptionCorrect(opt.id)
                          ? "border-cyan-primary text-cyan-primary bg-cyan-primary/20"
                          : isOptionSelected(opt.id)
                          ? "border-coral-primary text-coral-primary bg-coral-primary/20"
                          : "border-zinc-900 text-transparent"
                      }`}
                    >
                      {isOptionCorrect(opt.id) ? "✓" : isOptionSelected(opt.id) ? "✗" : ""}
                    </span>
                  )}

                  {/* Label + optional code snippet */}
                  <span className="flex-grow text-left leading-relaxed">
                    <span className="flex items-baseline gap-2">
                      <span className={`font-sans font-extrabold ${factionColor.text} text-xs shrink-0`}>
                        {letter}
                      </span>
                      <span className="font-mono text-[11px]">{opt.label}</span>
                    </span>
                    {opt.code && (
                      <span className="block mt-1.5 text-[10px] text-zinc-400 bg-black/30 px-2 py-1 rounded-none border border-zinc-900 whitespace-pre font-mono">
                        {opt.code}
                      </span>
                    )}
                  </span>

                  {/* Result icon */}
                  {phase !== "active" && (
                    <span className="shrink-0 ml-auto">
                      {isOptionCorrect(opt.id) ? (
                        <CheckCircle className="w-3.5 h-3.5 text-cyan-primary" />
                      ) : isOptionSelected(opt.id) ? (
                        <XCircle className="w-3.5 h-3.5 text-coral-primary" />
                      ) : null}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Explanation revealed on completion */}
        {phase !== "active" && (
          <div
            className={`mt-4 p-4 rounded-none border text-xs leading-relaxed font-mono ${
              phase === "correct"
                ? "border-cyan-primary/20 bg-cyan-primary/5 text-cyan-primary/90"
                : "border-coral-primary/20 bg-coral-primary/5 text-coral-primary/90"
            }`}
          >
            <p className="font-display font-bold mb-1 uppercase text-[8px] tracking-widest opacity-60">
              {phase === "correct" ? "Why it works" : "What went wrong"}
            </p>
            {puzzle.explanation}
          </div>
        )}
      </div>

      {/* ── Footer / Action Bar (Fixed Sticky Bottom Bar) ───────────────────── */}
      <div className="shrink-0 p-4 border-t border-zinc-900 bg-[#0C0D1B] flex items-center gap-3 justify-between">
        {phase === "active" ? (
          <>
            <div className="flex items-center gap-3 w-full">
              {/* SUBMIT FIX: full-width primary button, bg #5BFFB5, dark text */}
              <button
                disabled={selected.length === 0}
                onClick={handleSubmit}
                className="flex-grow py-3 text-sm uppercase tracking-wider font-display font-bold bg-[#5BFFB5] text-[#0D0D14] hover:bg-[#5BFFB5]/90 border border-[#5BFFB5] disabled:bg-[#3A3A4A] disabled:border-[#3A3A4A] disabled:text-zinc-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors rounded-none cursor-pointer text-center"
              >
                Submit Fix
              </button>

              {/* Free Hint: outline-only secondary button */}
              {!hintUsed && (
                <button
                  onClick={handleHint}
                  disabled={
                    puzzle.hintCost > 0 && playerAP < puzzle.hintCost
                  }
                  className="px-5 py-3 text-sm uppercase tracking-wider font-display font-bold border border-[#5BFFB5] text-[#5BFFB5] hover:bg-[#5BFFB5]/10 disabled:opacity-40 disabled:border-zinc-850 disabled:text-zinc-650 transition-colors rounded-none cursor-pointer text-center flex items-center gap-2"
                >
                  <Lightbulb className="w-4 h-4" />
                  <span>{puzzle.hintCost === 0 ? "Free Hint" : `Hint (${puzzle.hintCost} AP)`}</span>
                </button>
              )}
            </div>
          </>
        ) : (
          <>
            {/* Answer Feedback Line - Reactive */}
            <div className="flex items-center gap-2">
              {phase === "correct" ? (
                <span className="font-mono text-xs font-bold text-cyan-primary uppercase tracking-wider animate-pulse flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4" />
                  Commit Correct +{Math.round((result?.score ?? 1) * 20)}% Velocity
                </span>
              ) : (
                <span className="font-mono text-xs font-bold text-coral-primary uppercase tracking-widest glitch-text flex items-center gap-1.5">
                  <XCircle className="w-4 h-4" />
                  Commit Rejected - Persistence failure
                </span>
              )}
            </div>

            <Button
              variant={phase === "correct" ? "primary" : "terminal"}
              onClick={onNext}
              className="px-6 py-2.5 text-xs uppercase tracking-widest font-bold rounded-none cursor-pointer"
            >
              Next Ticket
            </Button>
          </>
        )}
      </div>

      {/* ── Bug Disruption Overlay (visual only) ─────────────────────────── */}
      {puzzle.hasBugDisruption && phase === "active" && timeLeft <= 15 && (
        <div className="absolute inset-0 pointer-events-none z-10">
          <div className="absolute inset-0 bg-coral-primary/3 animate-pulse" />
          <div className="absolute top-0 left-0 right-0 h-px bg-coral-primary/40 animate-pulse" />
        </div>
      )}
        </div>
      </BugOverlay>
    </div>
  );
}
