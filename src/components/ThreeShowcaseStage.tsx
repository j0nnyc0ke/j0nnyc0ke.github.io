import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { soundEngine } from '../game/audio';
import { isSoftwareWebGL, blurActiveNonInputElement } from '../utils/webglUtils';
import {
  Gamepad2,
  Trophy,
  Briefcase,
  FileText,
  Lock,
  Unlock,
  ShieldCheck,
  ShieldAlert,
  Play,
  RotateCcw,
  Sparkles,
  Zap,
  Volume2,
  VolumeX,
  Target,
  ArrowRight,
  Flame,
} from 'lucide-react';

interface ThreeShowcaseStageProps {
  onSelectProject: (projectId?: string) => void;
  onOpenCV: () => void;
  reducedMotion?: boolean;
  onScoreUpdate?: (score: number) => void;
  portfolioEarned?: boolean;
  cvEarned?: boolean;
  isGatekeeperActive?: boolean;
}

export const ThreeShowcaseStage: React.FC<ThreeShowcaseStageProps> = ({
  onSelectProject,
  onOpenCV,
  reducedMotion = false,
  onScoreUpdate,
  portfolioEarned: initialPortfolioEarned = false,
  cvEarned: initialCvEarned = false,
  isGatekeeperActive = false,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);

  // Game States: starts in ambient showcase mode (NO auto-playing SFX)
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [health, setHealth] = useState<number>(100);
  const [gameOver, setGameOver] = useState<boolean>(false);
  const [portfolioUnlocked, setPortfolioUnlocked] = useState<boolean>(initialPortfolioEarned);
  const [cvUnlocked, setCvUnlocked] = useState<boolean>(initialCvEarned);
  const [isMuted, setIsMuted] = useState<boolean>(soundEngine.getMuted());
  const [autoFire, setAutoFire] = useState<boolean>(false);

  // Milestone Thresholds
  const PORTFOLIO_SCORE = 300;
  const CV_SCORE = 600;

  // Refs for animation loop
  const stateRef = useRef({
    isPlaying: false,
    score: 0,
    health: 100,
    gameOver: false,
    autoFire: false,
    portfolioUnlocked: initialPortfolioEarned,
    cvUnlocked: initialCvEarned,
    mouse: { x: 0, y: 0 },
    playerPos: { x: 0, y: -2 },
    lastShot: 0,
    lastSpawn: 0,
  });
  const resetSceneEntitiesRef = useRef<(() => void) | null>(null);

  // Keep stateRef in sync
  useEffect(() => {
    stateRef.current.isPlaying = isPlaying;
    stateRef.current.autoFire = autoFire;
    stateRef.current.gameOver = gameOver;
  }, [isPlaying, autoFire, gameOver]);

  // Pause game and silence if Gatekeeper chamber is active
  useEffect(() => {
    if (isGatekeeperActive) {
      setIsPlaying(false);
      stateRef.current.isPlaying = false;
    }
  }, [isGatekeeperActive]);

  useEffect(() => {
    setPortfolioUnlocked(initialPortfolioEarned);
    stateRef.current.portfolioUnlocked = initialPortfolioEarned;
  }, [initialPortfolioEarned]);

  useEffect(() => {
    setCvUnlocked(initialCvEarned);
    stateRef.current.cvUnlocked = initialCvEarned;
  }, [initialCvEarned]);

  const onScoreUpdateRef = useRef(onScoreUpdate);
  useEffect(() => {
    onScoreUpdateRef.current = onScoreUpdate;
  }, [onScoreUpdate]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x070709, 0.025);

    const camera = new THREE.PerspectiveCamera(
      60,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      1000
    );
    camera.position.set(0, 0, 12);

    const isSoftwareGl = isSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'default',
      });
    } catch {
      return;
    }

    renderer.setSize(container.clientWidth || 800, container.clientHeight || 540);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.5));
    container.replaceChildren(renderer.domElement);

    // 2. LIGHTING
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
    scene.add(ambientLight);

    const vermilionLight = new THREE.PointLight(0xff4d00, 3, 50);
    vermilionLight.position.set(0, 5, 8);
    scene.add(vermilionLight);

    const amberLight = new THREE.PointLight(0xff8c42, 2.2, 50);
    amberLight.position.set(-10, -5, 5);
    scene.add(amberLight);

    // 3. ARCHITECTURAL GRID & STARFIELD
    const starCount = 350;
    const starGeo = new THREE.BufferGeometry();
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount * 3; i += 3) {
      starPositions[i] = (Math.random() - 0.5) * 60;
      starPositions[i + 1] = (Math.random() - 0.5) * 40;
      starPositions[i + 2] = -Math.random() * 80;
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xff8c42,
      size: 0.22,
      transparent: true,
      opacity: 0.6,
    });
    const starField = new THREE.Points(starGeo, starMat);
    scene.add(starField);

    // Perspective Grid Floor
    const gridHelper = new THREE.GridHelper(80, 40, 0xff4d00, 0x27272a);
    gridHelper.position.y = -6;
    gridHelper.rotation.x = 0;
    scene.add(gridHelper);

    // 4. PLAYER CRAFT ("Design Craft Core")
    const playerGroup = new THREE.Group();

    // Central core hull
    const shipGeo = new THREE.ConeGeometry(0.7, 1.8, 4);
    shipGeo.rotateX(Math.PI / 2);
    const shipMat = new THREE.MeshStandardMaterial({
      color: 0x0a0a0c,
      emissive: 0xff4d00,
      emissiveIntensity: 0.65,
      roughness: 0.25,
      metalness: 0.85,
    });
    const shipMesh = new THREE.Mesh(shipGeo, shipMat);
    playerGroup.add(shipMesh);

    // Energy wings
    const wingGeo = new THREE.BoxGeometry(2.4, 0.08, 0.8);
    const wingMat = new THREE.MeshBasicMaterial({ color: 0xff4d00, wireframe: true });
    const wingMesh = new THREE.Mesh(wingGeo, wingMat);
    wingMesh.position.z = -0.3;
    playerGroup.add(wingMesh);

    // Thruster glow
    const thrusterGeo = new THREE.SphereGeometry(0.3, 16, 16);
    const thrusterMat = new THREE.MeshBasicMaterial({ color: 0xf8f8f6 });
    const thrusterMesh = new THREE.Mesh(thrusterGeo, thrusterMat);
    thrusterMesh.position.z = -1;
    playerGroup.add(thrusterMesh);

    playerGroup.position.set(0, -2.5, 6);
    scene.add(playerGroup);

    // 5. BULLETS, OBSTACLES, & COLLECTIBLES ARRAYS
    interface Bullet {
      mesh: THREE.Mesh;
      velocity: THREE.Vector3;
    }
    const bullets: Bullet[] = [];

    interface GameEntity {
      mesh: THREE.Mesh;
      type: 'obstacle' | 'craft_token';
      label: string;
      points: number;
      speed: number;
      rotationSpeed: THREE.Vector3;
    }
    const entities: GameEntity[] = [];

    // Obstacle Labels & Craft Token Labels
    const obstacleLabels = [
      'A.T.S. (A T S) Filter',
      '6-Second Skim',
      'Agency Ghost',
      'Automated Reject',
      'Unpaid Spec Work',
    ];
    const tokenLabels = [
      'WCAG AA Standard',
      'DeWalt Commercial Art',
      'Stanley Die-lines',
      '60 FPS Motion',
      'HeartNeuro Spatial',
    ];

    // Shared reusable geometries & materials for bullets, tokens, and obstacles
    const tokenGeo = new THREE.OctahedronGeometry(0.75);
    const tokenMat = new THREE.MeshStandardMaterial({
      color: 0xff8c42,
      emissive: 0xff4d00,
      emissiveIntensity: 0.9,
      roughness: 0.2,
      metalness: 0.8,
    });
    const obstacleGeo = new THREE.BoxGeometry(1.2, 1.2, 1.2);
    const obstacleMat = new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      emissive: 0x7f1d1d,
      emissiveIntensity: 0.8,
      wireframe: false,
      roughness: 0.4,
    });
    const bulletGeo = new THREE.SphereGeometry(0.18, 8, 8);
    const bulletMat = new THREE.MeshBasicMaterial({ color: 0xf8f8f6 });

    // Spawn Helper
    const spawnEntity = () => {
      if (entities.length >= 28) return;
      const isToken = Math.random() > 0.45;
      const spawnX = (Math.random() - 0.5) * 14;
      const spawnY = (Math.random() - 0.5) * 6 - 0.5;
      const spawnZ = -60;

      if (isToken) {
        const mesh = new THREE.Mesh(tokenGeo, tokenMat);
        mesh.position.set(spawnX, spawnY, spawnZ);
        scene.add(mesh);

        const label = tokenLabels[Math.floor(Math.random() * tokenLabels.length)];
        entities.push({
          mesh,
          type: 'craft_token',
          label,
          points: 100,
          speed: 0.28 + Math.random() * 0.1,
          rotationSpeed: new THREE.Vector3(0.03, 0.05, 0.02),
        });
      } else {
        const mesh = new THREE.Mesh(obstacleGeo, obstacleMat);
        mesh.position.set(spawnX, spawnY, spawnZ);
        scene.add(mesh);

        const label = obstacleLabels[Math.floor(Math.random() * obstacleLabels.length)];
        entities.push({
          mesh,
          type: 'obstacle',
          label,
          points: 50,
          speed: 0.32 + Math.random() * 0.12,
          rotationSpeed: new THREE.Vector3(0.02, 0.02, 0.03),
        });
      }
    };

    // Shoot Bullet Function
    const shootBullet = () => {
      if (!stateRef.current.isPlaying || stateRef.current.gameOver) return;
      if (bullets.length >= 40) {
        const oldest = bullets.shift();
        if (oldest) scene.remove(oldest.mesh);
      }
      soundEngine.playShoot();
      const bulletMesh = new THREE.Mesh(bulletGeo, bulletMat);
      bulletMesh.position.copy(playerGroup.position);
      bulletMesh.position.z -= 0.5;
      scene.add(bulletMesh);
      bullets.push({
        mesh: bulletMesh,
        velocity: new THREE.Vector3(0, 0, -1.2),
      });
    };

    // Pointer move listener
    const handlePointerMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      stateRef.current.mouse = { x: x * 6, y: y * 3 - 1.5 };
    };

    // Pointer click listener to shoot
    const handlePointerDown = () => {
      blurActiveNonInputElement();
      if (stateRef.current.isPlaying && !stateRef.current.gameOver) {
        shootBullet();
      }
    };

    container.addEventListener('mousemove', handlePointerMove);
    container.addEventListener('mousedown', handlePointerDown);

    // Keyboard controls (Space = Shoot, prevent keyup/keydown button triggers)
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        (e.target as HTMLElement)?.isContentEditable
      ) {
        return;
      }
      if (e.code === 'Space' || e.code === 'Enter') {
        if (stateRef.current.isPlaying && !stateRef.current.gameOver) {
          e.preventDefault();
          if (e.code === 'Space') shootBullet();
        }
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
        (e.code === 'Space' || e.code === 'Enter') &&
        stateRef.current.isPlaying &&
        !stateRef.current.gameOver
      ) {
        e.preventDefault();
      }
    };
    window.addEventListener('keydown', handleKeyDown, { passive: false });
    window.addEventListener('keyup', handleKeyUp, { passive: false });

    resetSceneEntitiesRef.current = () => {
      bullets.forEach(b => scene.remove(b.mesh));
      bullets.length = 0;
      entities.forEach(ent => scene.remove(ent.mesh));
      entities.length = 0;
      playerGroup.position.set(0, -2.5, 6);
    };

    // 6. MAIN GAME ANIMATION LOOP
    let animationFrameId: number | null = null;
    let disposed = false;
    let contextLost = false;
    let isVisible = true;
    const clock = new THREE.Clock();

    const startIfVisible = () => {
      if (disposed || contextLost || document.hidden || !isVisible) return;
      if (animationFrameId === null) {
        clock.getDelta();
        animationFrameId = requestAnimationFrame(animate);
      }
    };

    const intersectionObserver = new IntersectionObserver(
      entries => {
        const entry = entries[0];
        if (!entry) return;
        isVisible = entry.isIntersecting;
        if (isVisible) startIfVisible();
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(container);

    const handleVisibilityChange = () => {
      if (!document.hidden) startIfVisible();
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
      if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      }
    };
    const handleContextRestored = () => {
      contextLost = false;
      startIfVisible();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const animate = () => {
      if (disposed || contextLost || document.hidden || !isVisible) {
        animationFrameId = null;
        return;
      }
      animationFrameId = requestAnimationFrame(animate);

      const rawDelta = clock.getDelta();
      const delta = Math.min(Math.max(rawDelta, 0), 0.05);
      const frameScale = delta * 60;
      const state = stateRef.current;

      if (!state.isPlaying || state.gameOver) {
        // Gentle ambient flight motion (NO collisions, NO sound effects)
        playerGroup.position.x += (state.mouse.x * 0.4 - playerGroup.position.x) * 0.05;
        playerGroup.position.y += (state.mouse.y * 0.4 - playerGroup.position.y) * 0.05;
        playerGroup.rotation.y += 0.005;
        playerGroup.rotation.z = (playerGroup.position.x - state.mouse.x * 0.4) * 0.08;
        renderer.render(scene, camera);
        return;
      }

      // Smoothly move player craft towards mouse
      playerGroup.position.x += (state.mouse.x - playerGroup.position.x) * 0.12;
      playerGroup.position.y += (state.mouse.y - playerGroup.position.y) * 0.12;
      // Banking tilt
      playerGroup.rotation.z = (playerGroup.position.x - state.mouse.x) * 0.15;
      playerGroup.rotation.x = (playerGroup.position.y - state.mouse.y) * 0.08;

      // Pulse thruster
      thrusterMesh.scale.setScalar(0.8 + Math.sin(clock.getElapsedTime() * 20) * 0.3);

      // Auto-fire check
      if (state.autoFire && Date.now() - state.lastShot > 280) {
        shootBullet();
        state.lastShot = Date.now();
      }

      // Spawn entities
      if (Date.now() - state.lastSpawn > 1100) {
        spawnEntity();
        state.lastSpawn = Date.now();
      }

      // Update Starfield & Grid animation
      const starPos = starGeo.attributes.position.array as Float32Array;
      for (let i = 2; i < starPos.length; i += 3) {
        starPos[i] += 0.8;
        if (starPos[i] > 10) {
          starPos[i] = -80;
        }
      }
      starGeo.attributes.position.needsUpdate = true;
      gridHelper.position.z = (gridHelper.position.z + 0.3) % 4;

      // Update Bullets
      for (let i = bullets.length - 1; i >= 0; i--) {
        const b = bullets[i];
        b.mesh.position.addScaledVector(b.velocity, frameScale);

        if (b.mesh.position.z < -70) {
          scene.remove(b.mesh);
          bullets.splice(i, 1);
          continue;
        }

        for (let j = entities.length - 1; j >= 0; j--) {
          const ent = entities[j];
          if (b.mesh.position.distanceTo(ent.mesh.position) < 1.6) {
            soundEngine.playHit();
            scene.remove(b.mesh);
            bullets.splice(i, 1);

            if (ent.type === 'obstacle') {
              soundEngine.playExplosion();
              scene.remove(ent.mesh);
              entities.splice(j, 1);

              const nextScore = state.score + ent.points;
              state.score = nextScore;
              setScore(nextScore);
              onScoreUpdateRef.current?.(nextScore);

              if (nextScore >= PORTFOLIO_SCORE && !state.portfolioUnlocked) {
                state.portfolioUnlocked = true;
                setPortfolioUnlocked(true);
                soundEngine.playLevelUp();
              }
              if (nextScore >= CV_SCORE && !state.cvUnlocked) {
                state.cvUnlocked = true;
                setCvUnlocked(true);
                soundEngine.playLevelUp();
              }
            }
            break;
          }
        }
      }

      // Update Entities
      for (let i = entities.length - 1; i >= 0; i--) {
        const ent = entities[i];
        ent.mesh.position.z += ent.speed * frameScale;
        ent.mesh.rotation.x += ent.rotationSpeed.x * frameScale;
        ent.mesh.rotation.y += ent.rotationSpeed.y * frameScale;

        const distToPlayer = ent.mesh.position.distanceTo(playerGroup.position);
        if (distToPlayer < 1.8) {
          if (ent.type === 'craft_token') {
            soundEngine.playPowerup();
            scene.remove(ent.mesh);
            entities.splice(i, 1);

            const nextScore = state.score + ent.points;
            state.score = nextScore;
            setScore(nextScore);
            onScoreUpdateRef.current?.(nextScore);

            if (nextScore >= PORTFOLIO_SCORE && !state.portfolioUnlocked) {
              state.portfolioUnlocked = true;
              setPortfolioUnlocked(true);
              soundEngine.playLevelUp();
            }
            if (nextScore >= CV_SCORE && !state.cvUnlocked) {
              state.cvUnlocked = true;
              setCvUnlocked(true);
              soundEngine.playLevelUp();
            }
            continue;
          } else {
            soundEngine.playHit();
            scene.remove(ent.mesh);
            entities.splice(i, 1);

            const nextHealth = Math.max(0, state.health - 20);
            state.health = nextHealth;
            setHealth(nextHealth);
            if (nextHealth <= 0) {
              soundEngine.playGameOver();
              state.gameOver = true;
              state.isPlaying = false;
              setGameOver(true);
              setIsPlaying(false);
            }
            continue;
          }
        }

        if (ent.mesh.position.z > 14) {
          scene.remove(ent.mesh);
          entities.splice(i, 1);
        }
      }

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!container) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      disposed = true;
      if (animationFrameId !== null) cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
      intersectionObserver.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      container.removeEventListener('mousemove', handlePointerMove);
      container.removeEventListener('mousedown', handlePointerDown);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      bullets.forEach(b => scene.remove(b.mesh));
      entities.forEach(e => scene.remove(e.mesh));
      tokenGeo.dispose();
      tokenMat.dispose();
      obstacleGeo.dispose();
      obstacleMat.dispose();
      bulletGeo.dispose();
      bulletMat.dispose();

      scene.traverse(obj => {
        if ((obj as THREE.Mesh).isMesh || (obj as THREE.Points).isPoints) {
          const r = obj as THREE.Mesh;
          r.geometry?.dispose();
          const m = r.material;
          if (Array.isArray(m)) m.forEach(mat => mat.dispose());
          else m?.dispose();
        }
      });
      resetSceneEntitiesRef.current = null;

      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  const handleRestart = () => {
    resetSceneEntitiesRef.current?.();
    setScore(0);
    setHealth(100);
    setGameOver(false);
    setIsPlaying(true);
    stateRef.current.score = 0;
    stateRef.current.health = 100;
    stateRef.current.gameOver = false;
    stateRef.current.isPlaying = true;
  };

  return (
    <div className="w-full flex flex-col items-center">
      {/* 3D Game Header HUD */}
      <div className="w-full flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5 border-b border-white/10 pb-5">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#ff4d00]">
            02 · 3D Flight Clearance Simulator
          </p>
          <h2 className="font-architectural-display text-2xl sm:text-3xl font-extrabold text-white mt-1 tracking-tight">
            Earn Portfolio &amp; Executive CV Access
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            Pilot the Design Craft Core · Destroy automated A.T.S. filters · Collect craft tokens
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={e => {
              e.currentTarget.blur();
              setAutoFire(!autoFire);
            }}
            className={`px-4 py-2 rounded-full text-xs font-semibold border flex items-center gap-1.5 transition cursor-pointer ${
              autoFire
                ? 'bg-[#ff4d00] text-white border-[#ff4d00]'
                : 'bg-white/[0.04] border-white/10 text-zinc-300 hover:border-[#ff4d00] hover:text-white'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Auto-Fire: {autoFire ? 'ON' : 'OFF'}</span>
          </button>
        </div>
      </div>

      {/* 3D WebGL Canvas Viewport */}
      <div className="relative w-full h-[480px] sm:h-[560px] bg-[#060608] rounded-3xl border border-white/10 overflow-hidden shadow-2xl group">
        {/* Three.js Container */}
        <div ref={mountRef} className="w-full h-full cursor-crosshair" />

        {/* Top Overlay HUD Bar */}
        <div className="absolute top-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-3 pointer-events-none">
          {/* Score & Integrity */}
          <div className="flex items-center gap-4 bg-[#0a0a0d]/90 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/10 pointer-events-auto">
            <div className="font-mono">
              <span className="text-[10px] uppercase tracking-wider text-zinc-400 block">
                Clearance Score
              </span>
              <span className="text-xl font-black text-[#ff4d00] tabular-nums">{score}</span>
            </div>
            <div className="h-8 w-px bg-white/10" />
            <div>
              <span className="text-[10px] uppercase tracking-wider text-zinc-400 block">
                Core Integrity
              </span>
              <div className="w-24 h-2 bg-zinc-800 rounded-full overflow-hidden mt-1">
                <div
                  className={`h-full transition-all duration-300 ${
                    health > 50
                      ? 'bg-emerald-400'
                      : health > 20
                      ? 'bg-[#ff8c42]'
                      : 'bg-rose-500'
                  }`}
                  style={{ width: `${health}%` }}
                />
              </div>
            </div>
          </div>

          {/* Unlock Status & Flight Toggle */}
          <div className="flex flex-wrap items-center gap-2 pointer-events-auto">
            <div
              className={`px-3.5 py-2 rounded-full border flex items-center gap-2 transition-all text-xs ${
                portfolioUnlocked
                  ? 'bg-emerald-950/70 border-emerald-500/60 text-emerald-300'
                  : 'bg-[#0a0a0d]/90 border-white/10 text-zinc-400'
              }`}
            >
              {portfolioUnlocked ? (
                <>
                  <Unlock className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="font-semibold text-white">Portfolio Open</span>
                  <button
                    type="button"
                    onClick={() => onSelectProject()}
                    className="ml-1 px-2.5 py-0.5 rounded-full bg-white hover:bg-[#ff4d00] text-[#0a0a0b] hover:text-white font-bold text-[10px] transition cursor-pointer"
                  >
                    VIEW
                  </button>
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5 text-[#ff4d00]" />
                  <span className="font-mono">Portfolio · 300 PTS</span>
                </>
              )}
            </div>

            <div
              className={`px-3.5 py-2 rounded-full border flex items-center gap-2 transition-all text-xs ${
                cvUnlocked
                  ? 'bg-[#ff4d00]/15 border-[#ff4d00]/60 text-white'
                  : 'bg-[#0a0a0d]/90 border-white/10 text-zinc-400'
              }`}
            >
              {cvUnlocked ? (
                <>
                  <Unlock className="w-3.5 h-3.5 text-[#ff4d00]" />
                  <span className="font-semibold text-white">CV Open</span>
                  <button
                    type="button"
                    onClick={onOpenCV}
                    className="ml-1 px-2.5 py-0.5 rounded-full bg-[#ff4d00] hover:bg-white text-white hover:text-[#0a0a0b] font-bold text-[10px] transition cursor-pointer"
                  >
                    VIEW
                  </button>
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5 text-[#ff4d00]" />
                  <span className="font-mono">CV · 600 PTS</span>
                </>
              )}
            </div>

            <button
              id="three-stage-toggle-play-btn"
              type="button"
              onClick={e => {
                e.currentTarget.blur();
                soundEngine.playClick();
                setIsPlaying(prev => !prev);
              }}
              className={`px-4 py-2 rounded-full border flex items-center gap-1.5 text-xs font-semibold transition cursor-pointer ${
                isPlaying
                  ? 'bg-[#1a1a20] border-[#ff4d00]/60 text-[#ff4d00] hover:bg-[#22222a]'
                  : 'bg-white hover:bg-[#ff4d00] text-[#0a0a0b] hover:text-white border-white hover:border-[#ff4d00]'
              }`}
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{isPlaying ? 'Pause Flight' : 'Start 3D Flight'}</span>
            </button>
          </div>
        </div>

        {/* Ambient Showcase Overlay with Manual Play Button */}
        {!isPlaying && !gameOver && (
          <div className="absolute inset-0 bg-black/55 backdrop-blur-[2px] flex flex-col items-center justify-center p-6 text-center z-10 pointer-events-auto">
            <div className="bg-[#0d0d11]/95 border border-white/15 p-7 rounded-3xl max-w-sm shadow-2xl flex flex-col items-center space-y-3.5">
              <div className="p-3 rounded-2xl bg-[#ff4d00]/15 text-[#ff4d00] border border-[#ff4d00]/30">
                <Gamepad2 className="w-6 h-6" />
              </div>
              <h3 className="font-architectural-display text-xl font-extrabold text-white tracking-tight">
                3D Flight Stage
              </h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Pilot the geometric craft through space, collect vermilion craft tokens, and dismantle automated ATS blockers.
              </p>
              <button
                id="three-stage-start-btn"
                type="button"
                onClick={e => {
                  e.currentTarget.blur();
                  soundEngine.playClick();
                  setIsPlaying(true);
                }}
                className="w-full py-3 px-5 rounded-full bg-white hover:bg-[#ff4d00] text-[#0a0a0b] hover:text-white font-semibold text-xs flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Engage Flight Simulator</span>
              </button>
              <span className="text-[11px] font-mono text-zinc-500">
                Ambient orbit active · Audio triggers during flight
              </span>
            </div>
          </div>
        )}

        {/* On-Canvas Instructions */}
        <div className="absolute bottom-4 left-4 pointer-events-none bg-[#0a0a0d]/80 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/10 text-[11px] text-zinc-300">
          <span className="font-mono text-[#ff4d00]">CONTROLS:</span> Move mouse to pilot · Click / Space to fire · Catch craft tokens
        </div>

        {/* Game Over Overlay */}
        {gameOver && (
          <div className="absolute inset-0 bg-[#070709]/92 backdrop-blur-lg flex flex-col items-center justify-center p-6 text-center space-y-4 z-20">
            <div className="p-3 rounded-full bg-rose-500/20 border border-rose-500/30 text-rose-400">
              <ShieldAlert className="w-8 h-8" />
            </div>
            <h3 className="font-architectural-display text-2xl font-extrabold text-white">
              Core Shield Depleted
            </h3>
            <p className="text-xs text-zinc-300 max-w-md">
              The A.T.S. (&ldquo;A T S&rdquo;) rejection loop overwhelmed the ship. You earned{' '}
              <strong className="text-[#ff4d00]">{score} clearance points</strong>.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleRestart}
                className="px-5 py-2.5 rounded-full bg-white hover:bg-[#ff4d00] text-[#0a0a0b] hover:text-white font-semibold text-xs flex items-center gap-2 transition cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Try Again</span>
              </button>
              {portfolioUnlocked && (
                <button
                  type="button"
                  onClick={() => onSelectProject()}
                  className="px-5 py-2.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-white font-semibold text-xs flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Briefcase className="w-4 h-4 text-[#ff4d00]" />
                  <span>View Portfolio</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Explanatory Recruiter Callout */}
      <div className="w-full mt-4 p-5 rounded-2xl bg-[#0c0c10] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-zinc-300">
        <div className="flex items-center gap-3">
          <Flame className="w-4 h-4 text-[#ff4d00] shrink-0" />
          <span>
            <strong className="text-white">Why this stage exists:</strong> Rather than passive resume screening, this live Three.js engine demonstrates competencies in real-time 3D geometry, collision physics, and inclusive control feedback.
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onSelectProject()}
            disabled={!portfolioUnlocked}
            className={`px-4 py-2 rounded-full font-semibold flex items-center gap-1.5 transition ${
              portfolioUnlocked
                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/25 cursor-pointer'
                : 'bg-white/[0.03] text-zinc-500 border border-white/10 cursor-not-allowed'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span>Portfolio</span>
            {portfolioUnlocked ? <Unlock className="w-3 h-3 text-emerald-400" /> : <Lock className="w-3 h-3 text-[#ff4d00]" />}
          </button>
          <button
            type="button"
            onClick={onOpenCV}
            disabled={!cvUnlocked}
            className={`px-4 py-2 rounded-full font-semibold flex items-center gap-1.5 transition ${
              cvUnlocked
                ? 'bg-[#ff4d00]/15 text-[#ff4d00] border border-[#ff4d00]/40 hover:bg-[#ff4d00]/25 cursor-pointer'
                : 'bg-white/[0.03] text-zinc-500 border border-white/10 cursor-not-allowed'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Executive CV</span>
            {cvUnlocked ? <Unlock className="w-3 h-3 text-[#ff4d00]" /> : <Lock className="w-3 h-3 text-[#ff4d00]" />}
          </button>
        </div>
      </div>
    </div>
  );
};
