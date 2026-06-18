"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Button } from "@/components/ui/Button";
import {
  AlertTriangle,
  CheckCircle,
  XCircle,
  Lightbulb,
  Clock,
  Zap,
  Shield,
} from "lucide-react";
import type { Puzzle } from "@/lib/game/puzzles/types";
import { evaluateAnswer } from "@/lib/game/puzzles";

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
  any: {
    accent: "text-coral-primary",
    border: "border-coral-primary",
    bg: "bg-coral-primary/10",
    badge: "bg-coral-primary/20 text-coral-primary border-coral-primary/40",
    label: "All Roles",
    icon: AlertTriangle,
  },
} as const;

const LOOP_LABEL: Record<string, string> = {
  "1": "Loop 1",
  "2": "Loop 2",
  "3": "Loop 3+",
  subboss: "Sub-Boss",
  finalboss: "Final Boss",
};

// ─── Props ─────────────────────────────────────────────────────────────────
interface PuzzlePanelProps {
  puzzle: Puzzle;
  /** Player's available AP — used to gate hint button */
  playerAP: number;
  /** Called when the player submits an answer */
  onSubmit: (result: { isCorrect: boolean; score: number; selectedIds: string[] }) => void;
  /** Called when the player spends AP for a hint */
  onHint: () => void;
  /** Called when the puzzle timer runs out */
  onTimeout: () => void;
  /** Called when ready for the next puzzle */
  onNext: () => void;
}

