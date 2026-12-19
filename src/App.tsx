import React, { useState, useEffect, useRef } from 'react';
import { DesignInvaders3D } from './game/DesignInvaders3D';
import { DesignInvadersCanvas } from './game/DesignInvadersCanvas';
import { AsteroidsCanvas } from './game/AsteroidsCanvas';
import { PongCanvas } from './game/PongCanvas';
import { ThreeBackground } from './components/ThreeBackground';
import { ThreeShowcaseStage } from './components/ThreeShowcaseStage';
import { GameErrorBoundary } from './components/GameErrorBoundary';
import { PortfolioViewer } from './components/PortfolioViewer';
import { CVViewer } from './components/CVViewer';
import { LeaderboardModal } from './components/LeaderboardModal';
import { MotionCursorTrail } from './components/MotionCursorTrail';
import { AccessibilitySettings } from './game/types';
import { CREATOR_PROFILE, PORTFOLIO_PROJECTS } from './data/portfolioData';
import { getLeaderboard } from './game/leaderboard';
import { soundEngine } from './game/audio';
import { jigsawVoiceEngine } from './game/jigsawVoiceEngine';
import {
  Gamepad2,
  Trophy,
  Briefcase,
  FileText,
  Sparkles,
  Volume2,
  VolumeX,
  Eye,
  Sliders,
  UploadCloud,
  Move3d,
  Layers,
  CheckCircle2,
  Phone,
  Mail,
  MapPin,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  ShieldAlert,
  Lock,
  Unlock,
  Rocket,
  Bot,
  Download,
  FolderArchive,
  X,
  ArrowUpRight,
  Play,
} from 'lucide-react';
import { RecruiterIntroGatekeeper } from './components/RecruiterIntroGatekeeper';
import { LuxuryWhiteCVPortfolio } from './components/LuxuryWhiteCVPortfolio';
import { GenerativeWireframeSculpture } from './components/GenerativeWireframeSculpture';
import {
  ProtocolTransitionHUD,
  ProtocolTransitionPhase,
} from './components/ProtocolTransitionHUD';
import { SeasonalAtmosphere } from './components/SeasonalAtmosphere';
import {
  resolveActiveSeason,
  readSeasonalPreference,
  writeSeasonalPreference,
  prefersSystemReducedMotion,
} from './utils/seasonalTheme';

