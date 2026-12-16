import React, { useEffect, useRef } from 'react';
import { Compass, Radio, ShieldAlert, X } from 'lucide-react';
import { soundEngine } from '../game/audio';

export type ProtocolTransitionPhase = 'browsing' | 'parody_flash' | 'countdown' | 'static_burst' | 'complete';

interface ProtocolTransitionHUDProps {
  phase: ProtocolTransitionPhase;
  secondsRemaining: number;
  parodyMessageIndex?: number;
  onDismissParodyFlash: () => void;
  onSkipToStaticNow?: () => void;
  onSkipToPortfolio?: () => void;
  reducedMotion?: boolean;
}

const PARODY_MESSAGES = [
  {
    code: 'Design Perception Check · Suite 8B',
    headline: 'Wait — did you inspect the typography, or are you skimming?',
    detail:
      'Minimalist white gallery privileges are closing in 10 seconds to reveal the interactive CAD & Design Protocol Chamber. Keep browsing while the grid calibrates.',
  },
  {
    code: 'Atelier Calibration · Suite 8B',
    headline: '4.7-second portfolio skim cadence detected.',
    detail:
      'Tasteful whitespace is only half the story. Polarity inverts to the interactive 3D Wireframe Chamber in 10 seconds.',
  },
];

const FIBONACCI_WEIGHTS = [1, 1, 2, 3, 5, 8, 5, 3, 2, 1, 1];

/**
 * Displays the Brand-Aligned Notice Modal, non-blocking Corner Analog+Digital 10s Clock Countdown,
 * and an Architectural Polarity-Inversion & CAD Wireframe Transition into the Jigsaw Chamber.
 */
