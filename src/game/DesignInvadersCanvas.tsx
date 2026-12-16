import React, { useEffect, useRef, useState, useCallback } from 'react';
import { BAD_PRACTICE_TERMS, InvaderEnemy, Projectile, ShatterParticle, FloatingNotification, AccessibilitySettings } from './types';
import { PORTFOLIO_PROJECTS, PortfolioProject } from '../data/portfolioData';
import { soundEngine } from './audio';
import { saveScore } from './leaderboard';
import { blurActiveNonInputElement } from '../utils/webglUtils';
import { Sparkles, Trophy, Volume2, VolumeX, Eye, FastForward, RotateCcw, Play, Pause, ChevronLeft, ChevronRight, Crosshair } from 'lucide-react';

interface Props {
  onOpenPortfolio: (projectId?: string) => void;
  onOpenLeaderboard: () => void;
  settings: AccessibilitySettings;
  onUpdateSettings: (newSettings: Partial<AccessibilitySettings>) => void;
  unlockedProjects: string[];
  onUnlockProject: (projectId: string) => void;
  onScoreUpdate?: (score: number) => void;
  onGamePlayed?: () => void;
  onPlayerDied?: () => void;
  onReturnTo3D?: () => void;
}

const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 600;

export const DesignInvadersCanvas: React.FC<Props> = ({
  onOpenPortfolio,
  onOpenLeaderboard,
  settings,
  onUpdateSettings,
  unlockedProjects,
  onUnlockProject,
  onScoreUpdate,
  onGamePlayed,
  onPlayerDied,
  onReturnTo3D,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Game state
  const [gameState, setGameState] = useState<'menu' | 'playing' | 'paused' | 'gameover'>('menu');
  const [score, setScore] = useState(0);
  const [wave, setWave] = useState(1);
  const [lives, setLives] = useState(3);
  const [streak, setStreak] = useState(0);
  const [recentUnlock, setRecentUnlock] = useState<PortfolioProject | null>(null);

  const [playerInitials, setPlayerInitials] = useState('');
  const [scoreSubmitted, setScoreSubmitted] = useState(false);
  const [autoReturnCountdown, setAutoReturnCountdown] = useState<number | null>(null);

  const playerRef = useRef({
    x: CANVAS_WIDTH / 2,
    y: CANVAS_HEIGHT - 48,
    width: 40,
    height: 40,
    speed: 7.5,
    isMovingLeft: false,
    isMovingRight: false,
    lastFireTime: 0,
  });

  const enemiesRef = useRef<InvaderEnemy[]>([]);
  const projectilesRef = useRef<Projectile[]>([]);
  const particlesRef = useRef<ShatterParticle[]>([]);
  const notificationsRef = useRef<FloatingNotification[]>([]);
  const animationFrameId = useRef<number | null>(null);
  const waveDirectionRef = useRef<number>(1);

  const currentScoreRef = useRef(0);
  const currentWaveRef = useRef(1);
  const currentLivesRef = useRef(3);
  const currentStreakRef = useRef(0);
  const gameStateRef = useRef(gameState);
  const settingsRef = useRef(settings);
  const unlockedProjectsRef = useRef(unlockedProjects);
  const onUnlockProjectRef = useRef(onUnlockProject);
  const onScoreUpdateRef = useRef(onScoreUpdate);
  const onGamePlayedRef = useRef(onGamePlayed);

  useEffect(() => { gameStateRef.current = gameState; }, [gameState]);
  useEffect(() => { settingsRef.current = settings; }, [settings]);
  useEffect(() => { unlockedProjectsRef.current = unlockedProjects; }, [unlockedProjects]);
  useEffect(() => { onUnlockProjectRef.current = onUnlockProject; }, [onUnlockProject]);
  useEffect(() => { onScoreUpdateRef.current = onScoreUpdate; }, [onScoreUpdate]);
  useEffect(() => { onGamePlayedRef.current = onGamePlayed; }, [onGamePlayed]);
  useEffect(() => { currentScoreRef.current = score; }, [score]);
  useEffect(() => { currentWaveRef.current = wave; }, [wave]);
  useEffect(() => { currentLivesRef.current = lives; }, [lives]);
  useEffect(() => { currentStreakRef.current = streak; }, [streak]);

  const checkMilestones = useCallback((newScore: number) => {
    PORTFOLIO_PROJECTS.forEach(proj => {
      if (newScore >= proj.unlockScore && !unlockedProjectsRef.current.includes(proj.id)) {
        onUnlockProjectRef.current(proj.id);
        setRecentUnlock(proj);
        soundEngine.playUnlock();
        notificationsRef.current.push({
          id: 'unlock_' + Date.now(),
          text: `UNLOCKED: ${proj.title}!`,
          x: CANVAS_WIDTH / 2,
          y: 120,
          alpha: 1,
          color: proj.accentColor || '#ff4d00',
          scale: 1.2,
        });
      }
    });
  }, []);

  const spawnWave = useCallback((waveNum: number) => {
    soundEngine.playWaveStart();
    const rows = Math.min(3 + Math.floor(waveNum / 2), 5);
    const cols = 4;
    const colSpacing = 175;
    const rowSpacing = 48;
    const startX = (CANVAS_WIDTH - (cols - 1) * colSpacing) / 2;
    const startY = 80;
    const newEnemies: InvaderEnemy[] = [];

    let termIndex = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const term = BAD_PRACTICE_TERMS[(termIndex + (waveNum - 1) * 2) % BAD_PRACTICE_TERMS.length];
        termIndex++;
        newEnemies.push({
          id: `enemy_${r}_${c}_${Date.now()}`,
          x: startX + c * colSpacing,
          y: startY + r * rowSpacing,
          width: 140,
          height: 32,
          term,
          hp: term.hp + Math.floor((waveNum - 1) / 3),
          maxHp: term.hp + Math.floor((waveNum - 1) / 3),
          vx: (1.2 + waveNum * 0.25) * waveDirectionRef.current,
          vy: 0.15 + waveNum * 0.05,
          initialX: startX + c * colSpacing,
        });
      }
    }
    enemiesRef.current = newEnemies;
    waveDirectionRef.current = 1;

    notificationsRef.current.push({
      id: 'wave_' + waveNum,
      text: `WAVE ${waveNum}: RESOLVE HOSTILE PATTERNS`,
      x: CANVAS_WIDTH / 2,
      y: CANVAS_HEIGHT / 2 - 40,
      alpha: 1,
      color: '#dfb15b',
      scale: 1.1,
    });
  }, []);

  const fireProjectile = useCallback(() => {
    const now = Date.now();
    if (now - playerRef.current.lastFireTime < 180) return;
    playerRef.current.lastFireTime = now;
    soundEngine.playShoot();

    const colors = ['#dfb15b', '#c41230', '#672288', '#38bdf8'];
    const chosenColor = colors[Math.floor(Math.random() * colors.length)];

    projectilesRef.current.push({
      id: 'proj_' + now + '_' + Math.random(),
      x: playerRef.current.x,
      y: playerRef.current.y - 14,
      radius: 5,
      vy: -12,
      color: chosenColor,
      tokenType: 'diamond',
    });
  }, []);

  const shatterEnemy = useCallback((enemy: InvaderEnemy) => {
    soundEngine.playHit(currentStreakRef.current > 2);
    const count = settingsRef.current.reducedMotion ? 6 : 20;
    const shapes: ('square' | 'pill' | 'check' | 'dot')[] = ['square', 'pill', 'check', 'dot'];
    const palette = [enemy.term.color, '#ff4d00', '#ff8c42', '#ffffff', '#672288'];

    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5);
      const speed = (settingsRef.current.reducedMotion ? 1.5 : 3.5) + Math.random() * 3.5;
      particlesRef.current.push({
        x: enemy.x + (Math.random() - 0.5) * enemy.width * 0.8,
        y: enemy.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        size: Math.random() * 5 + 3,
        color: palette[Math.floor(Math.random() * palette.length)],
        alpha: 1,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.2,
        shape: shapes[Math.floor(Math.random() * shapes.length)],
      });
    }

    const streakBonus = Math.min(currentStreakRef.current, 5) * 20;
    const gained = enemy.term.points + streakBonus;
    const updatedScore = currentScoreRef.current + gained;
    currentScoreRef.current = updatedScore;
    currentStreakRef.current += 1;
    setScore(updatedScore);
    setStreak(currentStreakRef.current);
    checkMilestones(updatedScore);
    onScoreUpdateRef.current?.(updatedScore);

    notificationsRef.current.push({
      id: 'pop_' + Date.now() + Math.random(),
      text: `+${gained} • ${enemy.term.solutionHint}`,
      x: enemy.x,
      y: enemy.y - 12,
      alpha: 1,
      color: '#ff8c42',
      scale: 0.9,
    });
  }, [checkMilestones]);

  const handleStartGame = useCallback(() => {
    blurActiveNonInputElement();
    currentScoreRef.current = 0;
    currentWaveRef.current = 1;
    currentLivesRef.current = 3;
    currentStreakRef.current = 0;
    setScore(0);
    setWave(1);
    setLives(3);
    setStreak(0);
    setScoreSubmitted(false);
    setPlayerInitials('');
    setRecentUnlock(null);
    setAutoReturnCountdown(null);
    playerRef.current.x = CANVAS_WIDTH / 2;
    playerRef.current.isMovingLeft = false;
    playerRef.current.isMovingRight = false;
    projectilesRef.current = [];
    particlesRef.current = [];
    notificationsRef.current = [];
    spawnWave(1);
    setGameState('playing');
    if (onGamePlayedRef.current) onGamePlayedRef.current();
  }, [spawnWave]);

  const handleScoreSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!playerInitials.trim() || scoreSubmitted) return;
    saveScore(playerInitials.trim(), score, wave, unlockedProjects.length);
    setScoreSubmitted(true);
    soundEngine.playClick();
  };

  // Clear movement flags whenever leaving playing state
  useEffect(() => {
    if (gameState !== 'playing') {
      playerRef.current.isMovingLeft = false;
      playerRef.current.isMovingRight = false;
    }
  }, [gameState]);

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
        ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', ' ', 'Enter', 'KeyW', 'KeyS', 'KeyA', 'KeyD'].includes(e.code) ||
        ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' ', 'Enter'].includes(e.key)
      ) {
        e.preventDefault();
      }

      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        playerRef.current.isMovingLeft = true;
      }
      if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        playerRef.current.isMovingRight = true;
      }
      if (e.code === 'Space' || e.code === 'Enter') {
        if (gameStateRef.current === 'playing') {
          fireProjectile();
        } else if (gameStateRef.current === 'menu' || gameStateRef.current === 'gameover') {
          handleStartGame();
        }
      }
      if (e.code === 'KeyP') {
        if (gameStateRef.current === 'playing') setGameState('paused');
        else if (gameStateRef.current === 'paused') setGameState('playing');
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
        ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', ' ', 'Enter', 'KeyW', 'KeyS', 'KeyA', 'KeyD'].includes(e.code) ||
        ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' ', 'Enter'].includes(e.key)
      ) {
        e.preventDefault();
      }

      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        playerRef.current.isMovingLeft = false;
      }
      if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        playerRef.current.isMovingRight = false;
      }
    };

    window.addEventListener('keydown', handleKeyDown, { passive: false });
    window.addEventListener('keyup', handleKeyUp, { passive: false });
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [fireProjectile, handleStartGame]);

  // Auto return to 3D Space Arena on death
  useEffect(() => {
    if (gameState !== 'gameover' || autoReturnCountdown === null) return;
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

    let lastAutoFire = 0;
    let lastFrameTime = performance.now();

    const render = (now: number) => {
      const elapsedMs = now - lastFrameTime;
      lastFrameTime = now;

      if (document.hidden || !isVisibleInViewport) {
        animationFrameId.current = requestAnimationFrame(render);
        return;
      }

      const frameScale = Math.min(Math.max(elapsedMs / 16.667, 0.25), 2.5);
      const currentGameState = gameStateRef.current;
      const currentSettings = settingsRef.current;

      if (currentGameState === 'playing') {
        if (currentSettings.autoFire && Date.now() - lastAutoFire > 220) {
          lastAutoFire = Date.now();
          fireProjectile();
        }

        if (playerRef.current.isMovingLeft) {
          playerRef.current.x = Math.max(30, playerRef.current.x - playerRef.current.speed * frameScale);
        }
        if (playerRef.current.isMovingRight) {
          playerRef.current.x = Math.min(CANVAS_WIDTH - 30, playerRef.current.x + playerRef.current.speed * frameScale);
        }

        projectilesRef.current.forEach(p => { p.y += p.vy * frameScale; });
        projectilesRef.current = projectilesRef.current.filter(p => p.y > -20);

        let hitEdge = false;
        const enemies = enemiesRef.current;
        for (let i = 0; i < enemies.length; i++) {
          const enemy = enemies[i];
          enemy.x += enemy.vx * frameScale;
          if (enemy.x - enemy.width / 2 < 20 || enemy.x + enemy.width / 2 > CANVAS_WIDTH - 20) {
            hitEdge = true;
          }

          if (enemy.y + enemy.height / 2 >= CANVAS_HEIGHT - 65) {
            soundEngine.playGameOver();
            const remaining = Math.max(0, currentLivesRef.current - 1);
            currentLivesRef.current = remaining;
            setLives(remaining);
            if (remaining <= 0) {
              setGameState('gameover');
              if (onReturnTo3D || onPlayerDied) {
                setAutoReturnCountdown(4);
              }
            } else {
              enemiesRef.current.forEach(e => (e.y -= 70));
            }
            break;
          }
        }

        if (hitEdge) {
          waveDirectionRef.current *= -1;
          for (let i = 0; i < enemies.length; i++) {
            enemies[i].vx = Math.abs(enemies[i].vx) * waveDirectionRef.current;
            enemies[i].y += 16;
          }
        }

        // Collision check
        const aliveEnemies: InvaderEnemy[] = [];
        const activeProjectiles = [...projectilesRef.current];

        for (let eIdx = 0; eIdx < enemies.length; eIdx++) {
          const enemy = enemies[eIdx];
          let destroyed = false;
          for (let pIdx = activeProjectiles.length - 1; pIdx >= 0; pIdx--) {
            const p = activeProjectiles[pIdx];
            const halfW = enemy.width / 2;
            const halfH = enemy.height / 2;

            if (
              p.x >= enemy.x - halfW &&
              p.x <= enemy.x + halfW &&
              p.y >= enemy.y - halfH &&
              p.y <= enemy.y + halfH
            ) {
              activeProjectiles.splice(pIdx, 1);
              enemy.hp -= 1;
              if (enemy.hp <= 0) {
                destroyed = true;
                shatterEnemy(enemy);
                break;
              } else {
                notificationsRef.current.push({
                  id: 'hit_' + Date.now(),
                  text: 'HIT',
                  x: enemy.x,
                  y: enemy.y,
                  alpha: 0.8,
                  color: '#ffffff',
                  scale: 0.7,
                });
                soundEngine.playHit(false);
              }
            }
          }
          if (!destroyed) {
            aliveEnemies.push(enemy);
          }
        }

        enemiesRef.current = aliveEnemies;
        projectilesRef.current = activeProjectiles;

        if (aliveEnemies.length === 0) {
          const nextWave = currentWaveRef.current + 1;
          setWave(nextWave);
          spawnWave(nextWave);
        }

        particlesRef.current.forEach(pt => {
          pt.x += pt.vx * frameScale;
          pt.y += pt.vy * frameScale;
          pt.vy += 0.08 * frameScale;
          pt.alpha -= 0.02 * frameScale;
          pt.rotation += pt.vRot * frameScale;
        });
        particlesRef.current = particlesRef.current.filter(pt => pt.alpha > 0);

        notificationsRef.current.forEach(n => {
          n.y -= 0.8 * frameScale;
          n.alpha -= 0.015 * frameScale;
        });
        notificationsRef.current = notificationsRef.current.filter(n => n.alpha > 0);
      }

      // Drawing
      ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      const isHighContrast = currentSettings.highContrast;
      ctx.fillStyle = isHighContrast ? '#000000' : '#050507';
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      // Subtle proportional grid lines
      ctx.strokeStyle = isHighContrast ? 'rgba(255,255,255,0.1)' : 'rgba(223, 177, 91, 0.05)';
      ctx.lineWidth = 1;
      const gridSize = 40;
      for (let x = 0; x < CANVAS_WIDTH; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, CANVAS_HEIGHT);
        ctx.stroke();
      }
      for (let y = 0; y < CANVAS_HEIGHT; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(CANVAS_WIDTH, y);
        ctx.stroke();
      }

      // Defense boundary baseline
      ctx.strokeStyle = isHighContrast ? '#f43f5e' : 'rgba(196, 18, 48, 0.4)';
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(10, CANVAS_HEIGHT - 65);
      ctx.lineTo(CANVAS_WIDTH - 10, CANVAS_HEIGHT - 65);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillStyle = isHighContrast ? '#ffffff' : 'rgba(196, 18, 48, 0.7)';
      ctx.textAlign = 'right';
      ctx.fillText('ACCESSIBILITY BOUNDARY', CANVAS_WIDTH - 20, CANVAS_HEIGHT - 70);

      // Draw Enemies
      enemiesRef.current.forEach(enemy => {
        const halfW = enemy.width / 2;
        const halfH = enemy.height / 2;
        const x = enemy.x - halfW;
        const y = enemy.y - halfH;

        ctx.fillStyle = isHighContrast ? '#000000' : 'rgba(12, 20, 39, 0.95)';
        ctx.strokeStyle = enemy.term.color;
        ctx.lineWidth = isHighContrast ? 2.5 : 1.5;

        ctx.beginPath();
        const r = 8;
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + enemy.width, y, x + enemy.width, y + enemy.height, r);
        ctx.arcTo(x + enemy.width, y + enemy.height, x, y + enemy.height, r);
        ctx.arcTo(x, y + enemy.height, x, y, r);
        ctx.arcTo(x, y, x + enemy.width, y, r);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = enemy.term.color;
        ctx.beginPath();
        ctx.arc(x + 14, y + halfH, 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = 'bold 12px "Plus Jakarta Sans", sans-serif';
        ctx.fillStyle = isHighContrast ? '#ffffff' : '#f8fafc';
        ctx.textAlign = 'center';
        ctx.fillText(enemy.term.text, enemy.x + 6, y + halfH + 4);

        if (enemy.maxHp > 1) {
          const barW = enemy.width - 24;
          const barH = 3;
          const barX = x + 12;
          const barY = y + enemy.height - 5;
          ctx.fillStyle = 'rgba(255,255,255,0.2)';
          ctx.fillRect(barX, barY, barW, barH);
          ctx.fillStyle = enemy.term.color;
          ctx.fillRect(barX, barY, barW * (enemy.hp / enemy.maxHp), barH);
        }
      });

      // Draw Projectiles
      projectilesRef.current.forEach(p => {
        ctx.fillStyle = p.color;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(Math.PI / 4);
        ctx.fillRect(-4, -4, 8, 8);
        ctx.strokeRect(-4, -4, 8, 8);
        ctx.restore();

        ctx.strokeStyle = p.color;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y + 4);
        ctx.lineTo(p.x, p.y + 12);
        ctx.stroke();
      });

      // Draw Particles
      particlesRef.current.forEach(pt => {
        ctx.save();
        ctx.translate(pt.x, pt.y);
        ctx.rotate(pt.rotation);
        ctx.globalAlpha = Math.max(0, pt.alpha);
        ctx.fillStyle = pt.color;
        ctx.fillRect(-pt.size / 2, -pt.size / 2, pt.size, pt.size);
        ctx.restore();
      });

      // Draw Player Cursor Ship
      const pX = playerRef.current.x;
      const pY = playerRef.current.y;

      ctx.strokeStyle = 'rgba(223, 177, 91, 0.25)';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(pX, pY - 18);
      ctx.lineTo(pX, 40);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.save();
      ctx.translate(pX, pY);

      ctx.fillStyle = isHighContrast ? '#ffffff' : '#c41230';
      ctx.strokeStyle = '#dfb15b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.lineTo(16, 12);
      ctx.lineTo(0, 6);
      ctx.lineTo(-16, 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-2, -2, 4, 4);

      ctx.restore();

      // Notifications
      notificationsRef.current.forEach(n => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, n.alpha);
        ctx.font = `bold ${Math.round(13 * n.scale)}px "Plus Jakarta Sans", sans-serif`;
        ctx.fillStyle = n.color;
        ctx.textAlign = 'center';
        ctx.shadowColor = '#000000';
        ctx.shadowBlur = 4;
        ctx.fillText(n.text, n.x, n.y);
        ctx.restore();
      });

      // HUD
      ctx.fillStyle = isHighContrast ? '#ffffff' : '#a1a1aa';
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`MASTERY SCORE: ${currentScoreRef.current.toLocaleString()}`, 24, 30);
      ctx.fillText(`WAVE: ${currentWaveRef.current}`, 215, 30);

      ctx.textAlign = 'right';
      ctx.fillText('DESIGN FOCUS:', CANVAS_WIDTH - 90, 30);
      for (let i = 0; i < 3; i++) {
        const heartX = CANVAS_WIDTH - 70 + i * 20;
        ctx.fillStyle = i < currentLivesRef.current ? '#ff4d00' : 'rgba(255,255,255,0.15)';
        ctx.beginPath();
        ctx.arc(heartX, 26, 6, 0, Math.PI * 2);
        ctx.fill();
      }

      animationFrameId.current = requestAnimationFrame(render);
    };

    animationFrameId.current = requestAnimationFrame(render);
    return () => {
      if (observer) observer.disconnect();
      if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
    };
  }, [spawnWave, fireProjectile, shatterEnemy, onReturnTo3D, onPlayerDied]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    blurActiveNonInputElement();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.clientX - rect.left;
    const relativeX = (clientX / rect.width) * CANVAS_WIDTH;

    if (gameState === 'playing') {
      if (relativeX < CANVAS_WIDTH * 0.35) {
        playerRef.current.isMovingLeft = true;
        playerRef.current.isMovingRight = false;
      } else if (relativeX > CANVAS_WIDTH * 0.65) {
        playerRef.current.isMovingRight = true;
        playerRef.current.isMovingLeft = false;
      } else {
        playerRef.current.x = relativeX;
        fireProjectile();
      }
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.buttons > 0 && gameState === 'playing') {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const clientX = e.clientX - rect.left;
      const relativeX = (clientX / rect.width) * CANVAS_WIDTH;
      playerRef.current.x = Math.max(30, Math.min(CANVAS_WIDTH - 30, relativeX));
    }
  };

  const handlePointerUp = () => {
    playerRef.current.isMovingLeft = false;
    playerRef.current.isMovingRight = false;
  };

  return (
    <div className="w-full flex flex-col items-center" ref={containerRef}>
      {/* Top Bar */}
      <div className="w-full max-w-[800px] flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-[#0c0c10] border-x border-t border-white/10 rounded-t-3xl text-xs font-mono text-zinc-300">
        <div className="flex items-center gap-3">
          <span className="font-bold text-white flex items-center gap-1.5">
            <Crosshair className="w-3.5 h-3.5 text-[#ff4d00]" />
            2D RETRO ARCADE
          </span>
          <span className="text-zinc-600">|</span>
          <span className="text-zinc-300">Wave {wave}</span>
          <span className="text-zinc-400">Score: <strong className="text-[#ff4d00] tabular-nums">{score.toLocaleString()}</strong></span>
        </div>

        <div className="flex items-center gap-2">
          <button
            id="sound-toggle-2d-btn"
            type="button"
            onClick={e => {
              e.currentTarget.blur();
              const muted = soundEngine.toggleMute();
              onUpdateSettings({ soundEnabled: !muted });
            }}
            className="p-1.5 rounded-full hover:bg-white/10 text-zinc-400 hover:text-white transition cursor-pointer"
            title={settings.soundEnabled ? 'Mute Audio' : 'Unmute Audio'}
          >
            {settings.soundEnabled ? <Volume2 className="w-4 h-4 text-[#ff4d00]" /> : <VolumeX className="w-4 h-4 text-zinc-500" />}
          </button>
          <button
            id="autofire-toggle-2d-btn"
            type="button"
            onClick={e => {
              e.currentTarget.blur();
              onUpdateSettings({ autoFire: !settings.autoFire });
            }}
            className={`px-3 py-1 rounded-full text-[11px] font-medium transition flex items-center gap-1 cursor-pointer ${
              settings.autoFire
                ? 'bg-[#ff4d00]/20 text-[#ff4d00] border border-[#ff4d00]/50'
                : 'bg-white/[0.06] text-zinc-400 hover:text-white'
            }`}
          >
            <FastForward className="w-3 h-3" />
            Auto-Fire: {settings.autoFire ? 'ON' : 'OFF'}
          </button>
          <button
            id="contrast-toggle-2d-btn"
            type="button"
            onClick={e => {
              e.currentTarget.blur();
              onUpdateSettings({ highContrast: !settings.highContrast });
            }}
            className={`px-3 py-1 rounded-full text-[11px] font-medium transition flex items-center gap-1 cursor-pointer ${
              settings.highContrast
                ? 'bg-white text-[#0a0a0b] font-semibold'
                : 'bg-white/[0.06] text-zinc-400 hover:text-white'
            }`}
          >
            <Eye className="w-3 h-3" />
            High Contrast
          </button>
          {gameState === 'playing' && (
            <button
              id="pause-2d-btn"
              type="button"
              onClick={e => {
                e.currentTarget.blur();
                setGameState('paused');
              }}
              className="p-1.5 rounded-full hover:bg-white/10 text-zinc-300 cursor-pointer"
              title="Pause Game (P)"
            >
              <Pause className="w-3.5 h-3.5" />
            </button>
          )}
          {gameState === 'paused' && (
            <button
              id="resume-2d-btn"
              type="button"
              onClick={e => {
                e.currentTarget.blur();
                setGameState('playing');
              }}
              className="p-1.5 rounded-full bg-[#ff4d00] text-white hover:bg-[#ff621f] cursor-pointer"
              title="Resume Game (P)"
            >
              <Play className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Canvas */}
      <div className="relative w-full max-w-[800px] aspect-[4/3] bg-[#050507] border-x border-white/10 overflow-hidden shadow-2xl">
        <canvas
          id="design-invaders-canvas"
          ref={canvasRef}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="w-full h-full block select-none touch-none cursor-crosshair"
          tabIndex={0}
        />

        {gameState === 'menu' && (
          <div className="absolute inset-0 bg-[#050507]/92 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center">
            <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#ff4d00] font-bold mb-2">
              ACCESSIBILITY &amp; MOTION SPECIALIST PORTFOLIO
            </div>
            <h1 className="font-architectural-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight mb-2">
              DESIGN INVADERS 2D
            </h1>
            <p className="max-w-md text-xs sm:text-sm text-zinc-400 mb-6 leading-relaxed">
              Cleanse the interface of inaccessible anti-patterns. Shoot design solutions to shatter bad practices and earn access to Jonny Coke&apos;s case studies.
            </p>
            <div className="flex flex-col sm:flex-row items-center gap-3 w-full max-w-xs mb-6">
              <button
                id="start-game-2d-btn"
                type="button"
                onClick={handleStartGame}
                className="w-full py-3 px-6 rounded-full bg-white hover:bg-[#ff4d00] text-[#0a0a0b] hover:text-white font-semibold text-xs tracking-wide transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                PLAY 2D MODE
              </button>
              <button
                id="view-portfolio-2d-btn"
                type="button"
                onClick={() => onOpenPortfolio()}
                className="w-full py-3 px-6 rounded-full bg-[#0c0c10] hover:bg-white/[0.08] text-white font-semibold text-xs border border-white/15 transition cursor-pointer"
              >
                VIEW PORTFOLIO
              </button>
            </div>
            <div className="flex items-center gap-4 text-[11px] text-zinc-400 font-mono">
              <span>← / → or A / D: Move</span>
              <span>·</span>
              <span>Space: Shoot</span>
              <span>·</span>
              <span>P: Pause</span>
            </div>
          </div>
        )}

        {gameState === 'paused' && (
          <div className="absolute inset-0 bg-black/85 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center space-y-4">
            <h4 className="font-architectural-display text-2xl font-bold text-white">Game Paused</h4>
            <p className="text-xs text-zinc-400 font-mono">Wave {wave} · Score {score.toLocaleString()}</p>
            <button
              id="resume-2d-overlay-btn"
              type="button"
              onClick={e => {
                e.currentTarget.blur();
                setGameState('playing');
              }}
              className="px-6 py-2.5 rounded-full bg-white hover:bg-[#ff4d00] text-[#0a0a0b] hover:text-white font-semibold text-xs transition cursor-pointer"
            >
              Resume Mission
            </button>
          </div>
        )}

        {gameState === 'gameover' && (
          <div className="absolute inset-0 bg-[#050507]/95 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center">
            <div className="w-12 h-12 rounded-2xl bg-[#ff4d00]/15 border border-[#ff4d00]/40 flex items-center justify-center text-[#ff4d00] mb-3">
              <RotateCcw className="w-6 h-6" />
            </div>
            <h2 className="font-architectural-display text-2xl sm:text-3xl font-bold text-white mb-1">GAME OVER</h2>
            <p className="text-zinc-400 text-xs mb-4">The hostile UX patterns breached the threshold.</p>
            <div className="grid grid-cols-2 gap-4 w-full max-w-xs p-4 rounded-2xl bg-[#0c0c10] border border-white/10 mb-5 text-left">
              <div>
                <span className="text-[10px] text-zinc-400 font-mono block">FINAL SCORE</span>
                <span className="text-xl font-extrabold text-[#ff4d00] font-mono tabular-nums">{score.toLocaleString()}</span>
              </div>
              <div>
                <span className="text-[10px] text-zinc-400 font-mono block">WAVE REACHED</span>
                <span className="text-xl font-bold text-white font-mono">Wave {wave}</span>
              </div>
            </div>

            {!scoreSubmitted ? (
              <form onSubmit={handleScoreSubmit} className="w-full max-w-xs mb-4">
                <div className="flex gap-2">
                  <input
                    type="text"
                    maxLength={3}
                    value={playerInitials}
                    onChange={e => setPlayerInitials(e.target.value.toUpperCase())}
                    placeholder="INITIALS"
                    className="flex-1 py-2 px-3 bg-[#0c0c10] border border-white/15 rounded-full text-white font-mono text-center tracking-widest font-bold focus:border-[#ff4d00] focus:outline-none text-sm"
                    required
                  />
                  <button
                    type="submit"
                    className="py-2 px-4 rounded-full bg-white hover:bg-[#ff4d00] text-[#0a0a0b] hover:text-white font-semibold text-xs transition cursor-pointer"
                  >
                    SAVE
                  </button>
                </div>
              </form>
            ) : (
              <div className="mb-4 text-xs text-emerald-400 font-medium">✓ Score saved to arcade leaderboard!</div>
            )}

            <div className="flex items-center gap-3 w-full max-w-xs">
              <button
                type="button"
                onClick={handleStartGame}
                className="flex-1 py-2.5 px-4 rounded-full bg-[#ff4d00] hover:bg-[#ff621f] text-white font-semibold text-xs transition cursor-pointer"
              >
                PLAY AGAIN
              </button>
              <button
                type="button"
                onClick={onOpenLeaderboard}
                className="flex-1 py-2.5 px-4 rounded-full bg-[#0c0c10] hover:bg-white/[0.08] text-white font-semibold text-xs border border-white/15 transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Trophy className="w-3.5 h-3.5 text-[#ff4d00]" />
                LEADERBOARD
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Controls */}
      <div className="w-full max-w-[800px] flex items-center justify-between p-3 bg-[#0c0c10] border-x border-b border-white/10 rounded-b-3xl gap-2 select-none">
        <div className="flex items-center gap-2 flex-1">
          <button
            type="button"
            onPointerDown={() => {
              blurActiveNonInputElement();
              playerRef.current.isMovingLeft = true;
            }}
            onPointerUp={() => { playerRef.current.isMovingLeft = false; }}
            onPointerLeave={() => { playerRef.current.isMovingLeft = false; }}
            onPointerCancel={() => { playerRef.current.isMovingLeft = false; }}
            className="flex-1 py-3 bg-white/[0.06] active:bg-[#ff4d00] rounded-xl flex items-center justify-center text-white text-xs font-semibold transition touch-none"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>LEFT</span>
          </button>
          <button
            type="button"
            onPointerDown={() => {
              blurActiveNonInputElement();
              playerRef.current.isMovingRight = true;
            }}
            onPointerUp={() => { playerRef.current.isMovingRight = false; }}
            onPointerLeave={() => { playerRef.current.isMovingRight = false; }}
            onPointerCancel={() => { playerRef.current.isMovingRight = false; }}
            className="flex-1 py-3 bg-white/[0.06] active:bg-[#ff4d00] rounded-xl flex items-center justify-center text-white text-xs font-semibold transition touch-none"
          >
            <span>RIGHT</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
        <button
          type="button"
          onClick={e => {
            e.currentTarget.blur();
            fireProjectile();
          }}
          className="flex-1 py-3 bg-[#ff4d00] text-white rounded-xl flex items-center justify-center text-xs font-bold transition touch-none gap-1.5 active:bg-white active:text-black"
        >
          <Sparkles className="w-4 h-4 fill-current" />
          <span>FIRE SOLUTION</span>
        </button>
      </div>

      {recentUnlock && (
        <div className="w-full max-w-[800px] mt-3 p-3.5 rounded-2xl bg-[#0c0c10] border border-[#ff4d00]/50 text-white flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#ff4d00]/20 border border-[#ff4d00]/40 flex items-center justify-center text-[#ff4d00] font-bold">
              ★
            </div>
            <div>
              <span className="text-[10px] text-[#ff4d00] font-mono block">NEW CASE STUDY UNLOCKED</span>
              <strong className="text-xs text-white font-semibold">{recentUnlock.title}</strong>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onOpenPortfolio(recentUnlock.id)}
            className="py-1.5 px-3.5 rounded-full bg-white hover:bg-[#ff4d00] text-[#0a0a0b] hover:text-white font-semibold text-xs transition cursor-pointer"
          >
            Read Case Study
          </button>
        </div>
      )}
    </div>
  );
};
