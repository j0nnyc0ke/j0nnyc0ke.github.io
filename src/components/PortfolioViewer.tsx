import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  PORTFOLIO_PROJECTS,
  CREATOR_PROFILE,
  GEOSCIENTIST_PDF_ARCHIVE,
  MASTER_PORTFOLIO_PAGES,
} from '../data/portfolioData';
import { ArtworkGallery } from './ArtworkGallery';
import { EmbeddedUrlModal } from './EmbeddedUrlModal';
import {
  ExternalLink,
  Lock,
  Unlock,
  CheckCircle2,
  FileText,
  Sparkles,
  Heart,
  BookOpen,
  Move3d,
  UploadCloud,
  FileDown,
  Play,
  KeyRound,
  Filter,
  Monitor,
  Eye,
  Gamepad2,
  Rocket,
  Bot,
  Trophy,
  ChevronLeft,
  ChevronRight,
  X,
  Maximize2,
  Globe,
  Download,
} from 'lucide-react';

interface Props {
  unlockedProjectIds: string[];
  selectedProjectId?: string;
  onSelectProject?: (id: string) => void;
  onBackToGame: () => void;
  onOpen3DStage: () => void;
  onOpenCV: () => void;
  onOpenAssetManager?: () => void;
  onBowOutUnlock?: () => void;
  highScore: number;
  isEarned?: boolean;
  score?: number;
  requiredScore?: number;
  onPlayToEarn?: () => void;
  playedGames?: string[];
  onNavigateToGame?: (gameId: string) => void;
}