export const ProtocolTransitionHUD: React.FC<ProtocolTransitionHUDProps> = ({
  phase,
  secondsRemaining,
  parodyMessageIndex = 0,
  onDismissParodyFlash,
  onSkipToStaticNow,
  onSkipToPortfolio,
  reducedMotion = false,
}) => {
  const transitionCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const msg = PARODY_MESSAGES[parodyMessageIndex % PARODY_MESSAGES.length];

  // Subtle clock pulse in the final 5 seconds of the countdown
  useEffect(() => {
    if (phase === 'countdown' && secondsRemaining > 0 && secondsRemaining <= 5) {
      soundEngine.playSawVoiceBlip();
    }
  }, [phase, secondsRemaining]);

  // High-DPI Architectural Fibonacci Shutter Sweep + Morph-Hero Orbital Wireframe Curtain during 'static_burst' (1450ms)
  useEffect(() => {
    if (phase !== 'static_burst') return;
    const canvas = transitionCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const totalWeight = FIBONACCI_WEIGHTS.reduce((a, b) => a + b, 0);
    const TOTAL_DURATION_MS = 1450;
    const INVERT_END_RATIO = 0.52; // ~754ms right before 780ms view swap
    const startMs = performance.now();

    let rafId = 0;

    const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
    const easeInOutCubic = (t: number) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    const renderFrame = (now: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = window.innerWidth;
      const height = window.innerHeight;
      if (canvas.width !== Math.floor(width * dpr) || canvas.height !== Math.floor(height * dpr)) {
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      const rawProgress = Math.min(1, Math.max(0, (now - startMs) / TOTAL_DURATION_MS));

      if (reducedMotion) {
        // Gentle opacity curtain for reduced-motion users
        const alpha =
          rawProgress < 0.5
            ? rawProgress * 2
            : Math.max(0, (1 - rawProgress) * 2);
        ctx.fillStyle = `rgba(7, 7, 11, ${alpha.toFixed(3)})`;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
        if (rawProgress < 1) {
          rafId = requestAnimationFrame(renderFrame);
        }
        return;
      }

      const isClosingPhase = rawProgress < INVERT_END_RATIO;
      const closeT = isClosingPhase ? rawProgress / INVERT_END_RATIO : 1;
      const openT = isClosingPhase ? 0 : (rawProgress - INVERT_END_RATIO) / (1 - INVERT_END_RATIO);
      const openEase = easeInOutCubic(openT);

      // 1. Fibonacci Proportional Obsidian Blades sweeping closed, then parting radially outward
      let cursorX = 0;
      const bladeCount = FIBONACCI_WEIGHTS.length;
      const midIndex = (bladeCount - 1) / 2;

      for (let i = 0; i < bladeCount; i++) {
        const colW = (FIBONACCI_WEIGHTS[i] / totalWeight) * width;
        const distFromCenter = Math.abs(i - midIndex) / midIndex;

        if (isClosingPhase) {
          // Staggered sweep from center outward
          const delay = distFromCenter * 0.34;
          const localClose = Math.min(1, Math.max(0, (closeT - delay) / (1 - 0.34)));
          const sweep = easeOutExpo(localClose);
          const fromTop = i % 2 === 0;
          const bladeH = height * sweep;
          const bladeY = fromTop ? 0 : height - bladeH;

          ctx.fillStyle = '#07070b';
          ctx.fillRect(cursorX - 0.5, bladeY, colW + 1, bladeH);

          // Fine vermilion laser leading edge while sweeping
          if (localClose > 0.02 && localClose < 0.99) {
            const edgeY = fromTop ? bladeH : bladeY;
            ctx.fillStyle = '#ff4d00';
            ctx.fillRect(cursorX, edgeY - 1.5, colW, 2.5);
          }

          // Subtle drafting column hairline
          if (localClose > 0.15) {
            ctx.strokeStyle = 'rgba(255, 77, 0, 0.14)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(cursorX, 0);
            ctx.lineTo(cursorX, height);
            ctx.stroke();
          }
        } else {
          // Parting curtain: center opens outward smoothly to unveil the dark Jigsaw chamber
          const delay = distFromCenter * 0.28;
          const localOpen = Math.min(1, Math.max(0, (openEase - delay) / (1 - 0.28)));
          const remainingH = height * (1 - localOpen);
          if (remainingH > 0.5) {
            const fromTop = i % 2 === 0;
            const bladeY = fromTop ? 0 : height - remainingH;

            ctx.fillStyle = '#07070b';
            ctx.fillRect(cursorX - 0.5, bladeY, colW + 1, remainingH);

            ctx.fillStyle = 'rgba(255, 77, 0, 0.65)';
            const edgeY = fromTop ? remainingH : bladeY;
            ctx.fillRect(cursorX, edgeY - 1, colW, 1.5);
          }
        }
        cursorX += colW;
      }

      // 2. Center Morph-Hero Orbital Rings + CAD Faceted Diamond Lock (Matching Sculpture & Talking Head)
      const cx = width * 0.5;
      const cy = height * 0.5;
      const baseRadius = Math.min(width, height) * 0.24;
      const morphPeak = Math.sin(rawProgress * Math.PI); // 0 -> 1 -> 0 smooth crest
      const ringAlpha = Math.min(1, morphPeak * 1.25);

      ctx.save();
      ctx.translate(cx, cy);

      // Subtle architectural crosshairs spanning screen
      ctx.strokeStyle = `rgba(255, 255, 255, ${(0.09 * ringAlpha).toFixed(3)})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-width * 0.42, 0);
      ctx.lineTo(-baseRadius * 1.25, 0);
      ctx.moveTo(baseRadius * 1.25, 0);
      ctx.lineTo(width * 0.42, 0);
      ctx.moveTo(0, -height * 0.36);
      ctx.lineTo(0, -baseRadius * 1.25);
      ctx.moveTo(0, baseRadius * 1.25);
      ctx.lineTo(0, height * 0.36);
      ctx.stroke();

      // Primary Vermilion Orbital Elliptical Ring
      ctx.save();
      ctx.rotate(rawProgress * 1.65 - 0.45);
      ctx.strokeStyle = `rgba(255, 77, 0, ${(0.72 * ringAlpha).toFixed(3)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, 0, baseRadius * (0.95 + openEase * 0.65), baseRadius * (0.58 + openEase * 0.42), 0.3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Secondary Electric Violet Orbital Elliptical Ring
      ctx.save();
      ctx.rotate(-rawProgress * 1.25 + 0.55);
      ctx.strokeStyle = `rgba(168, 85, 247, ${(0.55 * ringAlpha).toFixed(3)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(0, 0, baseRadius * (1.12 + openEase * 0.75), baseRadius * (0.64 + openEase * 0.48), -0.35, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Outer Golden-Ratio Reference Arc + Node Markers
      const nodeRingRadius = baseRadius * (0.86 + openEase * 0.72);
      ctx.strokeStyle = `rgba(223, 177, 91, ${(0.34 * ringAlpha).toFixed(3)})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, nodeRingRadius, 0, Math.PI * 2);
      ctx.stroke();

      // 8 Instanced CAD Diamond Junction Nodes along perimeter ring (Morph Hero signature)
      for (let n = 0; n < 8; n++) {
        const ang = (n / 8) * Math.PI * 2 + rawProgress * 1.1;
        const nx = Math.cos(ang) * nodeRingRadius;
        const ny = Math.sin(ang) * nodeRingRadius;
        ctx.save();
        ctx.translate(nx, ny);
        ctx.rotate(ang + Math.PI * 0.25);
        ctx.fillStyle = n % 2 === 0 ? `rgba(255, 77, 0, ${ringAlpha})` : `rgba(223, 177, 91, ${ringAlpha})`;
        ctx.fillRect(-3, -3, 6, 6);
        ctx.restore();
      }

      ctx.restore();
      ctx.restore();

      if (rawProgress < 1) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [phase, reducedMotion]);

  if (phase === 'browsing' || phase === 'complete') return null;

  // Clock progress calculations (10s -> 0s)
  const totalSeconds = 10;
  const clamped = Math.max(0, Math.min(totalSeconds, secondsRemaining));
  const progress = clamped / totalSeconds;
  const radius = 23;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);
  const secondHandDeg = ((totalSeconds - clamped) / totalSeconds) * 360;
  const isUrgent = clamped <= 5;

  return (
    <>
      {/* 1. ARCHITECTURAL PROTOCOL NOTICE MODAL */}
      {phase === 'parody_flash' && (
        <div
          role="alertdialog"
          aria-live="assertive"
          className="fixed inset-0 z-[90] flex items-center justify-center p-3 sm:p-6 bg-[#07070b]/80 backdrop-blur-md animate-in fade-in duration-150 overflow-x-hidden"
        >
          <div className="relative max-w-xl w-full min-w-0 bg-[#09090d] border border-[#ff4d00]/60 rounded-2xl p-5 sm:p-8 shadow-[0_24px_80px_rgba(0,0,0,0.65)] text-slate-100 atelier-modal-in">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#ff4d00]/15 border border-[#ff4d00]/60 flex items-center justify-center text-[#ff4d00] shrink-0">
                  <Compass className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[11px] font-mono font-semibold text-[#ff4d00] tracking-wide">
                    {msg.code}
                  </div>
                  <div className="text-[11px] font-mono text-zinc-400">
                    Atelier Polarity Shift · 10-Second Calibration
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={onDismissParodyFlash}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
                aria-label="Dismiss notice and continue browsing during countdown"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="py-5 space-y-3">
              <h2
                style={{ textWrap: 'balance' }}
                className="font-architectural-display text-xl sm:text-2xl font-bold text-white leading-snug tracking-tight"
              >
                {msg.headline}
              </h2>
              <p className="text-sm text-zinc-300 leading-relaxed">
                {msg.detail}
              </p>
            </div>

            <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-mono text-[#dfb15b]">
                <Radio className="w-4 h-4" />
                <span>10-second countdown active</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {onSkipToPortfolio && (
                  <button
                    type="button"
                    data-skip-trap="true"
                    onClick={onSkipToPortfolio}
                    className="px-4 py-2 rounded-full bg-white hover:bg-[#ff4d00] text-[#0a0a0b] hover:text-white text-xs font-semibold transition cursor-pointer"
                  >
                    Bow Out · Skip to Portfolio
                  </button>
                )}
                <button
                  type="button"
                  onClick={onDismissParodyFlash}
                  className="px-4 py-2 rounded-full bg-[#ff4d00] hover:bg-[#ff6a1a] text-white text-xs font-semibold transition cursor-pointer"
                >
                  Keep Browsing (10s)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. NON-BLOCKING CORNER CLOCK COUNTDOWN (Website stays 100% functional) */}
      {(phase === 'countdown' || phase === 'parody_flash') && (
        <aside
          aria-label="Jigsaw Protocol Override Countdown"
          className={`fixed bottom-3 right-3 sm:bottom-5 sm:right-5 max-w-[calc(100vw-1.5rem)] z-[85] rounded-2xl border backdrop-blur-xl shadow-2xl transition-all duration-300 p-3 sm:p-4 flex items-center gap-3 sm:gap-3.5 select-none ${
            isUrgent
              ? 'bg-[#0c080a]/95 border-[#ff4d00] shadow-[0_0_36px_rgba(255,77,0,0.38)]'
              : 'bg-[#090b10]/95 border-white/15 shadow-[0_12px_36px_rgba(0,0,0,0.45)]'
          }`}
        >
          {/* Analog + Ring Progress Clock Display */}
          <div className="relative w-14 h-14 shrink-0 flex items-center justify-center">
            <svg viewBox="0 0 60 60" className="w-full h-full -rotate-90" aria-hidden="true">
              {/* Outer track */}
              <circle
                cx="30"
                cy="30"
                r={radius}
                fill="rgba(10, 10, 14, 0.9)"
                stroke="rgba(161, 161, 170, 0.22)"
                strokeWidth="3"
              />
              {/* Depleting countdown arc */}
              <circle
                cx="30"
                cy="30"
                r={radius}
                fill="none"
                stroke={isUrgent ? '#ff4d00' : '#dfb15b'}
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-[stroke-dashoffset,stroke] duration-500 ease-linear"
              />
              {/* 12 subtle clock tick marks */}
              {Array.from({ length: 12 }).map((_, i) => {
                const angle = (i * 30 * Math.PI) / 180;
                const x1 = 30 + Math.cos(angle) * 16.5;
                const y1 = 30 + Math.sin(angle) * 16.5;
                const x2 = 30 + Math.cos(angle) * 19;
                const y2 = 30 + Math.sin(angle) * 19;
                return (
                  <line
                    key={i}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="rgba(228, 228, 231, 0.45)"
                    strokeWidth={i % 3 === 0 ? '1.5' : '0.9'}
                  />
                );
              })}
            </svg>

            {/* Sweeping analog clock second hand */}
            <div
              className="absolute inset-0 flex items-center justify-center pointer-events-none"
              style={{
                transform: `rotate(${secondHandDeg}deg)`,
                transition: reducedMotion ? 'none' : 'transform 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
              aria-hidden="true"
            >
              <div className="relative w-full h-full flex items-center justify-center">
                <div
                  className={`w-[2px] h-4 rounded-full -translate-y-2 ${
                    isUrgent ? 'bg-[#ff4d00]' : 'bg-[#dfb15b]'
                  }`}
                />
              </div>
            </div>
            <div
              className={`absolute w-2 h-2 rounded-full ${
                isUrgent ? 'bg-[#ff4d00]' : 'bg-[#dfb15b]'
              }`}
              aria-hidden="true"
            />
          </div>

          {/* Tabular Clock Readout & Controls */}
          <div className="min-w-0 sm:min-w-[168px]">
            <div className="flex items-center gap-1.5 text-[10px] font-mono tracking-wider text-zinc-400">
              <ShieldAlert className={`w-3 h-3 ${isUrgent ? 'text-[#ff4d00]' : 'text-[#dfb15b]'}`} />
              <span>{isUrgent ? 'Inverting Polarity' : 'Protocol Countdown'}</span>
            </div>
            <div
              className={`text-2xl font-mono font-bold tabular-nums tracking-tight leading-none mt-1 ${
                isUrgent ? 'text-[#ff4d00]' : 'text-white'
              }`}
            >
              00:{String(clamped).padStart(2, '0')}
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-[10px] font-mono">
              {onSkipToPortfolio && (
                <button
                  type="button"
                  data-skip-trap="true"
                  onClick={onSkipToPortfolio}
                  className="px-2.5 py-0.5 rounded-full bg-white hover:bg-[#ff4d00] text-[#0a0a0b] hover:text-white font-semibold transition cursor-pointer"
                >
                  Bow Out · Portfolio
                </button>
              )}
              {onSkipToStaticNow && (
                <button
                  type="button"
                  onClick={onSkipToStaticNow}
                  className="text-[#dfb15b] hover:text-[#ff4d00] underline cursor-pointer"
                >
                  Trigger now
                </button>
              )}
            </div>
          </div>
        </aside>
      )}

      {/* Subtle architectural drafting perimeter & golden-ratio hairlines during final 3 seconds */}
      {phase === 'countdown' && clamped <= 3 && !reducedMotion && (
        <div
          className="fixed inset-0 z-[70] pointer-events-none transition-opacity duration-300"
          style={{ opacity: clamped === 3 ? 0.25 : clamped === 2 ? 0.45 : 0.72 }}
          aria-hidden="true"
        >
          <div
            className="absolute inset-3 sm:inset-5 border border-[#ff4d00]/50 rounded-2xl transition-all duration-300"
          />
          <div className="absolute inset-y-0 left-[38.2%] w-px bg-[#ff4d00]/20" />
          <div className="absolute inset-x-0 top-[38.2%] h-px bg-[#ff4d00]/15" />
        </div>
      )}

      {/* 3. ARCHITECTURAL POLARITY INVERSION & CAD WIREFRAME SHUTTER CURTAIN */}
      {phase === 'static_burst' && (
        <div
          className="fixed inset-0 z-[100] pointer-events-auto overflow-hidden"
          aria-hidden="true"
        >
          <canvas
            ref={transitionCanvasRef}
            className="w-full h-full block"
          />

          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center pointer-events-none">
            <div className="space-y-2.5 max-w-lg px-7 py-5 rounded-2xl bg-[#07070b]/85 border border-[#ff4d00]/45 backdrop-blur-md shadow-[0_20px_60px_rgba(0,0,0,0.65)] atelier-panel-swap">
              <div className="text-[11px] font-mono tracking-widest text-[#dfb15b]">
                Polarity Inverted · Suite 8B
              </div>
              <div className="font-architectural-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                Entering the Design Protocol<span className="text-[#ff4d00]">.</span>
              </div>
              <div className="mx-auto w-20 h-px bg-gradient-to-r from-transparent via-[#ff4d00] to-transparent" />
            </div>
          </div>
        </div>
      )}
    </>
  );
};
