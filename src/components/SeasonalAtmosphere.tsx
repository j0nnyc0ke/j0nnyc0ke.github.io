import React, { useEffect, useRef } from 'react';
import { SeasonalThemeId } from '../utils/seasonalTheme';

interface SeasonalAtmosphereProps {
  season: SeasonalThemeId;
  enabled: boolean;
  theme: 'light' | 'dark';
  reducedMotion?: boolean;
  paused?: boolean;
}

interface Particle {
  x: number;
  y: number;
  radius: number;
  vy: number;
  vx: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  opacity: number;
  rotation: number;
  rotSpeed: number;
  isCrystal: boolean;
  isAccent: boolean;
  life: number;
  maxLife: number;
}

function drawSixPointCrystal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rotation: number,
  strokeStyle: string,
  lineWidth: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.strokeStyle = strokeStyle;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.beginPath();

  for (let i = 0; i < 3; i++) {
    const angle = (i * Math.PI) / 3;
    const dx = Math.cos(angle) * size;
    const dy = Math.sin(angle) * size;
    ctx.moveTo(-dx, -dy);
    ctx.lineTo(dx, dy);

    // Subtle geometric inner ticks for larger crystals
    if (size >= 4.2) {
      const tickBase = size * 0.58;
      const tickLen = size * 0.28;
      for (const dir of [-1, 1]) {
        const bx = Math.cos(angle) * tickBase * dir;
        const by = Math.sin(angle) * tickBase * dir;
        const a1 = angle + (Math.PI / 5) * dir;
        const a2 = angle - (Math.PI / 5) * dir;
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(a1) * tickLen * dir, by + Math.sin(a1) * tickLen * dir);
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(a2) * tickLen * dir, by + Math.sin(a2) * tickLen * dir);
      }
    }
  }

  ctx.stroke();
  ctx.restore();
}

function drawMeridianStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rotation: number,
  color: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.lineCap = 'round';
  ctx.beginPath();
  // Tall architectural vertical ray
  ctx.moveTo(0, -size);
  ctx.lineTo(0, size);
  // Shorter horizontal cross ray
  ctx.moveTo(-size * 0.65, 0);
  ctx.lineTo(size * 0.65, 0);
  ctx.stroke();
  ctx.restore();
}

/**
 * Restrained, architectural seasonal ambient canvas.
 * Adapts to light & dark portfolio modes, respects reduced-motion,
 * and pauses automatically when tabs are hidden or gameplay is active.
 */