export default function App() {
  // Navigation View: '3d' | '2d' | 'portfolio' | 'cv'
  const [currentView, setCurrentView] = useState<'3d' | '2d' | 'portfolio' | 'cv'>('3d');
  const [selectedProjectId, setSelectedProjectId] = useState<string | undefined>(undefined);
  const [scrollProgress, setScrollProgress] = useState<number>(0);

  // Active 2D Game: 'asteroids' | 'pong' | 'invaders'
  const [active2dGame, setActive2dGame] = useState<'asteroids' | 'pong' | 'invaders'>('asteroids');

  // Unique arcade games played tracker for progressive 1/3 unlock (1 game = 1/3, 2 games = 2/3, 3+ games = 3/3)
  const [playedGames, setPlayedGames] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('coke_unique_games_played');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Progression notification toast
  const [progressionToast, setProgressionToast] = useState<{
    gameName: string;
    fraction: string;
    caseStudyCount: number;
  } | null>(null);
  const playedGamesRef = useRef<string[]>(playedGames);
  const progressionToastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    playedGamesRef.current = playedGames;
  }, [playedGames]);

  useEffect(() => {
    return () => {
      if (progressionToastTimerRef.current !== null) {
        window.clearTimeout(progressionToastTimerRef.current);
      }
    };
  }, []);

  // Entry site flow: start as white luxury CV portfolio, then after 3 clicks flash parody error,
  // run a non-blocking 10s corner clock countdown, and transition via CRT static into Jigsaw Protocol.
  const [entrySiteMode, setEntrySiteMode] = useState<'luxury_cv' | 'jigsaw_arcade'>('luxury_cv');
  const [cvClickCount, setCvClickCount] = useState<number>(0);
  const [transitionPhase, setTransitionPhase] = useState<ProtocolTransitionPhase>('browsing');
  const [countdownSeconds, setCountdownSeconds] = useState<number>(10);
  const [parodyMessageIndex, setParodyMessageIndex] = useState<number>(0);

  // Recruiter Gatekeeper: Engaged as soon as the site transitions into the Jigsaw / Arcade universe
  const [gatekeeperDismissed, setGatekeeperDismissed] = useState<boolean>(false);
  const [showGatekeeperModal, setShowGatekeeperModal] = useState<boolean>(false);

  // All content must be locked and inaccessible until games are played
  const [unlockedProjects, setUnlockedProjects] = useState<string[]>([]);

  // Accessibility & gameplay settings (honors OS prefers-reduced-motion on load)
  const [settings, setSettings] = useState<AccessibilitySettings>(() => ({
    highContrast: false,
    reducedMotion: prefersSystemReducedMotion(),
    soundEnabled: true,
    autoFire: false,
  }));

  // Date-scheduled seasonal atmosphere (Dec 1–30 Winter, Dec 31–Jan 7 New Year, otherwise off)
  const [activeSeason] = useState(() => resolveActiveSeason());
  const [seasonalEnabled, setSeasonalEnabled] = useState<boolean>(() => readSeasonalPreference());

  const handleToggleSeasonal = () => {
    setSeasonalEnabled(prev => {
      const next = !prev;
      writeSeasonalPreference(next);
      return next;
    });
  };

  // Modals
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [showSettingsMenu, setShowSettingsMenu] = useState(false);
  const [showPrivateExportModal, setShowPrivateExportModal] = useState(false);

  // Private owner export shortcut (Press Shift+D or open with ?download=true)
  // Kept 100% invisible to normal public website visitors
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.shiftKey && (e.key === 'D' || e.key === 'd')) {
        setShowPrivateExportModal(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    if (window.location.search.includes('download=true') || window.location.search.includes('export=true')) {
      setShowPrivateExportModal(true);
    }

    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
      setScrollProgress(pct);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const PORTFOLIO_REQUIRED_SCORE = 300;
  const CV_REQUIRED_SCORE = 600;

  // High score tracking & earned access
  const [topScore, setTopScore] = useState<number>(0);
  const [currentScore, setCurrentScore] = useState<number>(0);
  const [portfolioEarned, setPortfolioEarned] = useState<boolean>(() => {
    return localStorage.getItem('coke_portfolio_earned') === 'true';
  });
  const [cvEarned, setCvEarned] = useState<boolean>(() => {
    return localStorage.getItem('coke_cv_earned') === 'true';
  });

  // Synchronize progressive unlock based on unique arcade games played
  useEffect(() => {
    const uniqueCount = playedGames.length;
    if (uniqueCount > 0) {
      let unlockedSliceCount = 0;
      if (uniqueCount === 1) unlockedSliceCount = Math.ceil(PORTFOLIO_PROJECTS.length / 3);
      else if (uniqueCount === 2) unlockedSliceCount = Math.ceil((PORTFOLIO_PROJECTS.length * 2) / 3);
      else if (uniqueCount >= 3) {
        unlockedSliceCount = PORTFOLIO_PROJECTS.length;
        setPortfolioEarned(true);
      }
      const projectsToUnlock = PORTFOLIO_PROJECTS.slice(0, unlockedSliceCount).map(p => p.id);
      setUnlockedProjects(existing => Array.from(new Set([...existing, ...projectsToUnlock])));
    }
  }, [playedGames]);

  // Handle unique game played progression event (free of updater side-effects for React StrictMode)
  const handleGamePlayed = (gameId: string) => {
    const current = playedGamesRef.current;
    if (current.includes(gameId)) return;

    const next = [...current, gameId];
    playedGamesRef.current = next;
    setPlayedGames(next);
    try {
      localStorage.setItem('coke_unique_games_played', JSON.stringify(next));
    } catch {}

    const uniqueCount = next.length;
    let unlockedSliceCount = 0;
    if (uniqueCount === 1) unlockedSliceCount = Math.ceil(PORTFOLIO_PROJECTS.length / 3);
    else if (uniqueCount === 2) unlockedSliceCount = Math.ceil((PORTFOLIO_PROJECTS.length * 2) / 3);
    else if (uniqueCount >= 3) {
      unlockedSliceCount = PORTFOLIO_PROJECTS.length;
      setPortfolioEarned(true);
      try { localStorage.setItem('coke_portfolio_earned', 'true'); } catch {}
    }

    const projectsToUnlock = PORTFOLIO_PROJECTS.slice(0, unlockedSliceCount).map(p => p.id);
    setUnlockedProjects(existing => Array.from(new Set([...existing, ...projectsToUnlock])));

    soundEngine.playLevelUp();

    const gameNames: Record<string, string> = {
      '3d-invaders': 'Design Invaders 3D',
      '2d-invaders': 'Design Invaders 2D',
      'asteroids': 'Vector Asteroids',
      'pong': 'Pong vs A.T.S. Bot',
    };

    setProgressionToast({
      gameName: gameNames[gameId] || gameId,
      fraction: `${Math.min(3, uniqueCount)}/3`,
      caseStudyCount: unlockedSliceCount,
    });

    if (progressionToastTimerRef.current !== null) {
      window.clearTimeout(progressionToastTimerRef.current);
    }
    progressionToastTimerRef.current = window.setTimeout(() => {
      setProgressionToast(null);
      progressionToastTimerRef.current = null;
    }, 5000);
  };

  useEffect(() => {
    const scores = getLeaderboard();
    const userScores = scores.filter(s => !['1', '2', '3', '4', '5', '6'].includes(s.id));
    if (userScores.length > 0) {
      const top = userScores[0].score;
      setTopScore(top);
      if (top >= PORTFOLIO_REQUIRED_SCORE) {
        setPortfolioEarned(true);
        try { localStorage.setItem('coke_portfolio_earned', 'true'); } catch {}
      }
      if (top >= CV_REQUIRED_SCORE) {
        setCvEarned(true);
        try { localStorage.setItem('coke_cv_earned', 'true'); } catch {}
      }
      const qualifiedIds = PORTFOLIO_PROJECTS.filter(p => p.unlockScore <= top).map(p => p.id);
      if (qualifiedIds.length > 0) {
        setUnlockedProjects(prev => Array.from(new Set([...prev, ...qualifiedIds])));
      }
    }
  }, []);

  const handleScoreUpdate = (newScore: number) => {
    setCurrentScore(newScore);
    setTopScore(prev => Math.max(prev, newScore));
    if (newScore >= PORTFOLIO_REQUIRED_SCORE && !portfolioEarned) {
      setPortfolioEarned(true);
      try { localStorage.setItem('coke_portfolio_earned', 'true'); } catch {}
    }
    if (newScore >= CV_REQUIRED_SCORE && !cvEarned) {
      setCvEarned(true);
      try { localStorage.setItem('coke_cv_earned', 'true'); } catch {}
    }
    const newlyUnlocked = PORTFOLIO_PROJECTS.filter(p => p.unlockScore <= newScore).map(p => p.id);
    if (newlyUnlocked.length > 0) {
      setUnlockedProjects(prev => {
        const merged = Array.from(new Set([...prev, ...newlyUnlocked]));
        return merged.length === prev.length ? prev : merged;
      });
    }
  };

  const handleUpdateSettings = (newSettings: Partial<AccessibilitySettings>) => {
    if (newSettings.soundEnabled === false) {
      soundEngine.mute();
    } else if (newSettings.soundEnabled === true) {
      soundEngine.unmute();
    }
    setSettings(prev => ({ ...prev, ...newSettings }));
  };

  const handleUnlockProject = (projectId: string) => {
    setUnlockedProjects(prev => (prev.includes(projectId) ? prev : [...prev, projectId]));
  };

  const handleOpenPortfolioWithProject = (projectId?: string) => {
    if (projectId) setSelectedProjectId(projectId);
    setCurrentView('portfolio');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBowOutToPortfolio = (projectId?: string) => {
    soundEngine.playClick();
    setTransitionPhase('complete');
    setEntrySiteMode('jigsaw_arcade');
    setGatekeeperDismissed(true);
    setShowGatekeeperModal(false);
    setPortfolioEarned(true);
    setCvEarned(true);
    setUnlockedProjects(PORTFOLIO_PROJECTS.map(p => p.id));
    try {
      localStorage.setItem('recruiter_gatekeeper_passed', 'true');
      localStorage.setItem('coke_portfolio_earned', 'true');
      localStorage.setItem('coke_cv_earned', 'true');
    } catch {}
    if (projectId) {
      setSelectedProjectId(projectId);
    } else {
      const leadFirst = PORTFOLIO_PROJECTS.find(p => p.isLeadShowcase)?.id || PORTFOLIO_PROJECTS[0].id;
      setSelectedProjectId(leadFirst);
    }
    setCurrentView('portfolio');
    window.scrollTo({ top: 0, behavior: settings.reducedMotion ? 'auto' : 'smooth' });
  };

  const CLICK_TRIGGER_THRESHOLD = 3;

  const handleUnlockEntryAudio = () => {
    if (settings.soundEnabled) {
      soundEngine.unmute();
    }
    soundEngine.resumeContext();
    void jigsawVoiceEngine.unlock();
  };

  const handleWhitePortfolioClick = () => {
    handleUnlockEntryAudio();
    if (transitionPhase !== 'browsing') return;
    const nextCount = cvClickCount + 1;
    setCvClickCount(nextCount);
    if (nextCount >= CLICK_TRIGGER_THRESHOLD) {
      if (settings.soundEnabled) {
        soundEngine.unmute();
        soundEngine.resumeContext();
        soundEngine.playPrecisionSurge();
      }
      setParodyMessageIndex(prev => (prev + 1) % 2);
      setCountdownSeconds(10);
      setTransitionPhase('parody_flash');
    }
  };

  // Auto-dismiss the parody flash modal after 2.6s so the user keeps browsing during the countdown
  useEffect(() => {
    if (transitionPhase !== 'parody_flash') return;
    const timer = window.setTimeout(() => {
      setTransitionPhase(prev => (prev === 'parody_flash' ? 'countdown' : prev));
    }, 2600);
    return () => window.clearTimeout(timer);
  }, [transitionPhase]);

  // 1-second corner clock countdown while keeping the white portfolio 100% interactive
  useEffect(() => {
    if (transitionPhase !== 'parody_flash' && transitionPhase !== 'countdown') return;
    const interval = window.setInterval(() => {
      setCountdownSeconds(prev => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [transitionPhase]);

  // Trigger architectural polarity-inversion curtain as soon as countdown hits 00:00
  useEffect(() => {
    if (
      (transitionPhase === 'countdown' || transitionPhase === 'parody_flash') &&
      countdownSeconds <= 0
    ) {
      setTransitionPhase('static_burst');
    }
  }, [transitionPhase, countdownSeconds]);

  // Execute architectural shutter inversion & seamlessly swap into the Jigsaw Protocol chamber
  useEffect(() => {
    if (transitionPhase !== 'static_burst') return;
    if (!soundEngine.getMuted()) {
      soundEngine.resumeContext();
      soundEngine.playPrecisionSurge();
    }
    const chimeTimer = window.setTimeout(() => {
      if (!soundEngine.getMuted()) {
        soundEngine.playClick();
      }
    }, 640);

    const swapTimer = window.setTimeout(() => {
      setEntrySiteMode('jigsaw_arcade');
      setGatekeeperDismissed(false);
      setShowGatekeeperModal(true);
      window.scrollTo({ top: 0, behavior: 'auto' });
    }, 780);

    const finishTimer = window.setTimeout(() => {
      setTransitionPhase('complete');
    }, 1450);

    return () => {
      window.clearTimeout(chimeTimer);
      window.clearTimeout(swapTimer);
      window.clearTimeout(finishTimer);
    };
  }, [transitionPhase]);

  const handleOpenCV = () => {
    setCvEarned(true);
    try {
      localStorage.setItem('coke_cv_earned', 'true');
    } catch {}
    setCurrentView('cv');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      {entrySiteMode === 'luxury_cv' ? (
        <LuxuryWhiteCVPortfolio
          onRegisterClick={handleWhitePortfolioClick}
          onPortalEnter={handleUnlockEntryAudio}
          onSkipToPortfolio={transitionPhase !== 'browsing' ? handleBowOutToPortfolio : undefined}
          reducedMotion={settings.reducedMotion}
          activeSeasonId={activeSeason.id}
          seasonLabel={activeSeason.shortLabel}
          seasonWindowLabel={activeSeason.windowLabel}
          seasonalEnabled={seasonalEnabled}
          onToggleSeasonal={handleToggleSeasonal}
        />
      ) : (
        <div
          className={`min-h-screen text-[#f5f5f3] font-sans-clean antialiased flex flex-col selection:bg-[#ff4d00]/30 selection:text-white relative overflow-x-clip ${
            settings.highContrast ? 'bg-black' : 'bg-[#070709]'
      }`}
    >
      {/* Top Scroll Progress Hairline */}
      <div className="fixed top-0 left-0 right-0 h-[2px] z-50 bg-white/5 pointer-events-none">
        <div
          className="h-full origin-left bg-[#ff4d00] transition-transform duration-150"
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </div>

      {/* Dynamic Ambient 3D Background (mounted after gatekeeper dismissal; paused during 2D games & modals) */}
      {gatekeeperDismissed && (
        <ThreeBackground
          reducedMotion={settings.reducedMotion}
          intensity={currentView === '3d' ? 'immersive' : 'ambient'}
          paused={currentView === '2d' || showGatekeeperModal || showLeaderboard}
        />
      )}

      {/* Motion-Reactive Cursor Trail (Appears exclusively in 3D and 2D Arcade views; respects reducedMotion) */}
      <MotionCursorTrail
        enabled={(currentView === '3d' || currentView === '2d') && gatekeeperDismissed && !showGatekeeperModal}
        reducedMotion={settings.reducedMotion}
      />

      {/* ARCHITECTURAL 3-ZONE DARK HEADER (Mirrors Intro Page Grammar) */}
      <header className="sticky top-0 z-40 bg-[#070709]/92 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-[1380px] mx-auto px-3 sm:px-8 lg:px-12 h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-8">
          {/* Zone 1: Brand Wordmark & Official Monogram */}
          <button
            id="brand-header-home-btn"
            type="button"
            onClick={e => {
              e.currentTarget.blur();
              soundEngine.playClick();
              setCurrentView('3d');
              window.scrollTo({ top: 0, behavior: settings.reducedMotion ? 'auto' : 'smooth' });
            }}
            className="group flex items-center gap-2 sm:gap-3 text-left whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#ff4d00]"
          >
            <img
              src="./image.png?v=3"
              alt="JC Logo"
              className="w-5 h-7 sm:w-7 sm:h-9 object-contain shrink-0 transition-transform duration-300 group-hover:scale-105"
              referrerPolicy="no-referrer"
            />
            <span className="font-architectural-display text-sm sm:text-xl font-extrabold tracking-[-0.03em] text-white group-hover:text-[#ff4d00] transition-colors whitespace-nowrap shrink-0">
              jonnycoke.com
            </span>
          </button>

          {/* Zone 2: Minimal Architectural Underline Navigation */}
          <nav
            aria-label="Primary studio navigation"
            className="hidden md:flex items-center gap-7 text-[13px] font-medium text-zinc-400"
          >
            <button
              id="nav-tab-3d"
              type="button"
              onClick={e => {
                e.currentTarget.blur();
                soundEngine.playClick();
                setCurrentView('3d');
              }}
              className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1.5px] after:bg-[#ff4d00] after:transition-all after:duration-200 flex items-center gap-1.5 ${
                currentView === '3d'
                  ? 'text-white font-semibold after:w-full'
                  : 'hover:text-white after:w-0 hover:after:w-full'
              }`}
            >
              <span>3D Stage</span>
            </button>

            <button
              id="nav-tab-2d"
              type="button"
              onClick={e => {
                e.currentTarget.blur();
                soundEngine.playClick();
                setCurrentView('2d');
              }}
              className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1.5px] after:bg-[#ff4d00] after:transition-all after:duration-200 flex items-center gap-1.5 ${
                currentView === '2d'
                  ? 'text-white font-semibold after:w-full'
                  : 'hover:text-white after:w-0 hover:after:w-full'
              }`}
            >
              <span>2D Arcade</span>
            </button>

            <button
              id="nav-tab-portfolio"
              type="button"
              onClick={e => {
                e.currentTarget.blur();
                soundEngine.playClick();
                setCurrentView('portfolio');
              }}
              className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1.5px] after:bg-[#ff4d00] after:transition-all after:duration-200 flex items-center gap-1.5 ${
                currentView === 'portfolio'
                  ? 'text-white font-semibold after:w-full'
                  : 'hover:text-white after:w-0 hover:after:w-full'
              }`}
            >
              <span>Selected Work</span>
              {!portfolioEarned && (
                <Lock className="w-3 h-3 text-[#ff4d00]" aria-label="Locked" />
              )}
            </button>

            <button
              id="nav-tab-cv"
              type="button"
              onClick={e => {
                e.currentTarget.blur();
                soundEngine.playClick();
                handleOpenCV();
              }}
              className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1.5px] after:bg-[#ff4d00] after:transition-all after:duration-200 flex items-center gap-1.5 ${
                currentView === 'cv'
                  ? 'text-white font-semibold after:w-full'
                  : 'hover:text-white after:w-0 hover:after:w-full'
              }`}
            >
              <span>CV &amp; AR</span>
            </button>
          </nav>

          {/* Zone 3: Right Studio Controls & Primary CTA */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              id="header-recruiter-gatekeeper-btn"
              type="button"
              onClick={e => {
                e.currentTarget.blur();
                soundEngine.playSawClank();
                setShowGatekeeperModal(true);
              }}
              className="p-1.5 sm:px-3 sm:py-2 rounded-full bg-white/[0.04] hover:bg-red-950/70 border border-white/10 hover:border-red-600/60 text-zinc-300 hover:text-white transition flex items-center gap-1.5 text-xs font-mono cursor-pointer"
              title="Reverse-Recruiter Chamber (Jigsaw Gatekeeper)"
            >
              <ShieldAlert className="w-3.5 h-3.5 text-[#ff4d00]" />
              <span className="hidden lg:inline-block">Chamber</span>
            </button>

            <button
              id="header-leaderboard-btn"
              type="button"
              onClick={e => {
                e.currentTarget.blur();
                setShowLeaderboard(true);
              }}
              className="p-1.5 sm:px-3 sm:py-2 rounded-full bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-zinc-300 hover:text-white transition flex items-center gap-1.5 text-xs font-mono cursor-pointer"
              title="Arcade Hall of Fame"
            >
              <Trophy className="w-3.5 h-3.5 text-[#ff4d00]" />
              <span className="hidden sm:inline-block font-semibold tabular-nums">
                {topScore > 0 ? topScore.toLocaleString() : 'Scores'}
              </span>
            </button>

            <button
              id="header-sound-btn"
              type="button"
              onClick={e => {
                e.currentTarget.blur();
                const muted = soundEngine.toggleMute();
                handleUpdateSettings({ soundEnabled: !muted });
              }}
              className="p-1.5 sm:p-2 rounded-full bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-zinc-300 hover:text-white transition cursor-pointer"
              title={settings.soundEnabled ? 'Mute Audio' : 'Unmute Audio'}
              aria-label={settings.soundEnabled ? 'Mute Audio' : 'Unmute Audio'}
            >
              {settings.soundEnabled ? (
                <Volume2 className="w-3.5 h-3.5 text-white" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-zinc-500" />
              )}
            </button>

            <button
              id="header-settings-toggle-btn"
              type="button"
              onClick={e => {
                e.currentTarget.blur();
                setShowSettingsMenu(!showSettingsMenu);
              }}
              className="p-1.5 sm:p-2 rounded-full bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-zinc-300 hover:text-white transition cursor-pointer"
              title="Accessibility & Display Settings"
              aria-label="Accessibility & Display Settings"
            >
              <Sliders className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={e => {
                e.currentTarget.blur();
                soundEngine.playClick();
                handleOpenCV();
              }}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white hover:bg-[#ff4d00] text-[#0a0a0b] hover:text-white text-xs font-semibold tracking-wide transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Launch AR CV</span>
            </button>
          </div>
        </div>

        {/* Mobile Sub-Navigation Bar */}
        <nav
          aria-label="Mobile studio views"
          className="flex flex-wrap md:hidden border-t border-white/10 bg-[#070709]/95 px-2.5 py-2 justify-between gap-1 text-[11px] font-medium"
        >
          <button
            type="button"
            onClick={e => {
              e.currentTarget.blur();
              setCurrentView('3d');
            }}
            className={`py-1 px-1.5 flex items-center gap-1 whitespace-nowrap ${
              currentView === '3d' ? 'text-[#ff4d00] font-semibold' : 'text-zinc-400'
            }`}
          >
            <Move3d className="w-3.5 h-3.5" />
            <span>3D Stage</span>
          </button>
          <button
            type="button"
            onClick={e => {
              e.currentTarget.blur();
              setCurrentView('2d');
            }}
            className={`py-1 px-1.5 flex items-center gap-1 whitespace-nowrap ${
              currentView === '2d' ? 'text-[#ff4d00] font-semibold' : 'text-zinc-400'
            }`}
          >
            <Gamepad2 className="w-3.5 h-3.5" />
            <span>2D Arcade</span>
          </button>
          <button
            type="button"
            onClick={e => {
              e.currentTarget.blur();
              setCurrentView('portfolio');
            }}
            className={`py-1 px-1.5 flex items-center gap-1 whitespace-nowrap ${
              currentView === 'portfolio' ? 'text-[#ff4d00] font-semibold' : 'text-zinc-400'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span>Work</span>
            {!portfolioEarned && <Lock className="w-2.5 h-2.5 text-[#ff4d00]" />}
          </button>
          <button
            type="button"
            onClick={e => {
              e.currentTarget.blur();
              handleOpenCV();
            }}
            className={`py-1 px-1.5 flex items-center gap-1 whitespace-nowrap ${
              currentView === 'cv' ? 'text-[#ff4d00] font-semibold' : 'text-zinc-400'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>AR CV</span>
          </button>
        </nav>
      </header>

      {/* Settings Dropdown Popover */}
      {showSettingsMenu && (
        <div className="fixed top-20 right-4 sm:right-8 z-50 w-72 bg-[#0d0d12]/95 backdrop-blur-xl border border-white/15 rounded-2xl p-4 shadow-2xl text-xs space-y-3">
          <div className="font-mono text-white font-bold uppercase tracking-wider text-[11px] pb-2 border-b border-white/10 flex items-center justify-between">
            <span>Accessibility Controls</span>
            <button
              type="button"
              onClick={() => setShowSettingsMenu(false)}
              className="text-zinc-500 hover:text-white cursor-pointer"
              aria-label="Close accessibility menu"
            >
              ✕
            </button>
          </div>
          <label className="flex items-center justify-between cursor-pointer text-zinc-300">
            <span>High Contrast Obsidian</span>
            <input
              type="checkbox"
              checked={settings.highContrast}
              onChange={e => handleUpdateSettings({ highContrast: e.target.checked })}
              className="accent-[#ff4d00]"
            />
          </label>
          <label className="flex items-center justify-between cursor-pointer text-zinc-300">
            <span>Reduced Motion</span>
            <input
              type="checkbox"
              checked={settings.reducedMotion}
              onChange={e => handleUpdateSettings({ reducedMotion: e.target.checked })}
              className="accent-[#ff4d00]"
            />
          </label>
          <label className="flex items-center justify-between cursor-pointer text-zinc-300">
            <span>Auto-Fire Cannons</span>
            <input
              type="checkbox"
              checked={settings.autoFire}
              onChange={e => handleUpdateSettings({ autoFire: e.target.checked })}
              className="accent-[#ff4d00]"
            />
          </label>
          {activeSeason.id !== 'none' && (
            <label className="flex items-center justify-between cursor-pointer text-zinc-300 pt-2 border-t border-white/10">
              <span>{activeSeason.label} ({activeSeason.windowLabel})</span>
              <input
                type="checkbox"
                checked={seasonalEnabled}
                onChange={handleToggleSeasonal}
                className="accent-[#ff4d00]"
              />
            </label>
          )}
        </div>
      )}

      {/* MAIN CONTAINER CONTENT */}
      <main className="flex-1 w-full">
        {/* VIEW 1: DARK-MODE ARCHITECTURAL HERO + 3D SPATIAL EXPERIENCE */}
        {gatekeeperDismissed && currentView === '3d' && (
          <div className="animate-in fade-in duration-300">
            {/* HERO SECTION: DARK-MODE EQUIVALENT OF INTRO SITE */}
            <section className="relative w-full min-h-[calc(100dvh-5rem)] flex flex-col justify-between border-b border-white/10 overflow-hidden bg-[#070709]/85">
              {/* Ambient Atmospheric Background Video Layer */}
              {!settings.reducedMotion && (
                <video
                  aria-hidden="true"
                  src="./assets/aistudio/background-loop_61a5c01d.mp4"
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="absolute inset-0 w-full h-full object-cover opacity-[0.12] mix-blend-screen pointer-events-none select-none"
                />
              )}

              {/* Warm Vermilion Atmospheric Gradients */}
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'radial-gradient(circle at 68% 42%, rgba(255, 77, 0, 0.16) 0%, rgba(255, 140, 66, 0.06) 34%, rgba(7, 7, 9, 0) 68%), radial-gradient(circle at 18% 82%, rgba(255, 77, 0, 0.08) 0%, transparent 52%)',
                }}
              />

              {/* Fine Vertical Structural Gridlines */}
              <div
                aria-hidden="true"
                className="absolute inset-0 max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 pointer-events-none"
              >
                <div className="h-full w-full grid grid-cols-2 lg:grid-cols-4 border-x border-white/[0.06]">
                  <div className="border-r border-white/[0.06]" />
                  <div className="border-r border-white/[0.06] hidden lg:block" />
                  <div className="border-r border-white/[0.06] hidden lg:block" />
                </div>
              </div>

              {/* LAYER 1: Mid-Depth Display Wordmark fading behind 3D sculpture */}
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-[12%] sm:top-[10%] lg:top-[7%] z-0 pointer-events-none select-none overflow-hidden px-4 sm:px-8 lg:px-12"
              >
                <div className="max-w-[1380px] mx-auto">
                  <div
                    style={{
                      maskImage:
                        'linear-gradient(180deg, rgba(0,0,0,0.92) 15%, rgba(0,0,0,0.2) 85%, rgba(0,0,0,0) 100%)',
                      WebkitMaskImage:
                        'linear-gradient(180deg, rgba(0,0,0,0.92) 15%, rgba(0,0,0,0.2) 85%, rgba(0,0,0,0) 100%)',
                    }}
                    className="font-architectural-display font-extrabold uppercase tracking-[-0.055em] leading-[0.84] text-white/[0.07] text-[15vw] sm:text-[13.5vw] lg:text-[9.2rem] xl:text-[10.8rem]"
                  >
                    JONNY
                    <br />
                    COKE
                  </div>
                </div>
              </div>

              {/* LAYER 2: REAL-TIME THREE.JS GENERATIVE WIREFRAME SCULPTURE (DARK THEME) */}
              <div className="absolute inset-0 z-10 pointer-events-none flex items-center justify-center lg:justify-end">
                <div className="w-full h-[46vh] sm:h-[64vh] lg:w-[66%] lg:h-[82vh] max-w-[920px] -mt-28 sm:-mt-8 lg:mt-0 lg:mr-4 opacity-80 sm:opacity-100">
                  <GenerativeWireframeSculpture
                    mode="auto"
                    scrollProgress={scrollProgress}
                    reducedMotion={settings.reducedMotion}
                    theme="dark"
                  />
                </div>
              </div>

              {/* LAYER 3: FOREGROUND EDITORIAL CONTENT & INTERACTIVE LAUNCHERS */}
              <div className="relative z-20 max-w-[1380px] w-full mx-auto px-4 sm:px-8 lg:px-12 pt-8 sm:pt-12 pb-6 flex-1 flex flex-col justify-between gap-10 pointer-events-none">
                {/* Top Editorial Spec Line */}
                <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-400 pointer-events-auto">
                  <span className="font-mono tracking-wide">
                    Clearance Verified · Jonathan Coke Interactive Archive
                  </span>
                  <span className="font-mono tabular-nums text-white">
                    London, UK · {unlockedProjects.length}/{PORTFOLIO_PROJECTS.length} Case Studies Live
                  </span>
                </div>

                {/* Bottom Split: Headline + Action Pair & 3D Sculpture Switcher */}
                <div className="pt-28 sm:pt-36 lg:pt-20 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
                  <div className="lg:col-span-7 space-y-5 pointer-events-auto min-w-0">
                    <h1
                      style={{ textWrap: 'balance' }}
                      className="font-architectural-display text-[2.15rem] sm:text-5xl lg:text-[3.75rem] font-extrabold tracking-[-0.04em] leading-[0.98] text-white"
                    >
                      Craft decoded through{' '}
                      <span className="text-[#ff4d00]">spatial</span> code &amp; motion.
                    </h1>

                    <p className="text-sm sm:text-base text-zinc-400 leading-relaxed max-w-xl font-normal">
                      Beyond the protocol sits the working studio: real-time WebGL arcade engines, progressive
                      case study archives, 33-page master folio spreads, and an Augmented Reality CV.
                    </p>

                    <div className="pt-2 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={e => {
                          e.currentTarget.blur();
                          soundEngine.playClick();
                          document.getElementById('invaders-3d-stage')?.scrollIntoView({
                            behavior: settings.reducedMotion ? 'auto' : 'smooth',
                            block: 'start',
                          });
                        }}
                        className="group px-5 sm:px-6 py-3 rounded-full bg-white hover:bg-[#ff4d00] text-[#0a0a0b] hover:text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2.5 transition-all duration-200 active:scale-[0.98] cursor-pointer sm:whitespace-nowrap max-w-full"
                      >
                        <span>Enter 3D Battle Arena</span>
                        <ArrowUpRight className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleBowOutToPortfolio()}
                        className="px-5 py-3 rounded-full border border-white/15 bg-white/[0.04] hover:bg-white/[0.08] hover:border-[#ff4d00] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all duration-200 active:scale-[0.98] cursor-pointer sm:whitespace-nowrap max-w-full"
                      >
                        <Briefcase className="w-3.5 h-3.5 shrink-0 text-[#ff4d00]" />
                        <span>Bow Out · Skip to 5 Case Studies</span>
                      </button>
                    </div>
                  </div>

                  {/* Right Column: Featured Peek + 3D Form Controls */}
                  <div className="lg:col-span-5 flex flex-col lg:items-end justify-end gap-3.5 pointer-events-auto min-w-0">
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        handleOpenCV();
                      }}
                      className="group/peek hidden sm:flex items-center gap-3.5 p-2.5 pr-4 rounded-2xl bg-[#101014]/90 backdrop-blur-md border border-white/10 hover:border-[#ff4d00] transition-all duration-200 cursor-pointer max-w-[340px] text-left"
                    >
                      <div className="w-16 h-12 rounded-xl overflow-hidden bg-black shrink-0 border border-white/10">
                        <img
                          src="./portfolio/pages/page_02.png"
                          alt="Dietetics Today AR Live Cover"
                          className="w-full h-full object-cover object-top"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-[11px] font-mono text-[#ff4d00] font-semibold">
                          AR Specimen · Spatial CV
                        </div>
                        <div className="font-architectural-display text-xs font-bold text-white truncate">
                          Launch Holo-Studio &amp; QR
                        </div>
                      </div>
                      <ArrowUpRight className="w-4 h-4 text-zinc-500 group-hover/peek:text-[#ff4d00] shrink-0 transition-colors" />
                    </button>
                  </div>
                </div>

                {/* Bottom 4-Column Structural Hairline Ledger */}
                <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-white/10 pt-5 gap-y-4 divide-x divide-white/10 pointer-events-auto">
                  <div className="pr-4">
                    <div className="font-architectural-display text-xl sm:text-2xl font-extrabold text-white tracking-tight tabular-nums">
                      {Math.min(3, playedGames.length)} / 3
                    </div>
                    <div className="text-[11px] text-zinc-400 mt-0.5">
                      Arcade Engines Cleared
                    </div>
                  </div>
                  <div className="px-4">
                    <div className="font-architectural-display text-xl sm:text-2xl font-extrabold text-white tracking-tight tabular-nums">
                      {unlockedProjects.length} / {PORTFOLIO_PROJECTS.length}
                    </div>
                    <div className="text-[11px] text-zinc-400 mt-0.5">
                      Verified Case Studies
                    </div>
                  </div>
                  <div className="pr-4 lg:px-4">
                    <div className="font-architectural-display text-xl sm:text-2xl font-extrabold text-[#ff4d00] tracking-tight tabular-nums">
                      {topScore > 0 ? topScore.toLocaleString() : '0'}
                    </div>
                    <div className="text-[11px] text-zinc-400 mt-0.5">
                      Top Clearance Score
                    </div>
                  </div>
                  <div className="px-4">
                    <div className="font-architectural-display text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                      WCAG 2.2
                    </div>
                    <div className="text-[11px] text-zinc-400 mt-0.5">
                      AAA Contrast &amp; Motion Ready
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* INTERACTIVE 3D ARENA & SHOWCASE WRAPPER */}
            <div className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 py-10 sm:py-14 space-y-14">
              {/* 3D Game Section */}
              <section id="invaders-3d-stage" className="space-y-4 scroll-mt-24">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/10 pb-5">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#ff4d00]">
                      01 · Spatial Collision Engine
                    </p>
                    <h2 className="font-architectural-display text-2xl sm:text-3xl font-extrabold text-white mt-1 tracking-tight">
                      Design Invaders 3D
                    </h2>
                    <p className="text-xs sm:text-sm text-zinc-400 mt-1">
                      Defend accessible visual standards in real-time WebGL and progress toward full archive clearance.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      id="switch-to-2d-mode-btn"
                      type="button"
                      onClick={e => {
                        e.currentTarget.blur();
                        setCurrentView('2d');
                      }}
                      className="px-4 py-2 rounded-full text-xs font-semibold bg-white/[0.04] hover:bg-white/[0.08] text-zinc-200 border border-white/10 hover:border-[#ff4d00] transition flex items-center gap-2 cursor-pointer"
                    >
                      <Gamepad2 className="w-3.5 h-3.5 text-[#ff4d00]" />
                      <span>Switch to 2D Arcade</span>
                    </button>
                    <button
                      id="hero-open-cv-btn"
                      type="button"
                      onClick={e => {
                        e.currentTarget.blur();
                        handleOpenCV();
                      }}
                      className="px-4 py-2 rounded-full text-xs font-semibold bg-white hover:bg-[#ff4d00] text-[#0a0a0b] hover:text-white transition flex items-center gap-2 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Launch AR CV</span>
                    </button>
                  </div>
                </div>

                {/* 3D Game Canvas & Controls */}
                <GameErrorBoundary title="Design Invaders 3D">
                  <DesignInvaders3D
                    onOpenPortfolio={handleOpenPortfolioWithProject}
                    onOpenLeaderboard={() => setShowLeaderboard(true)}
                    settings={settings}
                    onUpdateSettings={handleUpdateSettings}
                    unlockedProjects={unlockedProjects}
                    onUnlockProject={handleUnlockProject}
                    onScoreUpdate={handleScoreUpdate}
                    onGamePlayed={() => handleGamePlayed('3d-invaders')}
                  />
                </GameErrorBoundary>
              </section>

              {/* 3D WebGL Showcase Stage */}
              <section className="pt-10 border-t border-white/10">
                <GameErrorBoundary title="3D Spatial Showcase Stage">
                  <ThreeShowcaseStage
                    onSelectProject={handleOpenPortfolioWithProject}
                    onOpenCV={handleOpenCV}
                    reducedMotion={settings.reducedMotion}
                    onScoreUpdate={handleScoreUpdate}
                    portfolioEarned={portfolioEarned}
                    cvEarned={cvEarned}
                    isGatekeeperActive={!gatekeeperDismissed || showGatekeeperModal}
                  />
                </GameErrorBoundary>
              </section>
            </div>
          </div>
        )}

        {/* VIEW 2: 2D RETRO CANVAS ARCADE */}
        {currentView === '2d' && (
          <div className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 py-8 sm:py-10 space-y-6 animate-in fade-in duration-300">
            {/* 2D Arcade Architectural Header */}
            <div className="p-6 sm:p-8 rounded-3xl bg-[#0c0c10]/95 border border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
              <div>
                <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#ff4d00]">
                  2D Retro Vector Suite · {Math.min(3, playedGames.length)}/3 Portfolio Unlocked ·{' '}
                  <span className="text-zinc-400">
                    {unlockedProjects.length} of {PORTFOLIO_PROJECTS.length} Case Studies Live
                  </span>
                </div>
                <h2 className="font-architectural-display text-2xl sm:text-3xl font-extrabold text-white mt-1.5 tracking-tight">
                  {active2dGame === 'asteroids' && 'Vector Asteroids: Inertia & Multi-Stage Fracturing'}
                  {active2dGame === 'pong' && 'Pong vs A.T.S. Bot: Defeat the Screen to Earn CV'}
                  {active2dGame === 'invaders' && 'Design Invaders 2D: Retro Vector Canvas Engine'}
                </h2>
                <p className="text-xs sm:text-sm text-zinc-400 mt-1">
                  Play any arcade engine to unlock 1/3 of the verified portfolio. Defeating the A.T.S. Bot in Pong awards instant Executive CV access.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-auto">
                <button
                  type="button"
                  onClick={() => setCurrentView('3d')}
                  className="px-4 py-2 rounded-full text-xs font-semibold bg-white/[0.04] hover:bg-white/[0.08] text-zinc-200 border border-white/10 hover:border-[#ff4d00] transition flex items-center gap-1.5 cursor-pointer"
                >
                  <Move3d className="w-3.5 h-3.5 text-[#ff4d00]" />
                  <span>3D Stage</span>
                </button>
                <button
                  type="button"
                  onClick={handleOpenCV}
                  className="px-4 py-2 rounded-full text-xs font-semibold bg-white hover:bg-[#ff4d00] text-[#0a0a0b] hover:text-white transition flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Launch AR CV</span>
                </button>
              </div>
            </div>

            {/* 2D ARCADE GAME SELECTOR TABS */}
            <div className="flex flex-wrap items-center gap-2 pb-1">
              <button
                id="arcade-tab-asteroids"
                type="button"
                onClick={e => {
                  e.currentTarget.blur();
                  setActive2dGame('asteroids');
                }}
                className={`px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-full text-xs font-semibold transition flex items-center gap-2 border cursor-pointer max-w-full ${
                  active2dGame === 'asteroids'
                    ? 'bg-white text-[#0a0a0b] border-white'
                    : 'bg-[#0c0c10] border-white/10 text-zinc-400 hover:text-white hover:border-[#ff4d00]/50'
                }`}
              >
                <Rocket className={`w-3.5 h-3.5 shrink-0 ${active2dGame === 'asteroids' ? 'text-[#ff4d00]' : 'text-zinc-400'}`} />
                <span>Vector Asteroids</span>
                {playedGames.includes('asteroids') && (
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-500" />
                )}
              </button>

              <button
                id="arcade-tab-pong"
                type="button"
                onClick={e => {
                  e.currentTarget.blur();
                  setActive2dGame('pong');
                }}
                className={`px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-full text-xs font-semibold transition flex items-center gap-2 border cursor-pointer max-w-full ${
                  active2dGame === 'pong'
                    ? 'bg-white text-[#0a0a0b] border-white'
                    : 'bg-[#0c0c10] border-white/10 text-zinc-400 hover:text-white hover:border-[#ff4d00]/50'
                }`}
              >
                <Bot className={`w-3.5 h-3.5 shrink-0 ${active2dGame === 'pong' ? 'text-[#ff4d00]' : 'text-zinc-400'}`} />
                <span>Pong vs A.T.S. Bot · CV Unlock</span>
                {playedGames.includes('pong') && (
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-500" />
                )}
              </button>

              <button
                id="arcade-tab-invaders"
                type="button"
                onClick={e => {
                  e.currentTarget.blur();
                  setActive2dGame('invaders');
                }}
                className={`px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-full text-xs font-semibold transition flex items-center gap-2 border cursor-pointer max-w-full ${
                  active2dGame === 'invaders'
                    ? 'bg-white text-[#0a0a0b] border-white'
                    : 'bg-[#0c0c10] border-white/10 text-zinc-400 hover:text-white hover:border-[#ff4d00]/50'
                }`}
              >
                <Gamepad2 className={`w-3.5 h-3.5 shrink-0 ${active2dGame === 'invaders' ? 'text-[#ff4d00]' : 'text-zinc-400'}`} />
                <span>Design Invaders 2D</span>
                {playedGames.includes('2d-invaders') && (
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-500" />
                )}
              </button>
            </div>

            {/* RENDER CURRENT 2D ARCADE GAME */}
            {active2dGame === 'asteroids' && (
              <GameErrorBoundary title="Vector Asteroids 2D">
                <AsteroidsCanvas
                  onOpenPortfolio={handleOpenPortfolioWithProject}
                  onOpenLeaderboard={() => setShowLeaderboard(true)}
                  settings={settings}
                  onUpdateSettings={handleUpdateSettings}
                  onGamePlayed={() => handleGamePlayed('asteroids')}
                  onScoreUpdate={handleScoreUpdate}
                  unlockedCount={unlockedProjects.length}
                />
              </GameErrorBoundary>
            )}

            {active2dGame === 'pong' && (
              <GameErrorBoundary title="Pong vs A.T.S. Bot">
                <PongCanvas
                  onUnlockCV={() => {
                    setCvEarned(true);
                    try {
                      localStorage.setItem('coke_cv_earned', 'true');
                    } catch {}
                  }}
                  onNavigateToCV={handleOpenCV}
                  settings={settings}
                  onUpdateSettings={handleUpdateSettings}
                  onGamePlayed={() => handleGamePlayed('pong')}
                />
              </GameErrorBoundary>
            )}

            {active2dGame === 'invaders' && (
              <GameErrorBoundary title="Design Invaders 2D">
                <DesignInvadersCanvas
                  onOpenPortfolio={handleOpenPortfolioWithProject}
                  onOpenLeaderboard={() => setShowLeaderboard(true)}
                  settings={settings}
                  onUpdateSettings={handleUpdateSettings}
                  unlockedProjects={unlockedProjects}
                  onUnlockProject={handleUnlockProject}
                  onScoreUpdate={handleScoreUpdate}
                  onGamePlayed={() => handleGamePlayed('2d-invaders')}
                />
              </GameErrorBoundary>
            )}
          </div>
        )}

        {/* VIEW 3: CASE STUDIES & PORTFOLIO */}
        {currentView === 'portfolio' && (
          <div className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 py-6 sm:py-8">
            <PortfolioViewer
              unlockedProjectIds={unlockedProjects}
              selectedProjectId={selectedProjectId}
              onSelectProject={id => setSelectedProjectId(id)}
              onBackToGame={() => setCurrentView('3d')}
              onOpen3DStage={() => setCurrentView('3d')}
              onOpenCV={handleOpenCV}
              onBowOutUnlock={() => handleBowOutToPortfolio()}
              highScore={topScore}
              isEarned={portfolioEarned}
              score={Math.max(currentScore, topScore)}
              requiredScore={PORTFOLIO_REQUIRED_SCORE}
              onPlayToEarn={() => {
                setCurrentView('3d');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              playedGames={playedGames}
              onNavigateToGame={gameId => {
                if (gameId === '3d-invaders') {
                  setCurrentView('3d');
                } else {
                  setCurrentView('2d');
                  if (gameId === 'asteroids' || gameId === 'pong') {
                    setActive2dGame(gameId);
                  } else {
                    setActive2dGame('invaders');
                  }
                }
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </div>
        )}

        {/* VIEW 4: CV */}
        {currentView === 'cv' && (
          <div className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 py-6 sm:py-8">
            <CVViewer
              onBack={() => setCurrentView('3d')}
              onSelectProject={handleOpenPortfolioWithProject}
              isEarned={cvEarned}
              score={Math.max(currentScore, topScore)}
              requiredScore={CV_REQUIRED_SCORE}
              onPlayToEarn={() => {
                setCurrentView('3d');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onPlayPong={() => {
                setCurrentView('2d');
                setActive2dGame('pong');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onUnlockCV={() => {
                setCvEarned(true);
                try {
                  localStorage.setItem('coke_cv_earned', 'true');
                } catch {}
              }}
            />
          </div>
        )}

        {/* PROGRESSIVE UNLOCK TOAST NOTIFICATION */}
        {progressionToast && (
          <div className="fixed bottom-4 left-3 right-3 sm:left-auto sm:bottom-6 sm:right-6 z-50 p-4 rounded-2xl bg-[#101015] border border-[#ff4d00]/60 shadow-2xl text-white flex items-center gap-3 animate-in slide-in-from-bottom-5 max-w-[calc(100vw-1.5rem)] sm:max-w-sm">
            <div className="w-10 h-10 rounded-xl bg-[#ff4d00]/15 text-[#ff4d00] flex items-center justify-center font-bold shrink-0">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] font-mono uppercase font-bold text-[#ff4d00]">
                Progressive Unlock · {progressionToast.fraction} Complete
              </div>
              <div className="text-xs font-semibold text-white">
                {progressionToast.gameName} played · {progressionToast.caseStudyCount} case studies unlocked.
              </div>
            </div>
          </div>
        )}
      </main>

      {/* MONUMENTAL DARK ARCHITECTURAL FOOTER (Mirrors Intro Footer Grammar) */}
      <footer className="mt-16 bg-[#050507] border-t border-white/10 py-12 sm:py-16 text-xs text-zinc-400 print:hidden">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Col 1: Identity */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img
                src="./image.png?v=3"
                alt="JC Logo"
                className="h-10 w-8 object-contain shrink-0"
                referrerPolicy="no-referrer"
              />
              <div>
                <span className="font-architectural-display font-extrabold text-white text-base block tracking-tight">
                  {CREATOR_PROFILE.name}
                </span>
                <span className="text-[11px] font-mono text-[#ff4d00]">
                  Senior Designer &amp; Product Architect
                </span>
              </div>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed">
              25+ years directing editorial print, Augmented Reality publications, WCAG 2.2 compliance, and WebGL motion craft.
            </p>
          </div>

          {/* Col 2: Navigation Links */}
          <div>
            <h4 className="font-mono text-white font-semibold uppercase tracking-widest text-[11px] mb-3.5">
              Studio Spaces
            </h4>
            <ul className="space-y-2 text-zinc-400">
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setCurrentView('3d');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-[#ff4d00] transition flex items-center gap-1.5 cursor-pointer"
                >
                  <Move3d className="w-3.5 h-3.5 text-[#ff4d00]" />
                  <span>3D Spatial Game &amp; Stage</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setCurrentView('2d');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-[#ff4d00] transition flex items-center gap-1.5 cursor-pointer"
                >
                  <Gamepad2 className="w-3.5 h-3.5 text-[#ff4d00]" />
                  <span>2D Retro Arcade Suite</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setCurrentView('portfolio');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-[#ff4d00] transition flex items-center gap-1.5 cursor-pointer"
                >
                  <Briefcase className="w-3.5 h-3.5 text-[#ff4d00]" />
                  <span>Portfolio &amp; Geoscientist Archive</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={handleOpenCV}
                  className="hover:text-[#ff4d00] transition flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#ff4d00]" />
                  <span>Augmented Reality &amp; Print CV</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Direct Contact */}
          <div>
            <h4 className="font-mono text-white font-semibold uppercase tracking-widest text-[11px] mb-3.5">
              Direct Contact
            </h4>
            <div className="space-y-2.5 text-zinc-300 text-xs">
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#ff4d00] shrink-0" />
                <span>{CREATOR_PROFILE.location}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#ff4d00] shrink-0" />
                <span>{CREATOR_PROFILE.phone}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#ff4d00] shrink-0" />
                <a
                  href={`mailto:${CREATOR_PROFILE.email}`}
                  className="hover:text-[#ff4d00] transition"
                >
                  {CREATOR_PROFILE.email}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <ExternalLink className="w-3.5 h-3.5 text-[#ff4d00] shrink-0" />
                <a
                  href={CREATOR_PROFILE.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#ff4d00] transition"
                >
                  jonnycoke.com
                </a>
              </div>
            </div>
          </div>

          {/* Col 4: Verified Archive */}
          <div>
            <h4 className="font-mono text-white font-semibold uppercase tracking-widest text-[11px] mb-3.5">
              Verified Deliverables
            </h4>
            <p className="text-xs text-zinc-400 mb-4 leading-relaxed">
              Commonwealth Secretariat, Transport for London, Geological Society of London, Heart Neuro, and DeWalt &amp; Stanley.
            </p>
            <button
              type="button"
              onClick={() => {
                setCurrentView('portfolio');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="w-full py-2.5 px-4 rounded-full bg-white hover:bg-[#ff4d00] text-[#0a0a0b] hover:text-white text-xs font-semibold transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <Briefcase className="w-3.5 h-3.5" />
              <span>Open Case Study Archive</span>
            </button>
          </div>
        </div>

        <div className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-zinc-500 font-mono">
          <span>© {new Date().getFullYear()} Jonathan Coke · jonnycoke.com</span>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
            {activeSeason.id !== 'none' && (
              <button
                type="button"
                onClick={handleToggleSeasonal}
                aria-pressed={seasonalEnabled}
                className="text-zinc-400 hover:text-[#ff4d00] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#ff4d00] whitespace-nowrap"
              >
                {activeSeason.shortLabel}: {seasonalEnabled ? 'On' : 'Off'}
              </button>
            )}
            <span>Three.js Generative Systems &amp; Interactive Portfolio</span>
          </div>
        </div>
      </footer>

      {/* MODALS */}
      {(!gatekeeperDismissed || showGatekeeperModal) && (
        <RecruiterIntroGatekeeper
          reducedMotion={settings.reducedMotion}
          onSkipToPortfolio={() => handleBowOutToPortfolio()}
          onComplete={() => {
            setGatekeeperDismissed(true);
            setShowGatekeeperModal(false);
            setPortfolioEarned(true);
            setCvEarned(true);
            const tierOneIds = PORTFOLIO_PROJECTS.filter(p => p.harmonicTier <= 1).map(p => p.id);
            setUnlockedProjects(prev => Array.from(new Set([...prev, ...tierOneIds])));
            try {
              localStorage.setItem('recruiter_gatekeeper_passed', 'true');
              localStorage.setItem('coke_portfolio_earned', 'true');
              localStorage.setItem('coke_cv_earned', 'true');
            } catch {}
          }}
          onDismissWithoutPassing={() => setShowGatekeeperModal(false)}
        />
      )}

      <LeaderboardModal isOpen={showLeaderboard} onClose={() => setShowLeaderboard(false)} />

      {/* PRIVATE OWNER DEPLOYMENT EXPORT MODAL (Triggered only by Shift+D or ?download=true) */}
      {showPrivateExportModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[150] flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md"
          onClick={() => setShowPrivateExportModal(false)}
        >
          <div
            className="relative w-full max-w-xl bg-[#090d18] border-2 border-emerald-600/70 rounded-2xl shadow-[0_0_50px_rgba(5,150,105,0.4)] overflow-hidden text-slate-200"
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-800 bg-gradient-to-r from-emerald-950/70 to-slate-900">
              <div className="flex items-center gap-2.5">
                <FolderArchive className="w-5 h-5 text-emerald-400" />
                <h3 className="font-mono text-sm sm:text-base font-bold text-white">
                  Owner Deployment Package Download
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowPrivateExportModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="p-5 sm:p-6 space-y-4 text-xs font-mono">
              <p className="text-slate-300 leading-relaxed">
                Choose the zip archive structure that matches your preferred IONOS extraction method:
              </p>

              {/* Package 1: Root-Level Package (No nested dist folder) */}
              <div className="p-4 rounded-xl bg-slate-900/90 border border-emerald-600/50 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-700/60 font-bold text-[10px]">
                      RECOMMENDED FOR IONOS
                    </span>
                    <span className="text-white font-bold text-sm">Package 1: Root-Level Files</span>
                  </div>
                  <span className="text-emerald-400 text-[11px]">(285 MB)</span>
                </div>
                <p className="text-slate-400 text-[11px]">
                  <strong>NO <code className="text-emerald-300">dist/</code> subfolder inside.</strong> All files (<code className="text-slate-300">index.html</code>, <code className="text-slate-300">.htaccess</code>, <code className="text-slate-300">assets/</code>) sit directly at the root of the archive. When you unpack in your domain&apos;s folder, everything lands directly in place.
                </p>
                <div className="pt-1">
                  <a
                    href="/jonnycoke-deploy-package.zip"
                    download="jonnycoke-deploy-package.zip"
                    className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center justify-center gap-2 shadow-lg transition"
                  >
                    <Download className="w-4 h-4" />
                    <span>DOWNLOAD ROOT-LEVEL ZIP (jonnycoke-deploy-package.zip)</span>
                  </a>
                </div>
              </div>

              {/* Package 2: With dist/ Folder Wrapper */}
              <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 text-[10px]">
                      FOLDER WRAPPER
                    </span>
                    <span className="text-white font-bold text-sm">Package 2: With dist/ Folder</span>
                  </div>
                  <span className="text-slate-400 text-[11px]">(285 MB)</span>
                </div>
                <p className="text-slate-400 text-[11px]">
                  Contains the <code className="text-amber-300">dist/</code> parent folder wrapper (<code className="text-slate-400">dist/index.html</code>, <code className="text-slate-400">dist/assets/</code>). Use this if you prefer unpacking into a separate <code className="text-slate-300">dist/</code> folder.
                </p>
                <div className="pt-1">
                  <a
                    href="/jonnycoke_with_dist_folder.zip"
                    download="jonnycoke_with_dist_folder.zip"
                    className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white font-bold flex items-center justify-center gap-2 border border-slate-700 transition"
                  >
                    <Download className="w-4 h-4" />
                    <span>DOWNLOAD WITH dist/ FOLDER (jonnycoke_with_dist_folder.zip)</span>
                  </a>
                </div>
              </div>

              <div className="p-2.5 rounded-lg bg-black/50 border border-slate-850 text-slate-400 text-[10px] flex items-center justify-between">
                <span>Press <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-white border border-slate-700">Shift + D</kbd> anytime in preview to toggle this modal.</span>
                <button
                  type="button"
                  onClick={() => setShowPrivateExportModal(false)}
                  className="text-slate-500 hover:text-white underline"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
        </div>
      )}

      {/* Date-Scheduled Seasonal Ambient Layer (Dec 1–30 Winter · Dec 31–Jan 7 New Year) */}
      <SeasonalAtmosphere
        season={activeSeason.id}
        enabled={seasonalEnabled}
        theme={entrySiteMode === 'luxury_cv' ? 'light' : 'dark'}
        reducedMotion={settings.reducedMotion}
        paused={
          transitionPhase === 'static_burst' ||
          (entrySiteMode === 'jigsaw_arcade' &&
            (currentView === '2d' || showGatekeeperModal || showLeaderboard || !gatekeeperDismissed))
        }
      />

      {/* Persistent CRT Static Burst Transition Overlay (continuous across light-to-Jigsaw swap) */}
      <ProtocolTransitionHUD
        phase={transitionPhase}
        secondsRemaining={countdownSeconds}
        parodyMessageIndex={parodyMessageIndex}
        onDismissParodyFlash={() => setTransitionPhase('countdown')}
        onSkipToStaticNow={() => {
          handleUnlockEntryAudio();
          setCountdownSeconds(0);
          setTransitionPhase('static_burst');
        }}
        onSkipToPortfolio={() => handleBowOutToPortfolio()}
        reducedMotion={settings.reducedMotion}
      />
    </>
  );
}