export const PortfolioViewer: React.FC<Props> = ({
  unlockedProjectIds,
  selectedProjectId,
  onSelectProject,
  onBackToGame,
  onOpen3DStage,
  onOpenCV,
  onOpenAssetManager,
  onBowOutUnlock,
  isEarned = false,
  score = 0,
  requiredScore = 300,
  onPlayToEarn,
  playedGames = [],
  onNavigateToGame,
}) => {
  const [activeTab, setActiveTab] = useState<string>(
    selectedProjectId || PORTFOLIO_PROJECTS.find(p => p.isLeadShowcase)?.id || PORTFOLIO_PROJECTS[0].id
  );
  const [filterCategory, setFilterCategory] = useState<string>('lead_curated');
  const [navDirection, setNavDirection] = useState<number>(0);
  const [embeddedPreview, setEmbeddedPreview] = useState<{ url: string; title: string } | null>(
    null
  );
  const [showMasterPdfModal, setShowMasterPdfModal] = useState<boolean>(false);
  const [currentPdfPage, setCurrentPdfPage] = useState<number>(1);
  const [showUxRationale, setShowUxRationale] = useState<boolean>(false);

  // Sensory calibration simulator state (for HeartNeuro)
  const [sensoryMode, setSensoryMode] = useState<'soft' | 'calm' | 'standard'>('soft');
  const [activeIntentBadge, setActiveIntentBadge] = useState<string>('Detailed Discussions');

  const leadCount = PORTFOLIO_PROJECTS.filter(p => p.isLeadShowcase).length;

  const categories = [
    { id: 'lead_curated', label: `Lead UI/UX Focus (${leadCount})` },
    { id: 'all', label: `All Works (${PORTFOLIO_PROJECTS.length})` },
    { id: 'Sensory-Conscious Product Architecture', label: 'HeartNeuro UX' },
    { id: 'Augmented Reality & Healthcare UX', label: 'Dietetics · One Blue Dot' },
    { id: 'Diplomacy & Global Public Service', label: 'Commonwealth Says No More!' },
    { id: 'Public Transit & Accessible Documents', label: 'TfL · On Route' },
    { id: 'Scientific Publishing & Editorial Systems', label: 'Geoscientist PPA' },
  ];

  const filteredProjects = PORTFOLIO_PROJECTS.filter(p => {
    if (filterCategory === 'all') return true;
    if (filterCategory === 'lead_curated') return p.isLeadShowcase === true;
    return p.category === filterCategory;
  });

  const activeProject =
    PORTFOLIO_PROJECTS.find(p => p.id === activeTab) || filteredProjects[0] || PORTFOLIO_PROJECTS[0];
  const isUnlocked = unlockedProjectIds.includes(activeProject.id);

  const currentIdx = filteredProjects.findIndex(p => p.id === activeTab);

  const handleSelectCard = (id: string) => {
    const curIdx = filteredProjects.findIndex(p => p.id === activeTab);
    const targetIdx = filteredProjects.findIndex(p => p.id === id);
    setNavDirection(targetIdx > curIdx ? 1 : targetIdx < curIdx ? -1 : 0);
    setActiveTab(id);
    if (onSelectProject) onSelectProject(id);
  };

  const handlePrevProject = () => {
    const curIdx = filteredProjects.findIndex(p => p.id === activeTab);
    if (curIdx > 0) {
      const prev = filteredProjects[curIdx - 1];
      setNavDirection(-1);
      setActiveTab(prev.id);
      if (onSelectProject) onSelectProject(prev.id);
    }
  };

  const handleNextProject = () => {
    const curIdx = filteredProjects.findIndex(p => p.id === activeTab);
    if (curIdx >= 0 && curIdx < filteredProjects.length - 1) {
      const next = filteredProjects[curIdx + 1];
      setNavDirection(1);
      setActiveTab(next.id);
      if (onSelectProject) onSelectProject(next.id);
    }
  };

  const handleCategoryChange = (catId: string) => {
    setFilterCategory(catId);
    const newFiltered = PORTFOLIO_PROJECTS.filter(p => {
      if (catId === 'all') return true;
      if (catId === 'lead_curated') return p.isLeadShowcase === true;
      return p.category === catId;
    });
    if (newFiltered.length > 0 && !newFiltered.some(p => p.id === activeTab)) {
      setNavDirection(1);
      setActiveTab(newFiltered[0].id);
      if (onSelectProject) onSelectProject(newFiltered[0].id);
    }
  };

  // Sync selectedProjectId prop if updated externally
  useEffect(() => {
    if (selectedProjectId && selectedProjectId !== activeTab) {
      const targetProj = PORTFOLIO_PROJECTS.find(p => p.id === selectedProjectId);
      if (
        targetProj &&
        filterCategory !== 'all' &&
        !(filterCategory === 'lead_curated' && targetProj.isLeadShowcase) &&
        targetProj.category !== filterCategory
      ) {
        setFilterCategory('all');
      }
      const curIdx = filteredProjects.findIndex(p => p.id === activeTab);
      const targetIdx = filteredProjects.findIndex(p => p.id === selectedProjectId);
      setNavDirection(targetIdx > curIdx ? 1 : targetIdx < curIdx ? -1 : 0);
      setActiveTab(selectedProjectId);
    }
  }, [selectedProjectId]);

  // Arrow key navigation for smoother UX
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        embeddedPreview
      ) {
        return;
      }
      if (showMasterPdfModal) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          e.preventDefault();
          setCurrentPdfPage(p => Math.min(MASTER_PORTFOLIO_PAGES.length, p + 1));
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          e.preventDefault();
          setCurrentPdfPage(p => Math.max(1, p - 1));
        } else if (e.key === 'Escape') {
          setShowMasterPdfModal(false);
        }
        return;
      }
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        const curIdx = filteredProjects.findIndex(p => p.id === activeTab);
        if (curIdx >= 0 && curIdx < filteredProjects.length - 1) {
          e.preventDefault();
          const next = filteredProjects[curIdx + 1];
          setNavDirection(1);
          setActiveTab(next.id);
          if (onSelectProject) onSelectProject(next.id);
        }
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        const curIdx = filteredProjects.findIndex(p => p.id === activeTab);
        if (curIdx > 0) {
          e.preventDefault();
          const prev = filteredProjects[curIdx - 1];
          setNavDirection(-1);
          setActiveTab(prev.id);
          if (onSelectProject) onSelectProject(prev.id);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [filteredProjects, activeTab, onSelectProject, showMasterPdfModal, embeddedPreview]);

  // Keep active project card scrolled into view in left list during navigation
  useEffect(() => {
    const cardEl = document.getElementById(`project-card-${activeTab}`);
    if (cardEl) {
      cardEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [activeTab]);

  const isYoutubeUrl = (url: string) =>
    url.includes('youtube.com') || url.includes('youtu.be');

  const getYoutubeEmbedUrl = (url: string) => {
    if (url.includes('/shorts/')) {
      const parts = url.split('/shorts/')[1];
      const id = parts.split('?')[0].split('/')[0];
      return `https://www.youtube.com/embed/${id}?rel=0`;
    }
    if (url.includes('youtu.be/')) {
      const parts = url.split('youtu.be/')[1];
      const id = parts.split('?')[0].split('/')[0];
      return `https://www.youtube.com/embed/${id}?rel=0`;
    }
    if (url.includes('watch?v=')) {
      const parts = url.split('watch?v=')[1];
      const id = parts.split('&')[0];
      return `https://www.youtube.com/embed/${id}?rel=0`;
    }
    return url;
  };

  if (playedGames.length === 0 && !isEarned) {
    return (
      <div className="w-full max-w-3xl mx-auto flex flex-col items-center justify-center py-12 px-4 animate-in fade-in duration-300">
        <div className="w-full bg-[#0c0c10]/95 border border-white/10 rounded-3xl p-8 sm:p-12 shadow-2xl backdrop-blur-xl text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-72 h-72 bg-[#ff4d00]/12 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#ff8c42]/8 rounded-full blur-3xl pointer-events-none" />

          <div className="w-16 h-16 rounded-2xl bg-[#ff4d00]/15 border border-[#ff4d00]/30 flex items-center justify-center text-[#ff4d00] mx-auto mb-5">
            <Lock className="w-8 h-8" />
          </div>

          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#ff4d00] mb-2">
            Archive Locked · Play To Unlock
          </p>

          <h2 className="font-architectural-display text-2xl sm:text-4xl font-extrabold text-white tracking-tight mb-3">
            Portfolio Access Locked
          </h2>

          <p className="text-sm text-zinc-400 max-w-lg mx-auto leading-relaxed mb-6">
            Case studies and master spreads unlock progressively as you engage with the interactive arcade engines.
            <br />
            <span className="font-mono text-xs text-[#ff4d00] font-semibold mt-3 inline-block">
              1 Game = 1/3 Unlocked · 2 Games = 2/3 Unlocked · 3+ Games = Full Archive
            </span>
          </p>

          {/* Quick Arcade Launch Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-xl mx-auto mb-8">
            <button
              type="button"
              onClick={() => (onNavigateToGame ? onNavigateToGame('asteroids') : onBackToGame())}
              className="p-3.5 rounded-2xl bg-[#070709] border border-white/10 hover:border-[#ff4d00]/70 text-left transition flex flex-col gap-1 text-xs cursor-pointer"
            >
              <Rocket className="w-4 h-4 text-[#ff4d00]" />
              <span className="font-semibold text-white">Asteroids</span>
              <span className="text-[11px] text-zinc-400">Vector Physics</span>
            </button>
            <button
              type="button"
              onClick={() => (onNavigateToGame ? onNavigateToGame('pong') : onBackToGame())}
              className="p-3.5 rounded-2xl bg-[#070709] border border-white/10 hover:border-[#ff4d00]/70 text-left transition flex flex-col gap-1 text-xs cursor-pointer"
            >
              <Bot className="w-4 h-4 text-[#ff4d00]" />
              <span className="font-semibold text-white">Pong</span>
              <span className="text-[11px] text-zinc-400">vs A.T.S. Bot (CV)</span>
            </button>
            <button
              type="button"
              onClick={() => (onNavigateToGame ? onNavigateToGame('3d-invaders') : onBackToGame())}
              className="p-3.5 rounded-2xl bg-[#070709] border border-white/10 hover:border-[#ff4d00]/70 text-left transition flex flex-col gap-1 text-xs cursor-pointer"
            >
              <Gamepad2 className="w-4 h-4 text-[#ff4d00]" />
              <span className="font-semibold text-white">Invaders 3D</span>
              <span className="text-[11px] text-zinc-400">Spatial Engine</span>
            </button>
            <button
              type="button"
              onClick={() => (onNavigateToGame ? onNavigateToGame('2d-invaders') : onBackToGame())}
              className="p-3.5 rounded-2xl bg-[#070709] border border-white/10 hover:border-[#ff4d00]/70 text-left transition flex flex-col gap-1 text-xs cursor-pointer"
            >
              <Gamepad2 className="w-4 h-4 text-[#ff4d00]" />
              <span className="font-semibold text-white">Invaders 2D</span>
              <span className="text-[11px] text-zinc-400">Classic Canvas</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            {onBowOutUnlock && (
              <button
                id="portfolio-bow-out-unlock-btn"
                type="button"
                onClick={onBowOutUnlock}
                className="px-6 py-3 rounded-full bg-[#ff4d00] hover:bg-white text-white hover:text-[#0a0a0b] font-semibold text-xs flex items-center gap-2 transition cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Bow Out · Skip Arcade &amp; View 5 Case Studies</span>
              </button>
            )}
            <button
              id="portfolio-play-to-earn-btn"
              type="button"
              onClick={onPlayToEarn || onBackToGame}
              className="px-6 py-3 rounded-full bg-white hover:bg-[#ff4d00] text-[#0a0a0b] hover:text-white font-semibold text-xs flex items-center gap-2 transition cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Enter Arcade to Play &amp; Unlock</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const projectCardVariants = {
    initial: (dir: number) => ({
      opacity: 0,
      x: dir > 0 ? 36 : dir < 0 ? -36 : 0,
      scale: 0.985,
    }),
    animate: {
      opacity: 1,
      x: 0,
      scale: 1,
      transition: {
        x: { type: 'spring', stiffness: 360, damping: 30 },
        opacity: { duration: 0.22, ease: 'easeOut' },
        scale: { duration: 0.22, ease: 'easeOut' },
      },
    },
    exit: (dir: number) => ({
      opacity: 0,
      x: dir > 0 ? -36 : dir < 0 ? 36 : 0,
      scale: 0.985,
      transition: {
        x: { type: 'spring', stiffness: 360, damping: 30 },
        opacity: { duration: 0.16, ease: 'easeIn' },
        scale: { duration: 0.16, ease: 'easeIn' },
      },
    }),
  };

  return (
    <div className="w-full py-2 animate-in fade-in duration-300">
      {/* Architectural Obsidian Header Banner */}
      <div className="mb-6 p-6 sm:p-9 rounded-3xl bg-[#0c0c10] border border-white/10 text-zinc-100 shadow-2xl relative overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 82% 20%, rgba(255, 77, 0, 0.14) 0%, transparent 55%)',
          }}
        />

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 relative z-10">
          <div className="space-y-2 max-w-2xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#ff4d00]">
              Verified Portfolio Matrix · 25+ Years Craft
            </p>
            <h1 className="font-architectural-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              {CREATOR_PROFILE.name}
            </h1>
            <p className="text-sm font-medium text-zinc-300">
              {CREATOR_PROFILE.title}
            </p>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed pt-1">
              Verified deliverables across the Commonwealth Secretariat, Transport for London, Geological Society
              of London, DeWalt &amp; Stanley, Heart Neuro, and award-winning publishing systems.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              id="portfolio-header-pdf-btn"
              type="button"
              onClick={() => setShowMasterPdfModal(true)}
              className="py-2.5 px-4 rounded-full bg-white hover:bg-[#ff4d00] text-[#0a0a0b] hover:text-white font-semibold text-xs transition flex items-center gap-2 cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Master Folio (33 Pages)</span>
            </button>
            <a
              id="portfolio-header-print-pdf-btn"
              href="./portfolio/Jonny_Coke_Portfolio_2026.pdf"
              download="Jonny_Coke_Portfolio_2026.pdf"
              className="py-2.5 px-4 rounded-full bg-white/[0.04] hover:bg-[#ff4d00] border border-white/10 hover:border-[#ff4d00] text-zinc-100 hover:text-white font-semibold text-xs transition flex items-center gap-1.5"
            >
              <FileDown className="w-3.5 h-3.5 text-[#ff4d00] group-hover:text-white" />
              <span>Print Portfolio PDF</span>
            </a>
            <button
              id="portfolio-header-3d-btn"
              type="button"
              onClick={onOpen3DStage}
              className="py-2.5 px-4 rounded-full bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-[#ff4d00] text-zinc-200 font-semibold text-xs transition flex items-center gap-1.5 cursor-pointer"
            >
              <Move3d className="w-3.5 h-3.5 text-[#ff4d00]" />
              <span>3D Stage</span>
            </button>
            <button
              id="portfolio-header-cv-btn"
              type="button"
              onClick={onOpenCV}
              className="py-2.5 px-4 rounded-full bg-[#ff4d00] hover:bg-white text-white hover:text-[#0a0a0b] font-semibold text-xs transition flex items-center gap-1.5 cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>AR &amp; Print CV</span>
            </button>
          </div>
        </div>
      </div>

      {/* PROGRESSIVE PORTFOLIO UNLOCK HUD (1/3 per Unique Game Played or Fast-Track Unlocked) */}
      {(() => {
        const isFastTrackUnlocked =
          unlockedProjectIds.length >= PORTFOLIO_PROJECTS.length && playedGames.length < 3;
        return (
          <div className="mb-6 p-5 rounded-3xl bg-[#0c0c10] border border-white/10 flex flex-col gap-3.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-2xl bg-[#ff4d00]/15 border border-[#ff4d00]/30 flex items-center justify-center text-[#ff4d00] shrink-0">
                  <Trophy className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-architectural-display font-bold text-white">
                    <span>
                      {isFastTrackUnlocked
                        ? 'Interview Fast-Track: Full Archive Active'
                        : `Arcade Progression: ${Math.min(3, playedGames.length)}/3 Archive Access`}
                    </span>
                    <span
                      className={`font-mono text-[11px] ${
                        isFastTrackUnlocked || Math.min(3, playedGames.length) >= 3
                          ? 'text-emerald-400'
                          : 'text-[#ff4d00]'
                      }`}
                    >
                      ·{' '}
                      {isFastTrackUnlocked || Math.min(3, playedGames.length) >= 3
                        ? '100% Unlocked'
                        : `${Math.round((Math.min(3, playedGames.length) / 3) * 100)}% Unlocked`}
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-400">
                    {isFastTrackUnlocked
                      ? `All ${PORTFOLIO_PROJECTS.length} case studies unlocked for rapid review — Lead UI/UX Spotlight filtered to top 5.`
                      : `Each unique arcade engine unlocks 1/3 of verified case studies (${unlockedProjectIds.length} of ${PORTFOLIO_PROJECTS.length} live).`}
                  </p>
                </div>
              </div>

              <div className="font-mono text-xs text-zinc-400 tabular-nums">
                Engines Cleared: <strong className="text-white">{playedGames.length}</strong> / 3
              </div>
            </div>

            {/* 3-Stage Segmented Progress Hairline */}
            <div className="w-full grid grid-cols-3 gap-2">
              <div
                className={`h-1.5 rounded-full transition-all duration-500 ${
                  isFastTrackUnlocked
                    ? 'bg-emerald-400'
                    : playedGames.length >= 1
                    ? 'bg-[#ff4d00]'
                    : 'bg-white/10'
                }`}
              />
              <div
                className={`h-1.5 rounded-full transition-all duration-500 ${
                  isFastTrackUnlocked
                    ? 'bg-emerald-400'
                    : playedGames.length >= 2
                    ? 'bg-[#ff8c42]'
                    : 'bg-white/10'
                }`}
              />
              <div
                className={`h-1.5 rounded-full transition-all duration-500 ${
                  isFastTrackUnlocked || playedGames.length >= 3 ? 'bg-emerald-400' : 'bg-white/10'
                }`}
              />
            </div>

        {/* Interactive 4 Games Quick-Nav */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/10">
          <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">Arcade Suite:</span>

          <button
            type="button"
            onClick={() => (onNavigateToGame ? onNavigateToGame('3d-invaders') : onOpen3DStage())}
            className={`px-3 py-1.5 rounded-full text-[11px] font-mono flex items-center gap-1.5 transition border cursor-pointer ${
              playedGames.includes('3d-invaders')
                ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                : 'bg-[#070709] border-white/10 text-zinc-400 hover:text-white hover:border-[#ff4d00]/50'
            }`}
          >
            <Move3d className="w-3 h-3 text-[#ff4d00]" />
            <span>Design Invaders 3D</span>
            {playedGames.includes('3d-invaders') && <CheckCircle2 className="w-3 h-3 text-emerald-400" />}
          </button>

          <button
            type="button"
            onClick={() => (onNavigateToGame ? onNavigateToGame('2d-invaders') : onBackToGame())}
            className={`px-3 py-1.5 rounded-full text-[11px] font-mono flex items-center gap-1.5 transition border cursor-pointer ${
              playedGames.includes('2d-invaders')
                ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                : 'bg-[#070709] border-white/10 text-zinc-400 hover:text-white hover:border-[#ff4d00]/50'
            }`}
          >
            <Gamepad2 className="w-3 h-3 text-[#ff4d00]" />
            <span>Design Invaders 2D</span>
            {playedGames.includes('2d-invaders') && <CheckCircle2 className="w-3 h-3 text-emerald-400" />}
          </button>

          <button
            type="button"
            onClick={() => (onNavigateToGame ? onNavigateToGame('asteroids') : onBackToGame())}
            className={`px-3 py-1.5 rounded-full text-[11px] font-mono flex items-center gap-1.5 transition border cursor-pointer ${
              playedGames.includes('asteroids')
                ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                : 'bg-[#070709] border-white/10 text-zinc-400 hover:text-white hover:border-[#ff4d00]/50'
            }`}
          >
            <Rocket className="w-3 h-3 text-[#ff4d00]" />
            <span>Vector Asteroids</span>
            {playedGames.includes('asteroids') ? (
              <CheckCircle2 className="w-3 h-3 text-emerald-400" />
            ) : (
              <span className="text-[10px] text-[#ff4d00] font-bold">+1/3</span>
            )}
          </button>

          <button
            type="button"
            onClick={() => (onNavigateToGame ? onNavigateToGame('pong') : onBackToGame())}
            className={`px-3 py-1.5 rounded-full text-[11px] font-mono flex items-center gap-1.5 transition border cursor-pointer ${
              playedGames.includes('pong')
                ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                : 'bg-[#070709] border-white/10 text-zinc-400 hover:text-white hover:border-[#ff4d00]/50'
            }`}
          >
            <Bot className="w-3 h-3 text-[#ff4d00]" />
            <span>A.T.S. Pong</span>
            {playedGames.includes('pong') ? (
              <CheckCircle2 className="w-3 h-3 text-emerald-400" />
            ) : (
              <span className="text-[10px] text-[#ff4d00] font-bold">+1/3 &amp; CV</span>
            )}
          </button>
        </div>
      </div>
        );
      })()}

      {/* Architectural Filter Bar */}
      <div className="flex flex-wrap items-center gap-2 mb-6">
        <Filter className="w-3.5 h-3.5 text-zinc-500 shrink-0 ml-1" />
        {categories.map(cat => {
          const isActive = filterCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleCategoryChange(cat.id)}
              className={`relative px-3.5 sm:px-4 py-1.5 rounded-full text-xs font-medium transition cursor-pointer max-w-full ${
                isActive
                  ? 'text-[#0a0a0b] font-semibold'
                  : 'bg-white/[0.04] text-zinc-400 hover:text-white border border-white/10'
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="activeCategoryPill"
                  className="absolute inset-0 bg-white rounded-full -z-0"
                  transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                />
              )}
              <span className="relative z-10">{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Golden Ratio Proportions: 5 cols selector : 7 cols case study */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Project Selector (Zero Left Bars — Pure Hairline Border Architecture) */}
        <div className="lg:col-span-5 space-y-2.5 max-h-[760px] overflow-y-auto pr-1">
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((p, idx) => {
              const projectUnlocked = unlockedProjectIds.includes(p.id);
              const isSelected = activeProject.id === p.id;
              return (
                <motion.div
                  key={p.id}
                  layout="position"
                  initial={{ opacity: 0, y: 16, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{
                    opacity: 0,
                    y: -12,
                    scale: 0.95,
                    transition: { duration: 0.16, ease: 'easeIn' },
                  }}
                  transition={{
                    duration: 0.22,
                    delay: Math.min(idx * 0.025, 0.16),
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                >
                  <button
                    id={`project-card-${p.id}`}
                    type="button"
                    onClick={() => handleSelectCard(p.id)}
                    className={`w-full text-left p-4 rounded-2xl border transition-all relative overflow-hidden group cursor-pointer ${
                      isSelected
                        ? 'bg-[#121217] border-[#ff4d00]'
                        : projectUnlocked
                        ? 'bg-[#0c0c10] border-white/10 hover:border-white/25 text-zinc-300'
                        : 'bg-[#09090c] border-white/[0.06] opacity-70 hover:opacity-100'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 relative z-10">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="font-mono text-[11px] tabular-nums text-zinc-500">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: isSelected ? '#ff4d00' : p.color }}
                        />
                        <span className="font-architectural-display font-bold text-xs sm:text-sm text-white truncate">
                          {p.title}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[10px] font-mono text-zinc-400">
                          Tier {p.harmonicTier}
                        </span>
                        {projectUnlocked ? (
                          <Unlock className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Lock className="w-3.5 h-3.5 text-zinc-500" />
                        )}
                      </div>
                    </div>
                    <div className="mt-1.5 pl-6 flex items-center justify-between text-[11px] text-zinc-400 relative z-10">
                      <span className="truncate">{p.organisation}</span>
                      {p.artworkPieces && p.artworkPieces.length > 0 && (
                        <span className="text-[10px] font-mono text-[#ff4d00] shrink-0 ml-2">
                          {p.artworkPieces.length} Specimens
                        </span>
                      )}
                    </div>
                  </button>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Right Column: Case Study Deep Dive */}
        <div className="lg:col-span-7 flex flex-col">
          {/* Quick Case Study Navigation Bar */}
          <div className="flex items-center justify-between gap-2 mb-3 px-1 text-xs">
            <button
              type="button"
              onClick={handlePrevProject}
              disabled={currentIdx <= 0}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#0c0c10] hover:bg-white/[0.06] disabled:opacity-25 disabled:pointer-events-none text-zinc-300 hover:text-white border border-white/10 transition font-mono text-[11px] cursor-pointer"
              aria-label="Previous Case Study"
              title="Previous Case Study (Arrow Left)"
            >
              <ChevronLeft className="w-4 h-4 text-[#ff4d00]" />
              <span className="hidden sm:inline font-semibold">Prev</span>
            </button>

            <div className="flex items-center gap-2 font-mono text-[11px] text-zinc-400 tabular-nums">
              <span className="text-[#ff4d00] font-bold">
                {currentIdx >= 0 ? String(currentIdx + 1).padStart(2, '0') : '01'}
              </span>
              <span>/</span>
              <span>{String(filteredProjects.length).padStart(2, '0')}</span>
              <span className="hidden sm:inline text-zinc-600">·</span>
              <span className="hidden sm:inline text-zinc-400 truncate max-w-[220px]">
                {activeProject.category}
              </span>
            </div>

            <button
              type="button"
              onClick={handleNextProject}
              disabled={currentIdx < 0 || currentIdx >= filteredProjects.length - 1}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#0c0c10] hover:bg-white/[0.06] disabled:opacity-25 disabled:pointer-events-none text-zinc-300 hover:text-white border border-white/10 transition font-mono text-[11px] cursor-pointer"
              aria-label="Next Case Study"
              title="Next Case Study (Arrow Right)"
            >
              <span className="hidden sm:inline font-semibold">Next</span>
              <ChevronRight className="w-4 h-4 text-[#ff4d00]" />
            </button>
          </div>

          {/* AnimatePresence for Case Study Project Card Entrance & Exit */}
          <AnimatePresence mode="wait" custom={navDirection}>
            <motion.div
              key={activeProject.id}
              custom={navDirection}
              variants={projectCardVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="bg-[#0c0c10] border border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden"
            >
              <div
                className="absolute top-0 right-0 w-72 h-72 rounded-full blur-3xl pointer-events-none opacity-10"
                style={{ backgroundColor: activeProject.color }}
              />

              {!isUnlocked ? (
                <div className="py-14 px-6 flex flex-col items-center justify-center text-center">
                  <div className="w-16 h-16 rounded-2xl bg-[#ff4d00]/10 border border-[#ff4d00]/30 flex items-center justify-center text-[#ff4d00] mb-4">
                    <Lock className="w-8 h-8" />
                  </div>
                  <div className="text-xs font-mono text-[#ff4d00] uppercase tracking-widest mb-1">
                    Tier {activeProject.harmonicTier} Locked
                  </div>
                  <h3 className="font-architectural-display text-2xl font-extrabold text-white mb-2">
                    {activeProject.title}
                  </h3>
                  <p className="text-xs text-zinc-400 max-w-md mb-6 leading-relaxed">
                    Play arcade engines (Vector Asteroids, Pong vs A.T.S. Bot, Design Invaders 3D/2D) to unlock additional tiers ({playedGames.length}/3 engines cleared).
                  </p>
                  <button
                    type="button"
                    onClick={onBackToGame}
                    className="px-6 py-2.5 rounded-full bg-white hover:bg-[#ff4d00] text-[#0a0a0b] hover:text-white font-semibold text-xs flex items-center gap-2 transition cursor-pointer"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>Play Arcade Engines to Unlock</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Project Header */}
                  <div className="border-b border-white/10 pb-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2 text-[11px] font-mono">
                      <span className="uppercase tracking-wider text-[#ff4d00] font-semibold">
                        {activeProject.isLeadShowcase ? `Lead UI/UX Focus · ${activeProject.category}` : activeProject.category}
                      </span>
                      <span className="text-zinc-400">
                        {activeProject.timeframe}
                      </span>
                    </div>
                    <h2 className="font-architectural-display text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                      {activeProject.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-zinc-300 font-medium mt-1">
                      {activeProject.leadCaseStudy?.roleScope || activeProject.organisation}
                    </p>
                    <p className="text-xs text-zinc-400 mt-2 italic leading-relaxed">
                      {activeProject.subtitle}
                    </p>
                  </div>

                  {/* Key Studio Case Study Mockup Visual Banner */}
                  {activeProject.mockupImage && (
                    <div className="rounded-2xl overflow-hidden border border-white/15 bg-[#08080b] aspect-[16/9] relative">
                      <img
                        src={activeProject.mockupImage}
                        alt={`${activeProject.title} UI/UX Case Study Mockup`}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  )}

                  {/* Lead UX Case Study Framework: Challenge · Approach · Outcome */}
                  {activeProject.leadCaseStudy && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div className="p-4 rounded-2xl bg-[#08080b] border border-white/10 space-y-1.5">
                        <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">
                          01 · The Challenge
                        </div>
                        <p className="text-xs text-zinc-200 leading-relaxed">
                          {activeProject.leadCaseStudy.challenge}
                        </p>
                      </div>
                      <div className="p-4 rounded-2xl bg-[#08080b] border border-[#ff4d00]/35 space-y-1.5">
                        <div className="text-[10px] font-mono uppercase tracking-wider text-[#ff4d00]">
                          02 · Lead UX Approach
                        </div>
                        <p className="text-xs text-zinc-200 leading-relaxed">
                          {activeProject.leadCaseStudy.uxApproach}
                        </p>
                      </div>
                      <div className="p-4 rounded-2xl bg-[#08080b] border border-emerald-500/30 space-y-1.5">
                        <div className="text-[10px] font-mono uppercase tracking-wider text-emerald-400">
                          03 · Verified Outcome
                        </div>
                        <p className="text-xs text-zinc-200 leading-relaxed">
                          {activeProject.leadCaseStudy.outcome}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Key Metrics Hairline Strip */}
                  {activeProject.metrics && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 border border-white/10 rounded-2xl divide-y sm:divide-y-0 sm:divide-x divide-white/10 overflow-hidden bg-[#08080b]">
                      {activeProject.metrics.map(m => (
                        <div key={m.label} className="p-3.5 min-w-0">
                          <div className="text-[10px] text-zinc-400 font-mono uppercase tracking-wider">
                            {m.label}
                          </div>
                          <div className="font-architectural-display text-sm font-bold text-white mt-0.5 break-words">
                            {m.value}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Executive Overview */}
                  <div>
                    <h4 className="text-[11px] font-mono uppercase text-[#ff4d00] tracking-widest mb-2">
                      Executive Overview
                    </h4>
                    <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                      {activeProject.summary}
                    </p>
                  </div>

                  {/* Key Highlights */}
                  <div>
                    <h4 className="text-[11px] font-mono uppercase text-[#ff4d00] tracking-widest mb-2">
                      Key Deliverables
                    </h4>
                    <ul className="space-y-2">
                      {activeProject.keyHighlights.map((kh, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 text-xs text-zinc-300">
                          <CheckCircle2 className="w-4 h-4 text-[#ff4d00] shrink-0 mt-0.5" />
                          <span className="leading-relaxed">{kh}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* SPECIAL EMBED: GEOSCIENTIST 29-PDF ARCHIVE EXPLORER */}
                  {activeProject.id === 'geoscientist' && (
                    <div className="p-5 sm:p-6 rounded-2xl bg-[#08080b] border border-white/10 space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-white/[0.08]">
                        <div className="flex items-center gap-2">
                          <BookOpen className="w-4 h-4 text-[#ff4d00]" />
                          <span className="font-architectural-display text-sm font-bold text-white">
                            Geoscientist Monthly PDF Archive (29 Issues · 2015 – 2017)
                          </span>
                        </div>
                        <span className="text-[11px] font-mono text-zinc-400">
                          Sole Art Director · 28+ Issues
                        </span>
                      </div>

                      {/* FEATURED: PPA COVER OF THE YEAR NOMINEE (MAY 2017) */}
                      <div className="p-4 rounded-xl bg-[#0c0c10] border border-[#ff4d00]/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-3.5">
                          <img
                            src="./assets/aistudio/IMG_5996_7f12e8e4.jpeg"
                            alt="Geoscientist May 2017 Cover (PPA Award Nominee)"
                            className="w-12 h-16 object-cover rounded-lg border border-white/15 shrink-0"
                          />
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#ff4d00] font-semibold">
                                PPA Cover of the Year Nominee
                              </span>
                              <span className="text-[11px] font-mono text-zinc-400">
                                · May 2017 (Vol 27 No 4)
                              </span>
                            </div>
                            <p className="text-xs text-zinc-200 mt-1 font-medium">
                              &ldquo;Blowing Hot &amp; Cold: The History of Climate-Change Science from 1750 to 1900&rdquo;
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <a
                            href="https://geoscientist.online/wp-content/uploads/2025/05/Geoscientist-2017_27_04-May.pdf"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-4 py-2 rounded-full bg-white hover:bg-[#ff4d00] text-[#0a0a0b] hover:text-white font-semibold text-xs flex items-center gap-1.5 transition"
                          >
                            <FileDown className="w-3.5 h-3.5" />
                            <span>Open Nominated PDF</span>
                          </a>
                        </div>
                      </div>

                      <p className="text-xs text-zinc-400">
                        Browse and open any of the 29 official Geological Society Fellowship editions art-directed by Jonny Coke:
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-48 overflow-y-auto pr-1">
                        {GEOSCIENTIST_PDF_ARCHIVE.map(issue => (
                          <a
                            key={issue.label}
                            href={issue.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`px-3 py-2 rounded-xl text-[11px] font-mono flex items-center justify-between transition group border ${
                              issue.isPpaNominee
                                ? 'bg-[#ff4d00]/12 border-[#ff4d00]/60 text-white hover:bg-[#ff4d00]/20'
                                : 'bg-[#0c0c10] hover:bg-white/[0.04] text-zinc-300 hover:text-white border-white/10 hover:border-[#ff4d00]/60'
                            }`}
                          >
                            <span className="truncate">{issue.label}</span>
                            <FileDown className={`w-3.5 h-3.5 shrink-0 ml-1.5 ${issue.isPpaNominee ? 'text-[#ff4d00]' : 'text-zinc-500 group-hover:text-[#ff4d00]'}`} />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* SPECIAL EMBED: COMMONWEALTH BLUE CHARTER & CAMPAIGNS */}
                  {activeProject.id === 'commonwealth' && (
                    <div className="p-5 sm:p-6 rounded-2xl bg-[#08080b] border border-white/10 space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-white/[0.08]">
                        <div className="flex items-center gap-2">
                          <Globe className="w-4 h-4 text-[#ff4d00]" />
                          <span className="font-architectural-display text-sm font-bold text-white">
                            Commonwealth Blue Charter &amp; Global Diplomacy Deliverables
                          </span>
                        </div>
                        <span className="text-[11px] font-mono text-[#ff4d00]">
                          45% Verified Open Rate
                        </span>
                      </div>
                      <p className="text-xs text-zinc-300 leading-relaxed">
                        Authored responsive HTML email editions for ocean action working groups and collaborated on global human rights initiatives:
                      </p>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
                        <a
                          href="https://mailchi.mp/0662d2c86c3c/commonwealth-blue-charter-newsletter-issue-5421570?e=%5bUNIQID%5d"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-4 rounded-xl bg-[#0c0c10] hover:bg-white/[0.04] border border-white/10 hover:border-[#ff4d00]/60 text-zinc-200 transition flex items-center justify-between group"
                        >
                          <div>
                            <div className="text-[10px] font-mono uppercase tracking-[0.12em] text-[#ff4d00]">
                              Responsive HTML · Dec 2023
                            </div>
                            <div className="text-xs font-bold text-white mt-1">Blue Charter · Issue 15</div>
                            <div className="text-[11px] text-zinc-400 mt-1">COP28 Ocean Action Edition</div>
                          </div>
                          <ExternalLink className="w-4 h-4 text-zinc-400 group-hover:text-[#ff4d00] group-hover:translate-x-0.5 transition shrink-0" />
                        </a>

                        <a
                          href="https://mailchi.mp/78e00ecd00e9/commonwealth-blue-charter-newsletter-issue-5409973?e=%5BUNIQID%5D"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-4 rounded-xl bg-[#0c0c10] hover:bg-white/[0.04] border border-white/10 hover:border-[#ff4d00]/60 text-zinc-200 transition flex items-center justify-between group"
                        >
                          <div>
                            <div className="text-[10px] font-mono uppercase tracking-[0.12em] text-[#ff4d00]">
                              Responsive HTML · Sep 2023
                            </div>
                            <div className="text-xs font-bold text-white mt-1">Blue Charter · Issue 14</div>
                            <div className="text-[11px] text-zinc-400 mt-1">Archive Broadcast (5409973)</div>
                          </div>
                          <ExternalLink className="w-4 h-4 text-zinc-400 group-hover:text-[#ff4d00] group-hover:translate-x-0.5 transition shrink-0" />
                        </a>

                        <a
                          href="https://thecommonwealth.org/our-work/commonwealth-says-no-more"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-4 rounded-xl bg-[#0c0c10] hover:bg-white/[0.04] border border-white/10 hover:border-[#ff4d00]/60 text-zinc-200 transition flex items-center justify-between group"
                        >
                          <div>
                            <div className="text-[10px] font-mono uppercase tracking-[0.12em] text-[#ff4d00]">
                              Global Advocacy
                            </div>
                            <div className="text-xs font-bold text-white mt-1">Commonwealth Says NO MORE!</div>
                            <div className="text-[11px] text-zinc-400 mt-1">56 Member Nations Campaign</div>
                          </div>
                          <ExternalLink className="w-4 h-4 text-zinc-400 group-hover:text-[#ff4d00] group-hover:translate-x-0.5 transition shrink-0" />
                        </a>
                      </div>
                    </div>
                  )}

                  {/* SPECIAL EMBED: TRANSPORT FOR LONDON ON ROUTE ISSUE 25 */}
                  {activeProject.id === 'tfl' && (
                    <div className="p-5 sm:p-6 rounded-2xl bg-[#08080b] border border-white/10 space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-white/[0.08]">
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-[#ff4d00]" />
                          <span className="font-architectural-display text-sm font-bold text-white">
                            TfL On Route Magazine (Issue 25) · 32-Page Accessible Tagged PDF
                          </span>
                        </div>
                        <span className="text-[11px] font-mono text-zinc-400">
                          Official TfL Publication
                        </span>
                      </div>
                      <p className="text-xs text-zinc-300 leading-relaxed">
                        Hired as lead designer for the whole of Issue 25 serving London&apos;s Taxi and Private Hire industry, working closely with the Art Director and Editor. Responsible for the overall design of individual pages and spreads as well as compiling the complete 32-page magazine to WCAG accessibility standards—curating pages 22, 25 &amp; 30 here for their typography, vector craft, and image manipulation.
                      </p>
                      <div className="flex flex-wrap items-center gap-3 pt-1">
                        <a
                          href="https://tfl.gov.uk/api/document/onrouteissue25.file?id=39f28cae-b1e2-48bd-9580-0eb6e77e83cd&type=document"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-5 py-2.5 rounded-full bg-white hover:bg-[#ff4d00] text-[#0a0a0b] hover:text-white font-semibold text-xs flex items-center gap-2 transition"
                        >
                          <FileDown className="w-4 h-4" />
                          <span>Open Official TfL On Route Issue #25 (PDF)</span>
                        </a>
                        <button
                          type="button"
                          onClick={() =>
                            setEmbeddedPreview({
                              url: 'https://tfl.gov.uk/api/document/onrouteissue25.file?id=39f28cae-b1e2-48bd-9580-0eb6e77e83cd&type=document',
                              title: 'Transport for London — On Route Magazine (Issue 25)',
                            })
                          }
                          className="px-4 py-2.5 rounded-full bg-white/[0.04] hover:bg-white/[0.08] text-zinc-200 hover:text-white border border-white/10 hover:border-[#ff4d00] text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer"
                        >
                          <Monitor className="w-3.5 h-3.5 text-[#ff4d00]" />
                          <span>Preview in Lightbox</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* SPECIAL EMBED: HEARTNEURO SENSORY SIMULATOR */}
                  {activeProject.id === 'heartneuro' && (
                    <div className="p-5 sm:p-6 rounded-2xl bg-[#08080b] border border-white/10 space-y-3">
                      <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/[0.08]">
                        <div className="flex items-center gap-2">
                          <Heart className="w-4 h-4 text-[#ff4d00]" />
                          <span className="font-architectural-display text-sm font-bold text-white">
                            HeartNeuro Sensory-Conscious UI Patterns
                          </span>
                        </div>
                        <span className="text-[11px] font-mono text-zinc-400">
                          Inclusive Design Architecture
                        </span>
                      </div>
                      <p className="text-xs text-zinc-300 leading-relaxed">
                        Experience the sensory-conscious modes engineered by Jonny Coke to prevent cognitive fatigue and overwhelm:
                      </p>
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <span className="text-[11px] text-zinc-400 font-mono mr-1">Contrast Calibration:</span>
                        {(['soft', 'calm', 'standard'] as const).map(mode => (
                          <button
                            key={mode}
                            type="button"
                            onClick={() => setSensoryMode(mode)}
                            className={`px-3.5 py-1.5 rounded-full text-[11px] font-semibold uppercase tracking-wider transition cursor-pointer ${
                              sensoryMode === mode
                                ? 'bg-[#ff4d00] text-white'
                                : 'bg-[#0c0c10] text-zinc-400 hover:text-white border border-white/10'
                            }`}
                          >
                            {mode}
                          </button>
                        ))}
                      </div>
                      <div className="flex flex-wrap gap-2 pt-1">
                        {['Detailed Discussions', 'Quiet Companionship', 'Low Battery Mode', 'Text Only'].map(
                          badge => (
                            <button
                              key={badge}
                              type="button"
                              onClick={() => setActiveIntentBadge(badge)}
                              className={`px-3 py-1.5 rounded-xl text-[11px] font-medium transition cursor-pointer border ${
                                activeIntentBadge === badge
                                  ? 'bg-white text-[#0a0a0b] border-white font-semibold'
                                  : 'bg-[#0c0c10] text-zinc-400 hover:text-white border-white/10'
                              }`}
                            >
                              {badge}
                            </button>
                          )
                        )}
                      </div>
                    </div>
                  )}

                  {/* Visual Deliverables & Artwork Gallery */}
                  {activeProject.artworkPieces && activeProject.artworkPieces.length > 0 && (
                    <ArtworkGallery
                      artworkPieces={activeProject.artworkPieces}
                      projectName={activeProject.title}
                      accentColor={activeProject.accentColor}
                    />
                  )}

                  {/* EMBEDDED VIDEO SHOWCASE (Zero external signposting) */}
                  {activeProject.videoUrl && (
                    <div className="space-y-3 pt-4 border-t border-white/10">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Play className="w-4 h-4 text-[#ff4d00] fill-current" />
                          <h4 className="font-architectural-display text-xs font-bold uppercase tracking-wider text-white">
                            Embedded 3D Motion Launch &amp; Commercial Reel
                          </h4>
                        </div>
                        <span className="text-[11px] font-mono text-zinc-400">
                          Embedded Player
                        </span>
                      </div>
                      {isYoutubeUrl(activeProject.videoUrl) ? (
                        <div
                          className={`relative w-full mx-auto rounded-2xl overflow-hidden border border-white/15 bg-black shadow-2xl ${
                            activeProject.videoUrl.includes('/shorts/')
                              ? 'max-w-[340px] aspect-[9/16]'
                              : 'max-w-2xl aspect-video'
                          }`}
                        >
                          <iframe
                            src={getYoutubeEmbedUrl(activeProject.videoUrl)}
                            title={`${activeProject.title} Video Showcase`}
                            className="w-full h-full border-0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                            allowFullScreen
                          />
                        </div>
                      ) : (
                        <div className="relative w-full max-w-2xl mx-auto aspect-video rounded-2xl overflow-hidden border border-white/15 bg-black shadow-2xl">
                          <video
                            src={activeProject.videoUrl}
                            poster={activeProject.coverImage}
                            controls
                            playsInline
                            className="w-full h-full object-contain"
                          />
                        </div>
                      )}
                    </div>
                  )}

                  {/* In-App Embedded Live Deliverables & Previews */}
                  <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-white/10">
                    {activeProject.externalUrl && (
                      <button
                        id={`project-embedded-preview-${activeProject.id}`}
                        type="button"
                        onClick={() =>
                          setEmbeddedPreview({
                            url: activeProject.externalUrl!,
                            title: `${activeProject.title} — Live Deliverable`,
                          })
                        }
                        className="px-4 py-2 rounded-full bg-white hover:bg-[#ff4d00] text-[#0a0a0b] hover:text-white font-semibold text-xs flex items-center gap-1.5 transition cursor-pointer"
                      >
                        <Monitor className="w-3.5 h-3.5" />
                        <span>Open Embedded Live View</span>
                      </button>
                    )}
                    {activeProject.sampleUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          setEmbeddedPreview({
                            url: activeProject.sampleUrl!,
                            title: `${activeProject.title} — Official Sample Document`,
                          })
                        }
                        className="px-4 py-2 rounded-full bg-white/[0.04] hover:bg-white/[0.08] text-zinc-200 border border-white/10 hover:border-[#ff4d00] text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                      >
                        <FileDown className="w-3.5 h-3.5 text-[#ff4d00]" />
                        <span>View Embedded Document</span>
                      </button>
                    )}
                    {activeProject.additionalUrls &&
                      activeProject.additionalUrls.map(u => (
                        <button
                          key={u.label}
                          type="button"
                          onClick={() =>
                            setEmbeddedPreview({
                              url: u.url,
                              title: `${activeProject.title} — ${u.label}`,
                            })
                          }
                          className="px-3.5 py-1.5 rounded-full bg-white/[0.04] text-zinc-300 hover:text-white border border-white/10 hover:border-[#ff4d00] text-xs font-medium flex items-center gap-1.5 transition cursor-pointer"
                        >
                          <Eye className="w-3 h-3 text-[#ff4d00]" />
                          <span>{u.label}</span>
                        </button>
                      ))}
                    {activeProject.isPlaceholder && (
                      <span className="text-xs text-zinc-500 italic">
                        * Physical print specimen archive on file with Jonny Coke.
                      </span>
                    )}
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Collapsible UX Rationale: Deliberate Friction as Architecture */}
      <div className="mt-8 rounded-2xl bg-[#0c0c10]/90 border border-white/10 overflow-hidden">
        <button
          type="button"
          onClick={() => setShowUxRationale(prev => !prev)}
          aria-expanded={showUxRationale}
          className="w-full px-5 sm:px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-white/[0.03] transition-colors cursor-pointer"
        >
          <div className="min-w-0">
            <span className="block font-mono text-[11px] font-semibold text-[#ff4d00]">
              UX Architecture Note
            </span>
            <span className="block font-architectural-display text-sm sm:text-base font-bold text-white mt-0.5">
              Why this portfolio uses deliberate friction before granting access
            </span>
          </div>
          <span className="font-mono text-xs text-zinc-400 whitespace-nowrap shrink-0">
            {showUxRationale ? 'Hide' : 'Read'}
          </span>
        </button>

        {showUxRationale && (
          <div className="px-5 sm:px-6 pb-6 pt-4 border-t border-white/10 space-y-5">
            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed max-w-3xl">
              Most portfolios default to zero-friction passive scrolling. This journey uses calibrated friction as a strategic UX feature—structuring user intent before the archive opens rather than rewarding autopilot skimming.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-0 md:divide-x md:divide-white/10">
              <div className="md:pr-6 space-y-1.5">
                <div className="font-mono text-[11px] font-semibold text-[#ff4d00]">
                  01 · Pattern of Three
                </div>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Visitors choose between a fast two-click entry for time-pressed reviewers and a three-step gamified funnel (orientation, challenge, clearance) for deeper exploration.
                </p>
              </div>
              <div className="md:px-6 space-y-1.5">
                <div className="font-mono text-[11px] font-semibold text-[#ff4d00]">
                  02 · Intentional Filters
                </div>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  The graphic design tests and four-second skip thresholds are deliberate pacing gates—not technical bugs. They break reflex clicking and invite serious visitors to engage consciously.
                </p>
              </div>
              <div className="md:pl-6 space-y-1.5">
                <div className="font-mono text-[11px] font-semibold text-[#ff4d00]">
                  03 · Structured Intent
                </div>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Whether skipping straight in or completing every step, each visitor makes an explicit decision—arriving inside the case studies with focused context and intent.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Embedded In-App Preview Modal */}
      {embeddedPreview && (
        <EmbeddedUrlModal
          url={embeddedPreview.url}
          title={embeddedPreview.title}
          onClose={() => setEmbeddedPreview(null)}
        />
      )}

      {/* Master 33-Page Portfolio Modal */}
      {showMasterPdfModal && (
        <div className="fixed inset-0 z-50 bg-black/88 backdrop-blur-md flex flex-col items-center justify-center p-2 sm:p-6 overflow-x-hidden animate-in fade-in duration-200">
          <div className="w-full max-w-5xl min-w-0 h-full max-h-[92vh] bg-[#0c0c10] border border-white/15 rounded-3xl flex flex-col overflow-hidden shadow-2xl">
            {/* Modal Header */}
            <div className="px-3.5 sm:px-5 py-3.5 border-b border-white/10 flex flex-wrap items-center justify-between gap-2.5 bg-[#070709]">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-[#ff4d00]/15 border border-[#ff4d00]/30 flex items-center justify-center text-[#ff4d00] shrink-0">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-architectural-display text-sm font-bold text-white flex flex-wrap items-center gap-2">
                    <span>Jonny Coke Master Folio Archive</span>
                    <span className="font-mono text-[11px] font-normal text-[#ff4d00] tabular-nums">
                      · Page {currentPdfPage} of {MASTER_PORTFOLIO_PAGES.length}
                    </span>
                  </h3>
                  <p className="text-[11px] text-zinc-400">
                    Inspect spreads sequentially · Use Left/Right arrow keys or page selector
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 max-w-full">
                <a
                  href="./portfolio/Jonny_Coke_Portfolio_2026.pdf"
                  download="Jonny_Coke_Portfolio_2026.pdf"
                  className="hidden sm:inline-flex items-center gap-1.5 bg-[#ff4d00] hover:bg-white text-white hover:text-[#0a0a0b] text-xs font-semibold rounded-full px-3.5 py-1.5 transition"
                >
                  <FileDown className="w-3.5 h-3.5" />
                  <span>Download 2026 Print PDF</span>
                </a>
                <select
                  value={currentPdfPage}
                  onChange={e => setCurrentPdfPage(Number(e.target.value))}
                  className="bg-[#0c0c10] border border-white/15 text-zinc-200 text-xs rounded-full px-3 py-1.5 font-mono cursor-pointer focus:outline-none focus:border-[#ff4d00]"
                  title="Jump to specific spread (1 to 33)"
                >
                  {MASTER_PORTFOLIO_PAGES.map(p => (
                    <option key={p.pageNumber} value={p.pageNumber}>
                      Page {p.pageNumber}: Spread {p.pageNumber}
                    </option>
                  ))}
                </select>

                <div className="flex items-center gap-1 border border-white/10 rounded-full p-0.5 bg-[#0c0c10]">
                  <button
                    type="button"
                    disabled={currentPdfPage <= 1}
                    onClick={() => setCurrentPdfPage(prev => Math.max(1, prev - 1))}
                    className="p-1.5 rounded-full hover:bg-white/10 text-zinc-300 disabled:opacity-30 disabled:pointer-events-none transition cursor-pointer"
                    title="Previous Page (Left Arrow)"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-[11px] font-mono font-bold px-2 text-[#ff4d00] tabular-nums">
                    {currentPdfPage}/{MASTER_PORTFOLIO_PAGES.length}
                  </span>
                  <button
                    type="button"
                    disabled={currentPdfPage >= MASTER_PORTFOLIO_PAGES.length}
                    onClick={() => setCurrentPdfPage(prev => Math.min(MASTER_PORTFOLIO_PAGES.length, prev + 1))}
                    className="p-1.5 rounded-full hover:bg-white/10 text-zinc-300 disabled:opacity-30 disabled:pointer-events-none transition cursor-pointer"
                    title="Next Page (Right Arrow)"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setShowMasterPdfModal(false)}
                  className="p-2 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-zinc-400 hover:text-white transition ml-1 cursor-pointer"
                  aria-label="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Modal Main Viewport */}
            <div className="flex-1 bg-black relative flex items-center justify-center p-4 overflow-hidden">
              <img
                src={MASTER_PORTFOLIO_PAGES[currentPdfPage - 1]?.imageUrl}
                alt={`Jonny Coke Portfolio Page ${currentPdfPage}`}
                className="max-h-full max-w-full object-contain rounded shadow-2xl border border-white/10"
              />

              <button
                type="button"
                disabled={currentPdfPage <= 1}
                onClick={() => setCurrentPdfPage(prev => Math.max(1, prev - 1))}
                className="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-[#0c0c10]/85 hover:bg-[#ff4d00] text-white border border-white/15 disabled:opacity-30 disabled:pointer-events-none transition shadow-lg cursor-pointer"
                aria-label="Previous Page"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <button
                type="button"
                disabled={currentPdfPage >= MASTER_PORTFOLIO_PAGES.length}
                onClick={() => setCurrentPdfPage(prev => Math.min(MASTER_PORTFOLIO_PAGES.length, prev + 1))}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-[#0c0c10]/85 hover:bg-[#ff4d00] text-white border border-white/15 disabled:opacity-30 disabled:pointer-events-none transition shadow-lg cursor-pointer"
                aria-label="Next Page"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Filmstrip Navigation Footer */}
            <div className="p-3 bg-[#070709] border-t border-white/10 flex items-center gap-2 overflow-x-auto scrollbar-thin">
              {MASTER_PORTFOLIO_PAGES.map(page => (
                <button
                  key={page.pageNumber}
                  type="button"
                  onClick={() => setCurrentPdfPage(page.pageNumber)}
                  className={`flex-shrink-0 relative rounded-md overflow-hidden border-2 transition cursor-pointer ${
                    currentPdfPage === page.pageNumber
                      ? 'border-[#ff4d00] ring-2 ring-[#ff4d00]/30'
                      : 'border-white/10 hover:border-white/30 opacity-60 hover:opacity-100'
                  }`}
                  style={{ width: '64px', height: '46px' }}
                >
                  <img
                    src={page.imageUrl}
                    alt={`Spread ${page.pageNumber}`}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  <span className="absolute bottom-0.5 right-0.5 px-1 rounded text-[8px] font-mono font-bold bg-black/80 text-white">
                    {page.pageNumber}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
