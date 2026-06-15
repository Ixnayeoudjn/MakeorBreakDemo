"use client";

import { useEffect, useState, type CSSProperties } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useRouter } from 'next/navigation';

function useGlitchText(text: string, interval = 3500) {
  const [display, setDisplay] = useState(text);
  const chars = '!@#$%^&*<>?/|{}[]~`░▒▓█■□';
  useEffect(() => {
    const trigger = () => {
      let step = 0;
      const steps = 14;
      const t = setInterval(() => {
        setDisplay(
          text.split('').map((c, i) =>
            i < (step / steps) * text.length ? c :
            Math.random() < 0.4 ? chars[Math.floor(Math.random() * chars.length)] : c
          ).join('')
        );
        step++;
        if (step > steps) { clearInterval(t); setDisplay(text); }
      }, 40);
    };
    trigger();
    const loop = setInterval(trigger, interval + Math.random() * 1500);
    return () => clearInterval(loop);
  }, [text]);
  return display;
}

function AnimatedGrid() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {/* Grid */}
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: `linear-gradient(rgba(91,255,181,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(91,255,181,0.035) 1px, transparent 1px)`,
        backgroundSize: '48px 48px',
      }} />
      {/* Moving scanline */}
      <motion.div
        style={{ position: 'absolute', left: 0, right: 0, height: 2, background: 'linear-gradient(90deg, transparent 0%, rgba(91,255,181,0.12) 30%, rgba(91,255,181,0.25) 50%, rgba(91,255,181,0.12) 70%, transparent 100%)' }}
        animate={{ top: ['-2%', '102%'] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
      />
      {/* Secondary scanline */}
      <motion.div
        style={{ position: 'absolute', left: 0, right: 0, height: 1, background: 'linear-gradient(90deg, transparent, rgba(91,255,181,0.06), transparent)' }}
        animate={{ top: ['-1%', '101%'] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'linear', delay: 3 }}
      />
      {/* CRT vignette */}
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(0,0,0,0.75) 100%)' }} />
      {/* Scanline texture */}
      <div style={{ position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.12) 2px, rgba(0,0,0,0.12) 4px)', opacity: 0.6 }} />
    </div>
  );
}

function CornerDecor({ pos }: { pos: 'tl' | 'tr' | 'bl' | 'br' }) {
  const style: CSSProperties = {
    position: 'absolute',
    width: 40, height: 40,
    borderColor: 'rgba(91,255,181,0.25)',
    borderStyle: 'solid',
    ...(pos === 'tl' ? { top: 24, left: 24, borderWidth: '1px 0 0 1px' } : {}),
    ...(pos === 'tr' ? { top: 24, right: 24, borderWidth: '1px 1px 0 0' } : {}),
    ...(pos === 'bl' ? { bottom: 24, left: 24, borderWidth: '0 0 1px 1px' } : {}),
    ...(pos === 'br' ? { bottom: 24, right: 24, borderWidth: '0 1px 1px 0' } : {}),
  };
  return <div style={style} />;
}