export const SeasonalAtmosphere: React.FC<SeasonalAtmosphereProps> = ({
  season,
  enabled,
  theme,
  reducedMotion = false,
  paused = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (season === 'none' || !enabled) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const systemReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const staticOnly = reducedMotion || systemReduced;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const isMobile = width < 768;
    const count =
      season === 'winter'
        ? isMobile
          ? 20
          : 36
        : isMobile
          ? 16
          : 28;

    const makeParticle = (randomY: boolean): Particle => {
      const isCrystal =
        season === 'winter' ? Math.random() < 0.28 : Math.random() < 0.34;
      const isAccent = Math.random() < 0.14;
      const maxLife = 6 + Math.random() * 8;
      return {
        x: Math.random() * width,
        y: randomY
          ? Math.random() * height
          : season === 'winter'
            ? -16 - Math.random() * 40
            : height + 16 + Math.random() * 40,
        radius: isCrystal ? 3.2 + Math.random() * 3.4 : 1.1 + Math.random() * 2.1,
        vy:
          season === 'winter'
            ? 14 + Math.random() * 22
            : -(12 + Math.random() * 20),
        vx: (Math.random() - 0.5) * 6,
        swayAmp: 10 + Math.random() * 18,
        swayFreq: 0.35 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2,
        opacity:
          theme === 'light'
            ? isCrystal
              ? 0.22 + Math.random() * 0.2
              : 0.18 + Math.random() * 0.22
            : isCrystal
              ? 0.28 + Math.random() * 0.28
              : 0.2 + Math.random() * 0.34,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.35,
        isCrystal,
        isAccent,
        life: randomY ? Math.random() * maxLife : 0,
        maxLife,
      };
    };

    const particles: Particle[] = Array.from({ length: count }, () => makeParticle(true));

    const drawFrame = (timeSec: number) => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const drawX =
          staticOnly
            ? p.x
            : p.x + Math.sin(timeSec * p.swayFreq + p.phase) * p.swayAmp;

        let alpha = p.opacity;

        if (season === 'winter') {
          // Soft edge fade near top and bottom so motifs enter/exit gracefully
          if (p.y < 70) alpha *= Math.max(0, p.y / 70);
          else if (p.y > height - 90) alpha *= Math.max(0, (height - p.y) / 90);

          if (p.isCrystal) {
            const stroke =
              theme === 'light'
                ? p.isAccent
                  ? `rgba(255, 77, 0, ${(alpha * 0.55).toFixed(3)})`
                  : `rgba(71, 85, 105, ${alpha.toFixed(3)})`
                : p.isAccent
                  ? `rgba(255, 140, 66, ${(alpha * 0.65).toFixed(3)})`
                  : `rgba(226, 232, 240, ${alpha.toFixed(3)})`;
            drawSixPointCrystal(ctx, drawX, p.y, p.radius, p.rotation, stroke, theme === 'light' ? 0.85 : 0.9);
          } else {
            ctx.beginPath();
            ctx.arc(drawX, p.y, p.radius, 0, Math.PI * 2);
            if (theme === 'light') {
              ctx.fillStyle = p.isAccent
                ? `rgba(255, 77, 0, ${(alpha * 0.4).toFixed(3)})`
                : `rgba(100, 116, 139, ${(alpha * 0.78).toFixed(3)})`;
            } else {
              ctx.fillStyle = p.isAccent
                ? `rgba(255, 140, 66, ${(alpha * 0.55).toFixed(3)})`
                : `rgba(241, 245, 249, ${alpha.toFixed(3)})`;
            }
            ctx.fill();
          }
        } else {
          // New Year Edition: quiet rising meridian sparks & champagne motes
          const lifeRatio = p.life / p.maxLife;
          const envelope = Math.sin(Math.min(1, Math.max(0, lifeRatio)) * Math.PI);
          alpha *= staticOnly ? 0.75 : envelope;

          if (p.isCrystal) {
            const color =
              theme === 'light'
                ? p.isAccent
                  ? `rgba(255, 77, 0, ${(alpha * 0.72).toFixed(3)})`
                  : `rgba(180, 138, 42, ${alpha.toFixed(3)})`
                : p.isAccent
                  ? `rgba(255, 102, 40, ${(alpha * 0.82).toFixed(3)})`
                  : `rgba(232, 200, 110, ${alpha.toFixed(3)})`;
            drawMeridianStar(ctx, drawX, p.y, p.radius + 1.4, p.rotation * 0.25, color);
          } else {
            ctx.beginPath();
            ctx.arc(drawX, p.y, p.radius, 0, Math.PI * 2);
            if (theme === 'light') {
              ctx.fillStyle = p.isAccent
                ? `rgba(255, 77, 0, ${(alpha * 0.5).toFixed(3)})`
                : `rgba(180, 138, 42, ${(alpha * 0.85).toFixed(3)})`;
            } else {
              ctx.fillStyle = p.isAccent
                ? `rgba(255, 115, 56, ${(alpha * 0.65).toFixed(3)})`
                : `rgba(232, 200, 110, ${alpha.toFixed(3)})`;
            }
            ctx.fill();
          }
        }
      }
    };

    const handleResize = () => {
      resize();
      if (staticOnly || paused) {
        drawFrame(0);
      }
    };

    window.addEventListener('resize', handleResize, { passive: true });

    // Reduced motion or paused state: render a calm single static frame with zero RAF loop.
    if (staticOnly || paused) {
      drawFrame(0);
      return () => {
        window.removeEventListener('resize', handleResize);
      };
    }

    let rafId = 0;
    let lastTs = performance.now();

    const loop = (now: number) => {
      if (document.hidden) {
        lastTs = now;
        rafId = window.requestAnimationFrame(loop);
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      const timeSec = now / 1000;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.y += p.vy * dt;
        p.x += p.vx * dt;
        p.rotation += p.rotSpeed * dt;
        p.life += dt;

        if (season === 'winter') {
          if (p.y > height + 24) {
            particles[i] = makeParticle(false);
          } else if (p.x < -30) {
            p.x = width + 24;
          } else if (p.x > width + 30) {
            p.x = -24;
          }
        } else {
          if (p.life >= p.maxLife || p.y < -24) {
            particles[i] = makeParticle(false);
          }
        }
      }

      drawFrame(timeSec);
      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, [season, enabled, theme, reducedMotion, paused]);

  if (season === 'none' || !enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-[35] w-full h-full pointer-events-none select-none print:hidden"
    />
  );
};
