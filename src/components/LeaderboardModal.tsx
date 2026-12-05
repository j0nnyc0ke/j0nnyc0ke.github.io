import React, { useState, useEffect } from 'react';
import { getLeaderboard, clearLeaderboard, LeaderboardEntry } from '../game/leaderboard';
import { Trophy, Medal, X, RotateCcw, Sparkles } from 'lucide-react';

interface LeaderboardModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({ isOpen, onClose }) => {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setEntries(getLeaderboard());
      setConfirmReset(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleClear = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    clearLeaderboard();
    setEntries(getLeaderboard());
    setConfirmReset(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-[#0c0c10] border border-white/15 rounded-3xl p-6 shadow-2xl relative overflow-hidden text-zinc-100">
        {/* Glow Accent */}
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-[#ff4d00]/12 rounded-full blur-2xl pointer-events-none" />

        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-4 relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#ff4d00]/15 border border-[#ff4d00]/35 flex items-center justify-center text-[#ff4d00]">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-architectural-display text-base font-bold text-white">
                Arcade Hall of Fame
              </h3>
              <p className="text-xs font-mono text-zinc-400">Design Invaders High Scores</p>
            </div>
          </div>
          <button
            id="close-leaderboard-btn"
            type="button"
            onClick={onClose}
            className="p-2 rounded-full text-zinc-400 hover:text-white hover:bg-white/[0.08] transition cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Entries List */}
        <div className="space-y-2 max-h-72 overflow-y-auto pr-1 relative z-10">
          {entries.map((entry, idx) => (
            <div
              key={entry.id}
              className={`flex items-center justify-between p-3 rounded-2xl border transition ${
                idx === 0
                  ? 'bg-[#ff4d00]/15 border-[#ff4d00]/60 text-white'
                  : idx === 1
                  ? 'bg-white/[0.06] border-white/20 text-zinc-100'
                  : idx === 2
                  ? 'bg-white/[0.03] border-white/12 text-zinc-200'
                  : 'bg-[#08080b] border-white/[0.07] text-zinc-400'
              }`}
            >
              <div className="flex items-center gap-3">
                <span
                  className={`w-7 text-center font-mono font-bold text-xs tabular-nums ${
                    idx === 0 ? 'text-[#ff4d00]' : idx < 3 ? 'text-white' : 'text-zinc-500'
                  }`}
                >
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <div>
                  <span className="font-mono font-bold text-sm tracking-wider text-white">
                    {entry.initials || entry.name}
                  </span>
                  <span className="text-[10px] text-zinc-400 font-mono ml-2">
                    Wave {entry.wave}
                  </span>
                </div>
              </div>

              <div className="text-right">
                <span className={`font-mono font-bold text-sm tabular-nums ${idx === 0 ? 'text-[#ff4d00]' : 'text-white'}`}>
                  {entry.score.toLocaleString()}
                </span>
                <span className="text-[10px] text-zinc-400 block font-mono">
                  {entry.projectsUnlocked ?? entry.unlockedCount} Unlocked
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between pt-4 mt-4 border-t border-white/10 relative z-10">
          <button
            type="button"
            onClick={handleClear}
            className={`text-[11px] transition flex items-center gap-1 font-mono cursor-pointer ${
              confirmReset ? 'text-[#ff4d00] font-semibold' : 'text-zinc-500 hover:text-[#ff4d00]'
            }`}
          >
            <RotateCcw className="w-3 h-3" />
            {confirmReset ? 'Click Again to Confirm Reset' : 'Reset Defaults'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="py-2 px-5 rounded-full bg-white hover:bg-[#ff4d00] text-[#0a0a0b] hover:text-white font-semibold text-xs transition cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