export default function Home() {
  const router = useRouter();
  const titleLine1 = useGlitchText('MAKE OR BREAK', 4000);
  const titleLine2 = useGlitchText('THE INTERN TRIALS', 5500);
  const [showHowToPlay, setShowHowToPlay] = useState(false);
  const [activeTab, setActiveTab] = useState<'mission' | 'roles' | 'bugs'>('mission');

  const onEnterLobby = () => {
    router.push('/join');
  };

  const onHowToPlay = () => {
    setShowHowToPlay(true);
  };

  return (
    <main
      className="relative w-full flex flex-col items-center justify-center overflow-hidden min-h-screen"
      style={{ background: '#0D0D14' }}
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
        style={{ height: 44, borderBottom: '1px solid rgba(91,255,181,0.08)', background: 'rgba(10,10,18,0.8)', backdropFilter: 'blur(4px)', zIndex: 10 }}
      >
        <div className="flex items-center gap-6">
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: '#3A3A4A', letterSpacing: '0.2em' }}>
            MAKE_GUILD://DARK_REPOSITORY_v1.0
          </div>
          <div style={{ width: 1, height: 12, background: 'rgba(91,255,181,0.15)' }} />
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: '#2A2A3A', letterSpacing: '0.12em' }}>
            SECTOR_01 // INTERN_TRIALS
          </div>
        </div>
        <div className="flex items-center gap-3">
          <motion.div
            animate={{ opacity: [1, 0.3, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            style={{ width: 6, height: 6, borderRadius: '50%', background: '#5BFFB5', boxShadow: '0 0 8px rgba(91,255,181,0.8)' }}
          />
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: '#5BFFB5', letterSpacing: '0.12em' }}>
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
        transition={{ duration: 1, ease: 'easeOut' }}
      >
        {/* Studio label */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: '#FFB347', letterSpacing: '0.35em', textTransform: 'uppercase' }}
        >
          ◆ MAKE GUILD PRESENTS ◆
        </motion.div>

        {/* Title */}
        <div className="flex flex-col items-center" style={{ gap: 8, textAlign: 'center' }}>
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.6 }}
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(44px, 7.5vw, 100px)',
              fontWeight: 700,
              color: '#E8E8F0',
              letterSpacing: '-0.02em',
              lineHeight: 1,
              textTransform: 'uppercase',
              userSelect: 'none',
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
            <div style={{ flex: 1, height: 1, background: 'linear-gradient(90deg, transparent, rgba(91,255,181,0.4))' }} />
            <div
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(14px, 2.5vw, 32px)',
                fontWeight: 500,
                color: '#5BFFB5',
                letterSpacing: '0.28em',
                textTransform: 'uppercase',
                whiteSpace: 'nowrap'
              }}
            >
              {titleLine2}
            </div>
            <div style={{ flex: 1, height: 1, background: 'linear-gradient(90deg, rgba(91,255,181,0.4), transparent)' }} />
          </motion.div>
        </div>

        {/* Tagline */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="flex flex-col items-center"
          style={{ gap: 6, textAlign: 'center' }}
        >
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '14px', color: '#8A8A9A', letterSpacing: '0.04em' }}>
            Ship before the boss kills team morale.
          </div>
          <div className="max-w-md text-xs sm:text-sm" style={{ fontFamily: 'var(--font-mono)', color: '#3A3A4A', letterSpacing: '0.06em' }}>
            Survive the Dark Repository. Solve the tickets. Deploy the final build. Escape.
          </div>
        </motion.div>

        {/* Boss transmission */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.9 }}
          style={{
            border: '1px solid rgba(255,77,77,0.2)',
            background: 'rgba(255,77,77,0.04)',
            padding: '16px 24px',
            maxWidth: 460,
            textAlign: 'center',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1, background: 'linear-gradient(90deg, transparent, rgba(255,77,77,0.5), transparent)' }} />
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '8px', color: 'rgba(255,77,77,0.5)', letterSpacing: '0.2em', marginBottom: 10 }}>
            // INTERCEPTED TRANSMISSION — SCOPE_ARCHITECT.exe
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', color: '#FF4D4D', lineHeight: 1.6 }}>
            "Your commits have been flagged for review.<br />All 47 fields are required."
          </div>
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 1, background: 'linear-gradient(90deg, transparent, rgba(255,77,77,0.3), transparent)' }} />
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
              fontFamily: 'var(--font-display)',
              fontSize: '13px',
              fontWeight: 700,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              padding: '14px 40px',
              background: '#5BFFB5',
              color: '#0D0D14',
              border: 'none',
              cursor: 'pointer',
              boxShadow: '0 0 24px rgba(91,255,181,0.35), 0 0 60px rgba(91,255,181,0.1)',
              transition: 'all 0.2s',
              position: 'relative',
              overflow: 'hidden',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.boxShadow = '0 0 36px rgba(91,255,181,0.55), 0 0 80px rgba(91,255,181,0.15)';
              e.currentTarget.style.transform = 'translateY(-1px)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.boxShadow = '0 0 24px rgba(91,255,181,0.35), 0 0 60px rgba(91,255,181,0.1)';
              e.currentTarget.style.transform = '';
            }}
          >
            ▶ ENTER LOBBY
          </button>

          <button
            onClick={onHowToPlay}
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '13px',
              fontWeight: 700,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              padding: '14px 40px',
              background: 'transparent',
              color: '#8A8A9A',
              border: '1px solid rgba(91,255,181,0.2)',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(91,255,181,0.5)'; e.currentTarget.style.color = '#5BFFB5'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(91,255,181,0.2)'; e.currentTarget.style.color = '#8A8A9A'; }}
          >
            ? HOW TO PLAY
          </button>
        </motion.div>

        {/* Spec badges */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.3 }}
          className="flex flex-wrap items-center justify-center gap-3 sm:gap-6"
        >
          {['1–3 PLAYERS', 'CO-OP SURVIVAL', 'DESKTOP WEB', 'BUILD: 2026.06.11'].map((b, i) => (
            <div key={b} className="flex items-center gap-3 sm:gap-6">
              {i > 0 && <div style={{ width: 1, height: 10, background: '#2A2A3A' }} />}
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: '#3A3A4A', letterSpacing: '0.12em' }}>{b}</div>
            </div>
          ))}
        </motion.div>
      </motion.div>

      {/* Bottom bar */}
      <div
        className="absolute bottom-0 left-0 right-0 flex items-center justify-between px-8"
        style={{ height: 36, borderTop: '1px solid rgba(91,255,181,0.06)', background: 'rgba(10,10,18,0.6)', zIndex: 10 }}
      >
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '8px', color: '#2A2A3A', letterSpacing: '0.1em' }}>
          MAKE_GUILD_STUDIO // THE DARK REPOSITORY IS WATCHING
        </div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '8px', color: '#2A2A3A', letterSpacing: '0.1em' }}>
          ACADEMY_SHOP + KNOWLEDGE_CENTER: COMING V2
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
              initial={{ scale: 0.95, y: 20, rotateX: 10 }}
              animate={{ scale: 1, y: 0, rotateX: 0 }}
              exit={{ scale: 0.95, y: 20, rotateX: 10 }}
              transition={{ type: 'spring', damping: 25, stiffness: 350 }}
              className="relative w-full max-w-2xl overflow-hidden rounded-lg border border-[#5BFFB5]/30 bg-[#0E0E16] text-[#E8E8F0] shadow-[0_0_50px_rgba(91,255,181,0.15)] flex flex-col"
              style={{ maxHeight: '85vh' }}
            >
              {/* Scanline CRT overlay for modal */}
              <div className="absolute inset-0 pointer-events-none bg-repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.15) 2px, rgba(0,0,0,0.15) 4px) opacity-30" />

              {/* Modal header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-[#5BFFB5]/10 bg-[#0A0A10]">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-[#5BFFB5] animate-ping" />
                  <span className="font-mono text-xs uppercase tracking-widest text-[#5BFFB5]">
                    DB_MANUAL://HOW_TO_SURVIVE.md
                  </span>
                </div>
                <button
                  onClick={() => setShowHowToPlay(false)}
                  className="font-mono text-xs text-[#8A8A9A] hover:text-[#FF4D4D] transition-colors border border-transparent hover:border-[#FF4D4D]/30 px-2 py-1 bg-[#151522]"
                >
                  [ ESC_CLOSE ]
                </button>
              </div>

              {/* Navigation Tabs */}
              <div className="flex border-b border-[#5BFFB5]/10 bg-[#0A0A10]/50 font-mono text-xs">
                {(['mission', 'roles', 'bugs'] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`flex-1 py-3 text-center border-b-2 tracking-widest uppercase transition-all ${
                      activeTab === tab
                        ? 'border-[#5BFFB5] text-[#5BFFB5] bg-[#12121E]'
                        : 'border-transparent text-[#6A6A7A] hover:text-[#8A8A9A] hover:bg-[#0F0F1A]'
                    }`}
                  >
                    // {tab}
                  </button>
                ))}
              </div>

              {/* Scrollable manual content */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6 font-mono text-sm leading-relaxed scrollbar-thin">
                {activeTab === 'mission' && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-4"
                  >
                    <div className="border border-[#5BFFB5]/15 bg-[#5BFFB5]/5 p-4 rounded">
                      <span className="text-[#5BFFB5] font-bold">▶ OBJECTIVE: THE FINAL DEPLOYMENT</span>
                      <p className="mt-2 text-xs text-[#A9A9B5]">
                        You and your fellow interns must work together to complete tasks, survive bugs, and drive the project sprint gauge from 0% to 100% to successfully deploy before the Micromanager kills team morale.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="border border-[#FFB347]/20 bg-[#FFB347]/5 p-4 rounded">
                        <span className="text-[#FFB347] font-bold">🏆 VICTORY</span>
                        <ul className="mt-2 space-y-1 text-xs text-[#A9A9B5] list-disc list-inside">
                          <li>Reduce the Micromanager's HP to 0.</li>
                          <li>Reach 100% Sprint progress.</li>
                          <li>Keep at least one teammate alive.</li>
                        </ul>
                      </div>
                      <div className="border border-[#FF4D4D]/20 bg-[#FF4D4D]/5 p-4 rounded">
                        <span className="text-[#FF4D4D] font-bold">💀 DEFEAT</span>
                        <ul className="mt-2 space-y-1 text-xs text-[#A9A9B5] list-disc list-inside">
                          <li>The entire team's HP drops to 0.</li>
                          <li>The project deadline runs out.</li>
                        </ul>
                      </div>
                    </div>

                    <div className="border border-zinc-800 p-4 rounded space-y-2">
                      <span className="text-[#8A8A9A] font-bold">⚙️ TURN STRUCTURE</span>
                      <p className="text-xs text-[#8A8A9A]">
                        Each turn, the active player draws a ticket containing a role-specific puzzle to solve before their personal timer runs out. Teammates can assist or use skill cards to mitigate threats.
                      </p>
                    </div>
                  </motion.div>
                )}

                {activeTab === 'roles' && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-4"
                  >
                    <div className="border border-[#5BFFB5]/20 bg-[#0E1B15] p-4 rounded">
                      <div className="flex justify-between items-center">
                        <span className="text-[#5BFFB5] font-bold">⚡ WEB DEV INTERN (Builders Core)</span>
                        <span className="text-xs px-2 py-0.5 bg-[#5BFFB5]/20 text-[#5BFFB5] rounded font-bold">ACTIVE V1</span>
                      </div>
                      <p className="mt-2 text-xs text-[#A9A9B5]">
                        <strong>Puzzle Type:</strong> Debug code blocks (Next.js, SQL, Git). Drag the correct fix into the syntax error or query to resolve tickets.
                      </p>
                    </div>

                    <div className="border border-[#FFB347]/20 bg-[#1D160E] p-4 rounded">
                      <div className="flex justify-between items-center">
                        <span className="text-[#FFB347] font-bold">🪵 PM INTERN (Strategists Core)</span>
                        <span className="text-xs px-2 py-0.5 bg-[#FFB347]/20 text-[#FFB347] rounded font-bold">ACTIVE V1</span>
                      </div>
                      <p className="mt-2 text-xs text-[#A9A9B5]">
                        <strong>Puzzle Type:</strong> Defend against Scope Creep. Assess incoming feature requests and shield the timeline by blocking out-of-scope tasks.
                      </p>
                    </div>

                    <div className="border border-[#47D5FF]/20 bg-[#0E1A22] p-4 rounded">
                      <div className="flex justify-between items-center">
                        <span className="text-[#47D5FF] font-bold">❄️ QA INTERN (Enforcers Core)</span>
                        <span className="text-xs px-2 py-0.5 bg-[#47D5FF]/20 text-[#47D5FF] rounded font-bold">ACTIVE V1</span>
                      </div>
                      <p className="mt-2 text-xs text-[#A9A9B5]">
                        <strong>Puzzle Type:</strong> Edge Case Hunt. Write boundary testing values (empty, too long, special characters) to crash-test buggy forms.
                      </p>
                    </div>

                    <div className="text-center py-2 text-xs text-[#5BFFB5]/40 border border-dashed border-[#5BFFB5]/25 rounded">
                      🔒 Mobile Dev, DevOps, Product Owner, Operations & Biz Dev locked until V2.
                    </div>
                  </motion.div>
                )}

                {activeTab === 'bugs' && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-4"
                  >
                    <div className="border border-[#FF4D4D]/25 bg-[#FF4D4D]/5 p-4 rounded">
                      <span className="text-[#FF4D4D] font-bold">⚠️ BUG DISRUPTIONS</span>
                      <p className="mt-2 text-xs text-[#A9A9B5]">
                        Bugs act as mini sub-bosses that infect the active player's screen, inflicting direct penalties:
                      </p>
                      <ul className="mt-2 space-y-2 text-xs text-[#A9A9B5]">
                        <li><strong className="text-[#FF4D4D]">Blur Overlay:</strong> Blurs the puzzle code, making it difficult to analyze.</li>
                        <li><strong className="text-[#FF4D4D]">Screen Shake:</strong> The entire interface shakes erratically.</li>
                        <li><strong className="text-[#FF4D4D]">Button Lockout:</strong> Temporarily locks the submit key.</li>
                      </ul>
                    </div>

                    <div className="border border-[#5BFFB5]/20 bg-[#5BFFB5]/5 p-4 rounded">
                      <span className="text-[#5BFFB5] font-bold">🛡️ REACTION PHASE & AP CARDS</span>
                      <p className="mt-2 text-xs text-[#A9A9B5]">
                        Non-active players spend Action Points (AP) to cast skill cards to clear bugs, share clues, or offer direct assistance to speed up ticket resolution.
                      </p>
                    </div>

                    <div className="border border-zinc-800 p-4 rounded bg-[#0A0A10]">
                      <span className="text-[#8A8A9A] font-bold">⚡ BOSS EVENTS</span>
                      <p className="mt-2 text-xs text-[#8A8A9A]">
                        Crossing <strong>50%</strong> triggers a heavy Sub-Boss event. Crossing <strong>90%</strong> initiates the final Micromanager Boss confrontation, demanding high-level team coordination.
                      </p>
                    </div>
                  </motion.div>
                )}
              </div>

              {/* Modal footer */}
              <div className="px-6 py-4 border-t border-[#5BFFB5]/10 bg-[#0A0A10] flex items-center justify-between font-mono text-[10px] text-[#5BFFB5]/60">
                <span>VER: 1.0.0_STABLE</span>
                <span>SECURED CONNECTION PROTOCOL</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
