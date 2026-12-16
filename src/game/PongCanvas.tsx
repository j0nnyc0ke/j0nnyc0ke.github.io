import React, { useEffect, useRef, useState, useCallback } from 'react';
import { AccessibilitySettings } from './types';
import { soundEngine } from './audio';
import { blurActiveNonInputElement } from '../utils/webglUtils';
import {
  FileText,
  Volume2,
  VolumeX,
  RotateCcw,
  Play,
  Pause,
  Trophy,
  ShieldCheck,
  Bot,
  User,
  Zap,
  Sparkles,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';

interface PongCanvasProps {
  onUnlockCV: () => void;
  onNavigateToCV: () => void;
  settings: AccessibilitySettings;
  onUpdateSettings: (newSettings: Partial<AccessibilitySettings>) => void;
  onGamePlayed?: () => void;
  onPlayerDied?: () => void;
  onReturnTo3D?: () => void;
}

const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 500;
const WINNING_SCORE = 3; // First to 3 points defeats the ATS Bot

export const PongCanvas: React.FC<PongCanvasProps> = ({
  onUnlockCV,
  onNavigateToCV,
  settings,
  onUpdateSettings,
  onGamePlayed,
  onPlayerDied,
  onReturnTo3D,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [gameState, setGameState] = useState<'menu' | 'playing' | 'paused' | 'player_won' | 'bot_won'>('menu');
  const [playerScore, setPlayerScore] = useState(0);
  const [botScore, setBotScore] = useState(0);
  const [botComment, setBotComment] = useState<string>('A.T.S. Bot online. Scanning applicant credentials...');
  const [autoReturnCountdown, setAutoReturnCountdown] = useState<number | null>(null);

  const PADDLE_HEIGHT = 86;
  const PADDLE_WIDTH = 12;

  // Refs synced for stable 60fps RAF loop
  const gameStateRef = useRef(gameState);
  const playerScoreRef = useRef(0);
  const botScoreRef = useRef(0);
  const settingsRef = useRef(settings);
  const onUnlockCVRef = useRef(onUnlockCV);
  const onGamePlayedRef = useRef(onGamePlayed);
  const onReturnTo3DRef = useRef(onReturnTo3D);
  const onPlayerDiedRef = useRef(onPlayerDied);

  useEffect(() => { gameStateRef.current = gameState; }, [gameState]);
  useEffect(() => { settingsRef.current = settings; }, [settings]);
  useEffect(() => { onUnlockCVRef.current = onUnlockCV; }, [onUnlockCV]);
  useEffect(() => { onGamePlayedRef.current = onGamePlayed; }, [onGamePlayed]);
  useEffect(() => { onReturnTo3DRef.current = onReturnTo3D; }, [onReturnTo3D]);
  useEffect(() => { onPlayerDiedRef.current = onPlayerDied; }, [onPlayerDied]);

  // Game state references for 60fps loop
  const playerYRef = useRef(CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2);
  const botYRef = useRef(CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2);
  const isMovingUpRef = useRef(false);
  const isMovingDownRef = useRef(false);

  const ballRef = useRef({
    x: CANVAS_WIDTH / 2,
    y: CANVAS_HEIGHT / 2,
    vx: 5.5,
    vy: 2.5,
    size: 11,
    speed: 6,
  });

  const trailRef = useRef<{ x: number; y: number }[]>([]);
  const animationFrameId = useRef<number | null>(null);

  const resetBall = useCallback((towardsBot: boolean) => {
    ballRef.current.x = CANVAS_WIDTH / 2;
    ballRef.current.y = CANVAS_HEIGHT / 2;
    const initialSpeed = 5.5;
    const angle = (Math.random() * 0.8 - 0.4); // Mild vertical angle
    ballRef.current.vx = (towardsBot ? 1 : -1) * initialSpeed * Math.cos(angle);
    ballRef.current.vy = initialSpeed * Math.sin(angle);
    ballRef.current.speed = initialSpeed;
    trailRef.current = [];
  }, []);

  const startGame = useCallback(() => {
    blurActiveNonInputElement();
    soundEngine.playClick();
    playerScoreRef.current = 0;
    botScoreRef.current = 0;
    setPlayerScore(0);
    setBotScore(0);
    setAutoReturnCountdown(null);
    playerYRef.current = CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2;
    botYRef.current = CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2;
    isMovingUpRef.current = false;
    isMovingDownRef.current = false;
    resetBall(true);
    setGameState('playing');
    setBotComment('A.T.S. algorithm deployed. Defend your CV!');

    // Record game played for progressive unlock
    if (onGamePlayedRef.current) {
      onGamePlayedRef.current();
    }
  }, [resetBall]);

  // Clear paddle movement flags when leaving playing state
  useEffect(() => {
    if (gameState !== 'playing') {
      isMovingUpRef.current = false;
      isMovingDownRef.current = false;
    }
  }, [gameState]);

  // Handle keyboard inputs
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        (e.target as HTMLElement)?.isContentEditable
      ) {
        return;
      }

      if (
        ['ArrowUp', 'ArrowDown', 'Space', ' ', 'Enter', 'KeyW', 'KeyS'].includes(e.code) ||
        ['ArrowUp', 'ArrowDown', ' ', 'Enter'].includes(e.key)
      ) {
        e.preventDefault();
      }

      if (gameStateRef.current !== 'playing') {
        if (e.code === 'Space' || e.code === 'Enter') {
          if (
            gameStateRef.current === 'menu' ||
            gameStateRef.current === 'player_won' ||
            gameStateRef.current === 'bot_won'
          ) {
            startGame();
          }
        } else if (e.code === 'KeyP' && gameStateRef.current === 'paused') {
          setGameState('playing');
        }
        return;
      }

      if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        isMovingUpRef.current = true;
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        isMovingDownRef.current = true;
      } else if (e.code === 'KeyP') {
        setGameState(prev => (prev === 'playing' ? 'paused' : 'playing'));
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        (e.target as HTMLElement)?.isContentEditable
      ) {
        return;
      }

      if (
        ['ArrowUp', 'ArrowDown', 'Space', ' ', 'Enter', 'KeyW', 'KeyS'].includes(e.code) ||
        ['ArrowUp', 'ArrowDown', ' ', 'Enter'].includes(e.key)
      ) {
        e.preventDefault();
      }

      if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        isMovingUpRef.current = false;
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        isMovingDownRef.current = false;
      }
    };

    window.addEventListener('keydown', handleKeyDown, { passive: false });
    window.addEventListener('keyup', handleKeyUp, { passive: false });
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [startGame]);

  // Auto return to 3D Space Arena on match end/death
  useEffect(() => {
    if ((gameState !== 'bot_won' && gameState !== 'player_won') || autoReturnCountdown === null) return;
    if (autoReturnCountdown <= 0) {
      if (onReturnTo3D) onReturnTo3D();
      else if (onPlayerDied) onPlayerDied();
      return;
    }
    const timer = setTimeout(() => {
      setAutoReturnCountdown(prev => (prev !== null ? prev - 1 : null));
    }, 1000);
    return () => clearTimeout(timer);
  }, [gameState, autoReturnCountdown, onReturnTo3D, onPlayerDied]);

  // Mouse / Touch paddle tracking
  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (gameState !== 'playing') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleY = CANVAS_HEIGHT / rect.height;
    const clientY = e.clientY - rect.top;
    const canvasY = clientY * scaleY;
    playerYRef.current = Math.max(0, Math.min(CANVAS_HEIGHT - PADDLE_HEIGHT, canvasY - PADDLE_HEIGHT / 2));
  };

  // 60FPS Game Loop (stable single subscription reading refs)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let isVisibleInViewport = true;
    const containerEl = containerRef.current;
    const observer =
      containerEl && typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            entries => {
              isVisibleInViewport = entries[0]?.isIntersecting ?? true;
            },
            { threshold: 0.05 }
          )
        : null;
    if (observer && containerEl) observer.observe(containerEl);

    let lastFrameTime = performance.now();

    const loop = (now: number) => {
      const elapsedMs = now - lastFrameTime;
      lastFrameTime = now;

      if (document.hidden || !isVisibleInViewport) {
        animationFrameId.current = requestAnimationFrame(loop);
        return;
      }

      const frameScale = Math.min(Math.max(elapsedMs / 16.667, 0.25), 2.5);
      const currentSettings = settingsRef.current;
      const currentGameState = gameStateRef.current;

      // Background obsidian CRT field
      ctx.fillStyle = currentSettings.highContrast ? '#000000' : '#050507';
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      // Center Court Net Line (Dotted Vector)
      ctx.strokeStyle = 'rgba(255, 77, 0, 0.28)';
      ctx.lineWidth = 2;
      ctx.setLineDash([12, 10]);
      ctx.beginPath();
      ctx.moveTo(CANVAS_WIDTH / 2, 0);
      ctx.lineTo(CANVAS_WIDTH / 2, CANVAS_HEIGHT);
      ctx.stroke();
      ctx.setLineDash([]);

      if (currentGameState === 'playing') {
        // 1. Move Player Paddle
        const playerSpeed = 7.5 * frameScale;
        if (isMovingUpRef.current) {
          playerYRef.current = Math.max(0, playerYRef.current - playerSpeed);
        }
        if (isMovingDownRef.current) {
          playerYRef.current = Math.min(CANVAS_HEIGHT - PADDLE_HEIGHT, playerYRef.current + playerSpeed);
        }

        // 2. Automated A.T.S. Bot AI
        const ball = ballRef.current;
        const botCenter = botYRef.current + PADDLE_HEIGHT / 2;
        const botSpeed = 4.75 * frameScale; // Fair, human-beatable reaction speed

        // Bot only tracks when ball is moving toward it or near middle
        if (ball.vx > 0) {
          if (botCenter < ball.y - 12) {
            botYRef.current = Math.min(CANVAS_HEIGHT - PADDLE_HEIGHT, botYRef.current + botSpeed);
          } else if (botCenter > ball.y + 12) {
            botYRef.current = Math.max(0, botYRef.current - botSpeed);
          }
        }

        // 3. Move Ball
        ball.x += ball.vx * frameScale;
        ball.y += ball.vy * frameScale;

        // Store trail
        trailRef.current.push({ x: ball.x, y: ball.y });
        if (trailRef.current.length > 8) trailRef.current.shift();

        // 4. Wall Collisions (Top & Bottom)
        if (ball.y <= ball.size / 2) {
          ball.y = ball.size / 2;
          ball.vy = Math.abs(ball.vy);
          soundEngine.playPongBeep(false);
        } else if (ball.y >= CANVAS_HEIGHT - ball.size / 2) {
          ball.y = CANVAS_HEIGHT - ball.size / 2;
          ball.vy = -Math.abs(ball.vy);
          soundEngine.playPongBeep(false);
        }

        // 5. Paddle Collisions
        const playerX = 24;
        const botX = CANVAS_WIDTH - 24 - PADDLE_WIDTH;

        // Human Player Paddle Collision (Left)
        if (
          ball.vx < 0 &&
          ball.x - ball.size / 2 <= playerX + PADDLE_WIDTH &&
          ball.x + ball.size / 2 >= playerX &&
          ball.y >= playerYRef.current - 6 &&
          ball.y <= playerYRef.current + PADDLE_HEIGHT + 6
        ) {
          // Calculate deflection based on where it hits the paddle
          const hitOffset = (ball.y - (playerYRef.current + PADDLE_HEIGHT / 2)) / (PADDLE_HEIGHT / 2);
          const maxBounceAngle = Math.PI / 3; // 60 degrees
          const bounceAngle = hitOffset * maxBounceAngle;

          ball.speed = Math.min(13, ball.speed + 0.35); // Acceleration
          ball.vx = Math.abs(Math.cos(bounceAngle) * ball.speed);
          ball.vy = Math.sin(bounceAngle) * ball.speed;
          ball.x = playerX + PADDLE_WIDTH + ball.size / 2;

          soundEngine.playPongBeep(true);
        }

        // A.T.S. Bot Paddle Collision (Right)
        if (
          ball.vx > 0 &&
          ball.x + ball.size / 2 >= botX &&
          ball.x - ball.size / 2 <= botX + PADDLE_WIDTH &&
          ball.y >= botYRef.current - 6 &&
          ball.y <= botYRef.current + PADDLE_HEIGHT + 6
        ) {
          const hitOffset = (ball.y - (botYRef.current + PADDLE_HEIGHT / 2)) / (PADDLE_HEIGHT / 2);
          const maxBounceAngle = Math.PI / 3;
          const bounceAngle = hitOffset * maxBounceAngle;

          ball.speed = Math.min(13, ball.speed + 0.35);
          ball.vx = -Math.abs(Math.cos(bounceAngle) * ball.speed);
          ball.vy = Math.sin(bounceAngle) * ball.speed;
          ball.x = botX - ball.size / 2;

          soundEngine.playPongBeep(false);
        }

        // 6. Scoring Check
        // Player Scores!
        if (ball.x > CANVAS_WIDTH) {
          playerScoreRef.current += 1;
          setPlayerScore(playerScoreRef.current);
          soundEngine.playPowerup();
          setBotComment('A.T.S. filter pierced! Craftsmanship 1, Buzzword Bot 0.');

          if (playerScoreRef.current >= WINNING_SCORE) {
            setGameState('player_won');
            soundEngine.playSawVictory();
            onUnlockCVRef.current();
            onGamePlayedRef.current?.();
            if (onReturnTo3DRef.current || onPlayerDiedRef.current) {
              setAutoReturnCountdown(5);
            }
          } else {
            resetBall(false);
          }
        }
        // Bot Scores!
        else if (ball.x < 0) {
          botScoreRef.current += 1;
          setBotScore(botScoreRef.current);
          soundEngine.playExplosion();
          setBotComment('Auto-rejection triggered. Re-align your defenses!');

          if (botScoreRef.current >= WINNING_SCORE) {
            setGameState('bot_won');
            onGamePlayedRef.current?.();
            if (onReturnTo3DRef.current || onPlayerDiedRef.current) {
              setAutoReturnCountdown(4);
            }
          } else {
            resetBall(true);
          }
        }
      }

      // --- RENDERING PHASE ---

      // 1. Draw Ball Motion Trail
      trailRef.current.forEach((pos, idx) => {
        const alpha = (idx + 1) / trailRef.current.length * 0.4;
        ctx.fillStyle = `rgba(255, 140, 66, ${alpha})`;
        ctx.fillRect(pos.x - 4, pos.y - 4, 8, 8);
      });

      // 2. Draw Ball
      const ball = ballRef.current;
      ctx.shadowBlur = 12;
      ctx.shadowColor = '#ff8c42';
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(ball.x - ball.size / 2, ball.y - ball.size / 2, ball.size, ball.size);
      ctx.shadowBlur = 0;

      // 3. Draw Player Paddle (Human)
      ctx.shadowBlur = 10;
      ctx.shadowColor = '#ffffff';
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(24, playerYRef.current, PADDLE_WIDTH, PADDLE_HEIGHT);

      // 4. Draw A.T.S. Bot Paddle (Vermilion)
      ctx.shadowColor = '#ff4d00';
      ctx.fillStyle = '#ff4d00';
      ctx.fillRect(CANVAS_WIDTH - 24 - PADDLE_WIDTH, botYRef.current, PADDLE_WIDTH, PADDLE_HEIGHT);
      ctx.shadowBlur = 0;

      // 5. Score Display in Arena
      ctx.font = 'bold 36px monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.fillText(String(playerScoreRef.current), CANVAS_WIDTH / 2 - 60, 56);
      ctx.fillStyle = 'rgba(255, 77, 0, 0.9)';
      ctx.fillText(String(botScoreRef.current), CANVAS_WIDTH / 2 + 60, 56);

      animationFrameId.current = requestAnimationFrame(loop);
    };

    animationFrameId.current = requestAnimationFrame(loop);
    return () => {
      if (observer) observer.disconnect();
      if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
    };
  }, [resetBall]);

  return (
    <div
      ref={containerRef}
      className="relative w-full max-w-4xl mx-auto rounded-3xl overflow-hidden border border-white/10 bg-[#050507] shadow-2xl flex flex-col items-center select-none"
    >
      {/* HUD Header */}
      <div className="w-full bg-[#0c0c10] border-b border-white/10 px-4 py-3 flex items-center justify-between gap-4 text-xs font-mono">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-white font-bold">
            <Bot className="w-4 h-4 text-[#ff4d00]" />
            <span>PONG // HUMAN CRAFT VS A.T.S. BOT</span>
          </div>
          <span className="hidden sm:inline-block text-[#ff4d00] text-[10px]">
            · First to {WINNING_SCORE} PTS Unlocks CV
          </span>
        </div>

        <div className="flex items-center gap-2">
          {(gameState === 'playing' || gameState === 'paused') && (
            <button
              type="button"
              onClick={e => {
                e.currentTarget.blur();
                setGameState(prev => (prev === 'playing' ? 'paused' : 'playing'));
              }}
              className="px-3 py-1 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-zinc-200 flex items-center gap-1 cursor-pointer"
            >
              <Pause className="w-3 h-3" />
              <span>{gameState === 'playing' ? 'Pause' : 'Resume'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={e => {
              e.currentTarget.blur();
              const muted = soundEngine.toggleMute();
              onUpdateSettings({ soundEnabled: !muted });
            }}
            className="p-1.5 rounded-full bg-white/[0.06] text-zinc-300 hover:text-white cursor-pointer"
            title="Toggle Audio"
          >
            {settings.soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-[#ff4d00]" /> : <VolumeX className="w-3.5 h-3.5 text-zinc-500" />}
          </button>
        </div>
      </div>

      {/* Main Pong Arena */}
      <div className="relative w-full aspect-[8/5] max-w-[800px] flex items-center justify-center bg-black">
        <canvas
          ref={canvasRef}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          onPointerDown={() => blurActiveNonInputElement()}
          onPointerMove={handlePointerMove}
          className="w-full h-full object-contain cursor-ns-resize touch-none"
        />

        {/* Live Bot Subtitle Status */}
        <div className="absolute top-3 inset-x-0 flex justify-center pointer-events-none">
          <div className="px-3.5 py-1 rounded-full bg-[#0c0c10]/90 border border-white/10 text-[11px] font-mono text-zinc-300">
            <span>{botComment}</span>
          </div>
        </div>

        {/* Menu Screen */}
        {gameState === 'menu' && (
          <div className="absolute inset-0 bg-[#050507]/92 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-[#0c0c10] border border-[#ff4d00]/45 flex items-center justify-center text-[#ff4d00]">
              <FileText className="w-8 h-8" />
            </div>

            <div>
              <div className="text-[10px] font-mono text-[#ff4d00] uppercase tracking-[0.2em] font-bold mb-1">
                Arena 4 // Executive CV Challenge
              </div>
              <h3 className="font-architectural-display text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                Pong vs Automated ATS Bot
              </h3>
              <p className="text-xs text-zinc-400 max-w-md mx-auto mt-2 leading-relaxed">
                Recruiters and algorithms have screened you out for years. Take control of the human design paddle. Score <strong className="text-white">{WINNING_SCORE} points</strong> against the automated rejection bot to immediately unlock Jonny Coke&apos;s Executive CV.
              </p>
            </div>

            <div className="flex items-center justify-center gap-4 text-xs font-mono text-zinc-400 bg-[#0c0c10] px-4 py-2 rounded-full border border-white/10">
              <span className="flex items-center gap-1.5 text-white">
                <User className="w-3.5 h-3.5 text-[#ff4d00]" /> Human Craft: W/S or ↑/↓ or Drag
              </span>
              <span>vs</span>
              <span className="flex items-center gap-1.5 text-[#ff8c42]">
                <Bot className="w-3.5 h-3.5" /> Automated A.T.S.
              </span>
            </div>

            <button
              id="pong-start-match-btn"
              type="button"
              onClick={startGame}
              className="px-7 py-3 rounded-full bg-white hover:bg-[#ff4d00] text-[#0a0a0b] hover:text-white font-semibold text-sm flex items-center gap-2 transition cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Start Pong Match &amp; Earn CV</span>
            </button>
          </div>
        )}

        {/* Paused Screen */}
        {gameState === 'paused' && (
          <div className="absolute inset-0 bg-black/85 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center space-y-3">
            <h4 className="font-architectural-display text-xl font-bold text-white">Match Paused</h4>
            <button
              type="button"
              onClick={e => {
                e.currentTarget.blur();
                setGameState('playing');
              }}
              className="px-6 py-2.5 rounded-full bg-white hover:bg-[#ff4d00] text-[#0a0a0b] hover:text-white font-semibold text-xs transition cursor-pointer"
            >
              Resume Match
            </button>
          </div>
        )}

        {/* Player Won Screen (CV UNLOCKED!) */}
        {gameState === 'player_won' && (
          <div className="absolute inset-0 bg-[#050507]/94 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center space-y-4 animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 rounded-2xl bg-[#ff4d00]/15 border border-[#ff4d00]/45 flex items-center justify-center text-[#ff4d00]">
              <ShieldCheck className="w-9 h-9" />
            </div>

            <div>
              <div className="text-xs font-mono text-[#ff4d00] font-bold uppercase tracking-[0.18em] mb-1">
                A.T.S. Bot Overridden // Victory Confirmed
              </div>
              <h3 className="font-architectural-display text-2xl sm:text-3xl font-extrabold text-white">
                Executive CV Successfully Unlocked
              </h3>
              <p className="text-xs text-zinc-400 max-w-md mx-auto mt-2 leading-relaxed">
                You defeated the automated screening bot ({playerScore} - {botScore}). Jonny Coke&apos;s verified credentials, design leadership background, and career history are now permanently unlocked.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              {(onReturnTo3D || onPlayerDied) && (
                <button
                  type="button"
                  onClick={() => {
                    if (onReturnTo3D) onReturnTo3D();
                    else if (onPlayerDied) onPlayerDied();
                  }}
                  className="px-5 py-2.5 rounded-full bg-[#0c0c10] hover:bg-white/10 text-white border border-white/15 text-xs font-semibold transition flex items-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Return to 3D Stage</span>
                </button>
              )}

              <button
                id="pong-view-cv-now-btn"
                type="button"
                onClick={onNavigateToCV}
                className="px-6 py-2.5 rounded-full bg-white hover:bg-[#ff4d00] text-[#0a0a0b] hover:text-white font-semibold text-xs flex items-center gap-2 transition cursor-pointer"
              >
                <FileText className="w-4 h-4" />
                <span>View Executive CV Now</span>
              </button>

              <button
                type="button"
                onClick={startGame}
                className="px-5 py-2.5 rounded-full bg-[#0c0c10] hover:bg-white/10 text-zinc-300 border border-white/10 text-xs font-semibold flex items-center gap-2 transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Rematch</span>
              </button>
            </div>
          </div>
        )}

        {/* Bot Won Screen */}
        {gameState === 'bot_won' && (
          <div className="absolute inset-0 bg-[#050507]/94 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center space-y-4">
            <div className="text-xs font-mono text-[#ff4d00] font-bold uppercase tracking-widest">
              A.T.S. Algorithm Prevailed ({botScore} - {playerScore})
            </div>
            <h3 className="font-architectural-display text-2xl font-bold text-white">The Robot Defended the Gates</h3>
            <p className="text-xs text-zinc-400 max-w-md mx-auto">
              Match logged! You have unlocked another tier of the portfolio. Defeat the bot to earn the full CV!
            </p>

            {(onReturnTo3D || onPlayerDied) && autoReturnCountdown !== null && (
              <div className="w-full max-w-sm mx-auto p-3.5 rounded-2xl bg-[#0c0c10] border border-[#ff4d00]/40 text-xs font-mono text-white flex flex-col items-center gap-1">
                <span className="font-bold uppercase tracking-wider text-[#ff4d00]">Portfolio Tier Unlocked</span>
                <span className="text-zinc-300">
                  {autoReturnCountdown > 0
                    ? `Transporting back to 3D Space Arena in ${autoReturnCountdown}s...`
                    : 'Transporting back to 3D Space Arena...'}
                </span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              {(onReturnTo3D || onPlayerDied) && (
                <button
                  type="button"
                  onClick={() => {
                    if (onReturnTo3D) onReturnTo3D();
                    else if (onPlayerDied) onPlayerDied();
                  }}
                  className="px-6 py-2.5 rounded-full bg-white hover:bg-[#ff4d00] text-[#0a0a0b] hover:text-white text-xs font-semibold transition flex items-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Return to 3D Stage Now</span>
                </button>
              )}

              <button
                type="button"
                onClick={startGame}
                className="px-6 py-2.5 rounded-full bg-[#ff4d00] hover:bg-[#ff621f] text-white font-semibold text-xs flex items-center gap-2 transition cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Rematch A.T.S. Bot</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Touch Paddle Controls */}
      <div className="w-full bg-[#0c0c10] border-t border-white/10 p-3 flex sm:hidden items-center justify-around select-none">
        <button
          type="button"
          onPointerDown={() => {
            blurActiveNonInputElement();
            isMovingUpRef.current = true;
          }}
          onPointerUp={() => { isMovingUpRef.current = false; }}
          onPointerLeave={() => { isMovingUpRef.current = false; }}
          onPointerCancel={() => { isMovingUpRef.current = false; }}
          className="w-24 h-12 rounded-xl bg-white/[0.06] text-white flex items-center justify-center active:bg-[#ff4d00] font-mono font-bold text-xs gap-1 touch-none"
        >
          <ArrowUp className="w-4 h-4" />
          <span>UP</span>
        </button>
        <button
          type="button"
          onPointerDown={() => {
            blurActiveNonInputElement();
            isMovingDownRef.current = true;
          }}
          onPointerUp={() => { isMovingDownRef.current = false; }}
          onPointerLeave={() => { isMovingDownRef.current = false; }}
          onPointerCancel={() => { isMovingDownRef.current = false; }}
          className="w-24 h-12 rounded-xl bg-white/[0.06] text-white flex items-center justify-center active:bg-[#ff4d00] font-mono font-bold text-xs gap-1 touch-none"
        >
          <ArrowDown className="w-4 h-4" />
          <span>DOWN</span>
        </button>
      </div>
    </div>
  );
};
