import React, { useState } from 'react';
import { ARCVExperience } from './ARCVExperience';
import { CVDocument } from './CVDocument';
import { soundEngine } from '../game/audio';
import {
  Sparkles,
  FileText,
  Printer,
  Lock,
  Play,
  Gamepad2,
  ArrowLeft,
} from 'lucide-react';

interface CVViewerProps {
  onBack: () => void;
  onSelectProject: (projectId: string) => void;
  onOpenAssetManager?: () => void;
  customLinks?: { title: string; url: string; note: string }[];
  isEarned?: boolean;
  score?: number;
  requiredScore?: number;
  onPlayToEarn?: () => void;
  onPlayPong?: () => void;
  onUnlockCV?: () => void;
  initialMode?: 'ar' | 'document';
}

export const CVViewer: React.FC<CVViewerProps> = ({
  onBack,
  onSelectProject,
  onOpenAssetManager,
  isEarned = false,
  score = 0,
  requiredScore = 500,
  onPlayToEarn,
  onPlayPong,
  onUnlockCV,
  initialMode = 'document',
}) => {
  // Sub-view: 'ar' (Augmented Reality 3D & Camera) | 'document' (Print / Clean PDF Document)
  const [cvMode, setCvMode] = useState<'ar' | 'document'>(initialMode);
  const [bypassUnlock, setBypassUnlock] = useState<boolean>(false);

  if (!isEarned && !bypassUnlock) {
    const progress = Math.min(100, Math.round((score / requiredScore) * 100));
    return (
      <div className="w-full max-w-3xl mx-auto flex flex-col items-center justify-center py-12 px-4 animate-in fade-in duration-300">
        <div className="w-full bg-[#0c0c10] border border-white/10 rounded-3xl p-8 sm:p-12 shadow-2xl text-center relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-72 h-72 bg-[#ff4d00]/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-white/[0.04] rounded-full blur-3xl pointer-events-none" />

          {/* Official Monogram Logo in Lock Screen */}
          <div className="w-16 h-24 mx-auto mb-5 flex items-center justify-center">
            <img src="./image.png?v=3" alt="JC Logo" className="w-full h-full object-contain" />
          </div>

          <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#ff4d00] mb-3">
            Executive Credentials &amp; AR Target
          </div>

          <h2 className="font-architectural-display text-2xl sm:text-4xl font-extrabold text-white tracking-tight mb-3">
            Jonny Coke — Executive CV &amp; AR Studio
          </h2>

          <p className="text-sm text-zinc-400 max-w-lg mx-auto leading-relaxed mb-7">
            Review Jonny Coke&apos;s verified 25+ year leadership career timeline, physical AR marker target, and scannable QR code. Play any arcade challenge to earn entry, or activate direct recruiter access below.
          </p>

          {/* Progress Bar */}
          <div className="w-full max-w-md mx-auto bg-[#08080b] border border-white/10 rounded-2xl p-4 mb-6 text-left">
            <div className="flex items-center justify-between text-xs font-mono mb-2">
              <span className="text-zinc-400">Current Arcade Score</span>
              <span className="text-[#ff4d00] font-bold tabular-nums">
                {score.toLocaleString()} / {requiredScore.toLocaleString()} PTS ({progress}%)
              </span>
            </div>
            <div className="w-full h-2 bg-white/[0.06] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#ff4d00] transition-all duration-500 rounded-full"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Instant Recruiter Direct Unlock */}
          <div className="mb-7 p-4 rounded-2xl bg-[#08080b] border border-white/10 max-w-md mx-auto flex flex-col items-center gap-3">
            <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-zinc-400">
              Direct Recruiter &amp; Client Review
            </span>
            <button
              id="cv-direct-unlock-btn"
              type="button"
              onClick={() => {
                soundEngine.playLevelUp();
                setBypassUnlock(true);
                onUnlockCV?.();
              }}
              className="w-full py-3 px-6 rounded-full bg-white hover:bg-[#ff4d00] text-[#0a0a0b] hover:text-white font-semibold text-xs flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              View Full CV &amp; QR Code Instantly
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            {onPlayPong && (
              <button
                id="cv-play-pong-btn"
                type="button"
                onClick={onPlayPong}
                className="w-full sm:w-auto px-5 py-2.5 rounded-full bg-white/[0.04] hover:bg-white/[0.08] text-white font-semibold text-xs flex items-center justify-center gap-2 transition border border-white/10 hover:border-[#ff4d00] cursor-pointer"
              >
                <Gamepad2 className="w-4 h-4 text-[#ff4d00]" />
                Play Pong vs A.T.S. Bot
              </button>
            )}
            <button
              id="cv-play-to-earn-btn"
              type="button"
              onClick={onPlayToEarn || onBack}
              className="w-full sm:w-auto px-5 py-2.5 rounded-full bg-white/[0.04] hover:bg-white/[0.08] text-white font-semibold text-xs flex items-center justify-center gap-2 transition border border-white/10 hover:border-[#ff4d00] cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current text-[#ff4d00]" />
              Play Design Invaders
            </button>
            <button
              type="button"
              onClick={onBack}
              className="w-full sm:w-auto px-5 py-2.5 rounded-full bg-[#08080b] hover:bg-white/[0.06] border border-white/10 text-zinc-400 hover:text-white text-xs font-semibold transition cursor-pointer"
            >
              Return
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto flex flex-col gap-6 animate-in fade-in duration-300">
      {/* 1. TOP CV MODE SWITCHER BAR */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4 print:hidden">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-zinc-400 hover:text-[#ff4d00] transition group self-start cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back to 3D Stage
        </button>

        {/* Central Segmented Mode Switcher */}
        <div className="flex flex-wrap items-center justify-center bg-[#0c0c10] p-1 rounded-2xl sm:rounded-full border border-white/10 text-xs font-semibold gap-1 max-w-full">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setCvMode('ar');
            }}
            className={`px-3 sm:px-4 py-2 rounded-full transition flex items-center gap-1.5 sm:gap-2 cursor-pointer ${
              cvMode === 'ar'
                ? 'bg-[#ff4d00] text-white'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>Augmented Reality (AR) CV</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setCvMode('document');
            }}
            className={`px-3 sm:px-4 py-2 rounded-full transition flex items-center gap-1.5 sm:gap-2 cursor-pointer ${
              cvMode === 'document'
                ? 'bg-white text-[#0a0a0b]'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <FileText className="w-3.5 h-3.5 shrink-0" />
            <span>Print / PDF Document</span>
          </button>
        </div>

        {/* Quick Print Shortcut */}
        <button
          type="button"
          onClick={() => {
            if (cvMode !== 'document') setCvMode('document');
            setTimeout(() => window.print(), 100);
          }}
          className="px-4 py-2 rounded-full text-xs font-semibold bg-[#0c0c10] hover:bg-white hover:text-[#0a0a0b] text-zinc-200 border border-white/15 transition flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
          title="Print or Save as Clean PDF"
        >
          <Printer className="w-3.5 h-3.5 text-[#ff4d00]" />
          <span>Save PDF</span>
        </button>
      </div>

      {/* 2. ACTIVE VIEW MODE */}
      {cvMode === 'ar' && (
        <ARCVExperience
          onSelectProject={onSelectProject}
          onOpenDocumentView={() => setCvMode('document')}
          onOpenAssetManager={onOpenAssetManager}
        />
      )}

      {cvMode === 'document' && (
        <CVDocument
          onBack={onBack}
          onSelectProject={onSelectProject}
          onOpenAssetManager={onOpenAssetManager}
          onLaunchAR={() => setCvMode('ar')}
        />
      )}
    </div>
  );
};