// ─── Component ─────────────────────────────────────────────────────────────
export default function PuzzlePanel({
  puzzle,
  playerAP,
  onSubmit,
  onHint,
  onTimeout,
  onNext,
}: PuzzlePanelProps) {
  // State is initialised from props directly; parent must set key={puzzle.id}
  // so React remounts this component cleanly on every puzzle change.
  const [selected, setSelected] = useState<string[]>([]);
  const [phase, setPhase] = useState<"active" | "correct" | "wrong">("active");
  const [timeLeft, setTimeLeft] = useState(puzzle.timer);
  const [hintUsed, setHintUsed] = useState(false);
  const [result, setResult] = useState<{ isCorrect: boolean; score: number } | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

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

  // Timer colour
  const timerUrgency =
    timeLeft <= 10
      ? "text-coral-primary animate-pulse"
      : timeLeft <= 20
      ? "text-amber-primary"
      : "text-zinc-400";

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

  // ── Helpers ──────────────────────────────────────────────────────────────
  const isOptionSelected = (id: string) => selected.includes(id);
  const isOptionCorrect = (id: string) =>
    puzzle.options.find((o) => o.id === id)?.isCorrect ?? false;

  function optionClasses(id: string): string {
    const base =
      "relative flex items-start gap-3 p-3 rounded-sm border cursor-pointer transition-all duration-150 font-mono text-xs select-none group";

    if (phase === "active") {
      const sel = isOptionSelected(id);
      return sel
        ? `${base} ${role.border} ${role.bg} text-zinc-100`
        : `${base} border-zinc-800 hover:border-zinc-600 hover:bg-zinc-800/40 text-zinc-400 hover:text-zinc-200`;
    }

    // Result phase
    const correct = isOptionCorrect(id);
    const sel = isOptionSelected(id);

    if (correct) return `${base} border-cyan-primary bg-cyan-primary/10 text-cyan-primary`;
    if (sel && !correct)
      return `${base} border-coral-primary bg-coral-primary/10 text-coral-primary`;
    return `${base} border-zinc-800 text-zinc-600 opacity-60`;
  }

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <div
      className={`flex flex-col h-full w-full relative overflow-hidden${
        puzzle.hasBugDisruption && phase === "active" ? " puzzle-disruption" : ""
      }`}
    >
      {/* ── Ticket Header ────────────────────────────────────────────────── */}
      <div className="shrink-0 p-4 border-b border-zinc-800 bg-bg-darkest">
        <div className="flex items-center justify-between gap-4 mb-1.5">
          <div className="flex items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-1 border px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest rounded-sm ${role.badge}`}
            >
              <RoleIcon className="w-2.5 h-2.5" />
              {role.label}
            </span>
            <span className="bg-zinc-800 text-zinc-500 px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest rounded-sm">
              {LOOP_LABEL[String(puzzle.loop)] ?? ""}
            </span>
            <span className="text-zinc-600 font-mono text-[9px]">{puzzle.id}</span>
          </div>

          {/* Timer */}
          <div className={`flex items-center gap-1.5 font-mono font-bold text-sm ${timerUrgency}`}>
            <Clock className="w-3.5 h-3.5" />
            <span>{String(timeLeft).padStart(2, "0")}s</span>
          </div>
        </div>

        <h3 className="font-bold text-base text-zinc-100 leading-tight">{puzzle.title}</h3>

        {/* Timer bar */}
        <div className="mt-2.5 h-0.5 w-full bg-zinc-800 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-1000 ${timerBarColour}`}
            style={{ width: `${timerPct}%` }}
          />
        </div>
      </div>

      {/* ── Scrollable Content ────────────────────────────────────────────── */}
      <div className="flex-grow overflow-y-auto px-5 py-4 space-y-4 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-zinc-700">

        {/* Scenario */}
        <p className="text-zinc-300 text-xs leading-relaxed">{puzzle.scenario}</p>

        {/* Broken code block */}
        {puzzle.brokenCode && (
          <div className="bg-bg-darkest border border-zinc-800 rounded-sm overflow-hidden">
            <div className="flex items-center gap-1.5 px-3 py-2 border-b border-zinc-800">
              <div className="w-2 h-2 rounded-full bg-coral-primary/60" />
              <div className="w-2 h-2 rounded-full bg-amber-primary/60" />
              <div className="w-2 h-2 rounded-full bg-cyan-primary/60" />
              <span className="ml-2 font-mono text-[9px] text-zinc-600 uppercase tracking-widest">
                broken code
              </span>
            </div>
            <pre className="p-4 font-mono text-xs text-zinc-300 overflow-x-auto whitespace-pre-wrap leading-relaxed">
              {puzzle.brokenCode}
            </pre>
          </div>
        )}

        {/* Context clue */}
        {puzzle.context && (
          <p className="text-zinc-500 font-mono text-[10px] italic border-l-2 border-zinc-700 pl-3">
            {puzzle.context}
          </p>
        )}

        {/* Task instruction */}
        <p className={`font-bold text-xs uppercase tracking-wide ${role.accent}`}>
          {puzzle.task}
        </p>

        {/* Multi-select hint */}
        {puzzle.type === "multi" && phase === "active" && (
          <p className="text-zinc-600 text-[10px] font-mono">
            Select all that apply — multiple correct answers
          </p>
        )}

        {/* Options */}
        <div className="space-y-2 pb-1">
          {puzzle.options.map((opt) => (
            <button
              key={opt.id}
              onClick={() => toggleOption(opt.id)}
              disabled={phase !== "active"}
              className={optionClasses(opt.id)}
              aria-pressed={isOptionSelected(opt.id)}
            >
              {/* Selection indicator */}
              <span
                className={`shrink-0 mt-0.5 w-4 h-4 rounded-sm border flex items-center justify-center text-[10px] font-bold transition-colors ${
                  phase === "active"
                    ? isOptionSelected(opt.id)
                      ? `${role.border} ${role.accent} bg-current/20`
                      : "border-zinc-700 text-transparent"
                    : isOptionCorrect(opt.id)
                    ? "border-cyan-primary text-cyan-primary"
                    : isOptionSelected(opt.id)
                    ? "border-coral-primary text-coral-primary"
                    : "border-zinc-700 text-transparent"
                }`}
              >
                {phase !== "active" && isOptionCorrect(opt.id) ? "✓" : isOptionSelected(opt.id) ? (phase === "active" ? "·" : "✗") : ""}
              </span>

              {/* Label + optional code snippet */}
              <span className="flex-grow leading-relaxed">
                <span className="font-mono text-[11px]">{opt.label}</span>
                {opt.code && (
                  <span className="block mt-1.5 text-[10px] text-zinc-400 bg-black/30 px-2 py-1 rounded-sm border border-zinc-800 whitespace-pre font-mono">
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
          ))}
        </div>

        {/* Explanation revealed on completion */}
        {phase !== "active" && (
          <div
            className={`mt-2 p-3 rounded-sm border text-xs leading-relaxed ${
              phase === "correct"
                ? "border-cyan-primary/30 bg-cyan-primary/5 text-cyan-primary/90"
                : "border-coral-primary/30 bg-coral-primary/5 text-coral-primary/90"
            }`}
          >
            <p className="font-bold mb-1 uppercase text-[9px] tracking-widest opacity-60">
              {phase === "correct" ? "Why it works" : "What went wrong"}
            </p>
            {puzzle.explanation}
          </div>
        )}
      </div>

      {/* ── Footer / Action Bar ───────────────────────────────────────────── */}
      <div className="shrink-0 p-4 border-t border-zinc-800 bg-bg-darkest flex items-center gap-3 justify-between">
        {phase === "active" ? (
          <>
            <div className="flex gap-3">
              <Button
                variant="primary"
                disabled={selected.length === 0}
                onClick={handleSubmit}
                className="px-6 py-2.5 text-xs uppercase tracking-widest font-bold bloom-cyan disabled:opacity-40"
              >
                Submit Fix
              </Button>

              {!hintUsed && (
                <Button
                  variant="terminal"
                  onClick={handleHint}
                  disabled={
                    puzzle.hintCost > 0 && playerAP < puzzle.hintCost
                  }
                  className="px-4 py-2.5 text-xs flex items-center gap-1.5 border-zinc-700 text-zinc-400 hover:text-zinc-200 disabled:opacity-40"
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  {puzzle.hintCost === 0 ? "Free Hint" : `Hint (${puzzle.hintCost} AP)`}
                </Button>
              )}
            </div>

            <span className="font-mono text-[10px] text-zinc-600">
              {puzzle.type === "multi" ? `${selected.length} selected` : selected.length === 1 ? "Ready" : "Pick an option"}
            </span>
          </>
        ) : (
          <>
            {/* Result badge */}
            <div
              className={`flex items-center gap-2 font-bold text-xs uppercase tracking-widest ${
                phase === "correct" ? "text-cyan-primary" : "text-coral-primary"
              }`}
            >
              {phase === "correct" ? (
                <CheckCircle className="w-4 h-4" />
              ) : (
                <XCircle className="w-4 h-4" />
              )}
              {phase === "correct"
                ? result?.score === 1
                  ? "Full Commit +20 Velocity"
                  : `Partial Commit +${Math.round((result?.score ?? 0) * 20)} Velocity`
                : "Commit Rejected — Bug persists"}
            </div>

            <Button
              variant={phase === "correct" ? "primary" : "terminal"}
              onClick={onNext}
              className="px-6 py-2.5 text-xs uppercase tracking-widest font-bold"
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
  );
}
