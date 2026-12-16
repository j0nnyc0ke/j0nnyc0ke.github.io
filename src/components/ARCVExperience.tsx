import React, { useState, useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import * as THREE from 'three';
import { CREATOR_PROFILE } from '../data/portfolioData';
import { soundEngine } from '../game/audio';
import {
  Camera,
  CameraOff,
  Layers,
  Sparkles,
  Volume2,
  VolumeX,
  Play,
  Pause,
  Download,
  Printer,
  Maximize2,
  RefreshCw,
  Eye,
  CheckCircle2,
  Award,
  Briefcase,
  ExternalLink,
  Sliders,
  QrCode,
  ShieldCheck,
  Zap,
  Info,
  ChevronRight,
  Crosshair,
} from 'lucide-react';

interface ARCVExperienceProps {
  onSelectProject?: (projectId: string) => void;
  onOpenDocumentView?: () => void;
  onOpenAssetManager?: () => void;
  initialSpecialtyFilter?: string;
}

export const ARCVExperience: React.FC<ARCVExperienceProps> = ({
  onSelectProject,
  onOpenDocumentView,
  onOpenAssetManager,
  initialSpecialtyFilter = 'all',
}) => {
  // Camera & Stream States
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment');
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasContainerRef = useRef<HTMLDivElement | null>(null);

  // QR Code generation
  const [markerQrUrl, setMarkerQrUrl] = useState<string>('');

  useEffect(() => {
    QRCode.toDataURL('https://jonnycoke.com/', {
      errorCorrectionLevel: 'H',
      margin: 1,
      width: 350,
      color: {
        dark: '#070709',
        light: '#ffffff',
      },
    })
      .then(url => setMarkerQrUrl(url))
      .catch(err => console.warn('AR QR generation note:', err));
  }, []);

  // AR Projection Controls
  const [isExploded, setIsExploded] = useState<boolean>(false);
  const [holoStyle, setHoloStyle] = useState<'vermilion' | 'amber' | 'cyan' | 'matrix'>('vermilion');
  const [activeNode, setActiveNode] = useState<string | null>('century-one');
  const [showMarkerModal, setShowMarkerModal] = useState<boolean>(false);

  // Audio Pitch Synthesizer
  const [isPitchPlaying, setIsPitchPlaying] = useState<boolean>(false);
  const [pitchSpeed, setPitchSpeed] = useState<number>(1.15);
  const speechRef = useRef<SpeechSynthesisUtterance | null>(null);

  // 3D Card Interaction (Gyroscope or Drag/Mouse)
  const [cardRotation, setCardRotation] = useState<{ x: number; y: number }>({ x: 8, y: -12 });
  const isDraggingRef = useRef<boolean>(false);
  const prevMousePos = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Camera initialization
  const startCamera = async (facing: 'user' | 'environment') => {
    try {
      setCameraError(null);
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera access not supported on this browser/device.');
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: facing,
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        setCameraActive(true);
        soundEngine.playMarkerLocked();
      }
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Camera permission denied or camera unavailable.';
      setCameraError(errorMsg);
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  const toggleCamera = () => {
    if (cameraActive) {
      stopCamera();
    } else {
      soundEngine.playHoloActivate();
      startCamera(facingMode);
    }
  };

  const flipCamera = () => {
    const nextFacing = facingMode === 'user' ? 'environment' : 'user';
    setFacingMode(nextFacing);
    if (cameraActive) {
      startCamera(nextFacing);
    }
  };

  // Clean up camera stream and voice on unmount
  useEffect(() => {
    return () => {
      stopCamera();
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Gyroscope tilt support for mobile AR
  useEffect(() => {
    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (e.beta !== null && e.gamma !== null) {
        const x = Math.max(-25, Math.min(25, (e.beta - 45) * 0.5));
        const y = Math.max(-30, Math.min(30, e.gamma * 0.6));
        setCardRotation({ x, y });
      }
    };

    if (window.DeviceOrientationEvent) {
      window.addEventListener('deviceorientation', handleOrientation);
    }
    return () => {
      window.removeEventListener('deviceorientation', handleOrientation);
    };
  }, []);

  // Handle Mouse / Touch Drag for Desktop or Touch Control
  const handlePointerDown = (e: React.PointerEvent) => {
    isDraggingRef.current = true;
    prevMousePos.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDraggingRef.current) return;
    const deltaX = e.clientX - prevMousePos.current.x;
    const deltaY = e.clientY - prevMousePos.current.y;
    prevMousePos.current = { x: e.clientX, y: e.clientY };

    setCardRotation(prev => ({
      x: Math.max(-35, Math.min(35, prev.x - deltaY * 0.35)),
      y: Math.max(-45, Math.min(45, prev.y + deltaX * 0.35)),
    }));
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  // Synthesized Voice Pitch Controls
  const toggleVoicePitch = () => {
    if (!('speechSynthesis' in window)) return;

    if (isPitchPlaying) {
      window.speechSynthesis.cancel();
      setIsPitchPlaying(false);
      return;
    }

    window.speechSynthesis.cancel();
    soundEngine.playHoloActivate();

    const pitchText = `Welcome to the Augmented Reality C V of Jonny Coke. Senior Graphic and Digital Designer with twenty-five plus years of industry leadership. Specialising in WCAG 2.2 AAA accessibility compliance, spatial motion design, and high-impact digital systems. From engineering the sector's first-ever Augmented Reality magazine cover for Dietetics Today, to directing publications for the Geological Society of London and the Commonwealth Secretariat. Explore the interactive holographic nodes or download the print edition.`
      .replace(/\bAI\b/gi, 'A I')
      .replace(/\bCV\b/gi, 'C V');

    const utterance = new SpeechSynthesisUtterance(pitchText);
    utterance.rate = Math.min(pitchSpeed, 0.9);
    utterance.pitch = 1.02;

    const voices = window.speechSynthesis.getVoices();
    const gbVoice = voices.find(v => v.lang === 'en-GB' || v.lang === 'en_GB') || voices.find(v => v.lang.startsWith('en'));
    if (gbVoice) {
      utterance.voice = gbVoice;
    }

    utterance.onend = () => {
      setIsPitchPlaying(false);
    };
    utterance.onerror = () => {
      setIsPitchPlaying(false);
    };

    speechRef.current = utterance;
    window.speechSynthesis.speak(utterance);
    setIsPitchPlaying(true);
  };

  const handleSpeedChange = (newSpeed: number) => {
    setPitchSpeed(newSpeed);
    if (isPitchPlaying) {
      toggleVoicePitch();
      setTimeout(toggleVoicePitch, 150);
    }
  };

  // Color schemes for Hologram
  const colorThemes = {
    vermilion: {
      border: 'border-[#ff4d00]/55',
      glow: 'shadow-[0_0_50px_rgba(255,77,0,0.2)]',
      textAccent: 'text-[#ff4d00]',
      bgAccent: 'bg-[#ff4d00]/12',
      badgeBorder: 'border-[#ff4d00]/40',
      gridColor: 'rgba(255,77,0,0.18)',
      radialColor: 'bg-[#ff4d00]/12',
    },
    amber: {
      border: 'border-[#ff8c42]/55',
      glow: 'shadow-[0_0_50px_rgba(255,140,66,0.2)]',
      textAccent: 'text-[#ff8c42]',
      bgAccent: 'bg-[#ff8c42]/12',
      badgeBorder: 'border-[#ff8c42]/40',
      gridColor: 'rgba(255,140,66,0.16)',
      radialColor: 'bg-[#ff8c42]/10',
    },
    cyan: {
      border: 'border-cyan-400/55',
      glow: 'shadow-[0_0_45px_rgba(34,211,238,0.2)]',
      textAccent: 'text-cyan-400',
      bgAccent: 'bg-cyan-500/12',
      badgeBorder: 'border-cyan-400/40',
      gridColor: 'rgba(34,211,238,0.16)',
      radialColor: 'bg-cyan-500/10',
    },
    matrix: {
      border: 'border-emerald-400/55',
      glow: 'shadow-[0_0_45px_rgba(52,211,153,0.2)]',
      textAccent: 'text-emerald-400',
      bgAccent: 'bg-emerald-500/12',
      badgeBorder: 'border-emerald-400/40',
      gridColor: 'rgba(52,211,153,0.16)',
      radialColor: 'bg-emerald-500/10',
    },
  };

  const theme = colorThemes[holoStyle];

  // Career Nodes for Spatial Projection
  const careerNodes = [
    {
      id: 'century-one',
      title: 'Century One Publishing',
      role: 'Production / Editorial Graphic Designer',
      years: '2015 – 2019',
      highlight: 'Pioneered first AR trade union magazine (Dietetics Today with Blippar). PPA Cover of the Year Finalist. 28+ issues of Geoscientist magazine.',
      metrics: '15,000+ Followers · 28 Issues · PPA Finalist',
      projectId: 'geoscientist',
      icon: Award,
    },
    {
      id: 'commonwealth',
      title: 'Commonwealth Secretariat',
      role: 'Digital Content Assistant',
      years: '2023 – 2024',
      highlight: 'Global campaigns tackling domestic violence ("Commonwealth Says NO MORE"). 45% email open rates on Blue Charter newsletters. Royal assemblies coordination.',
      metrics: '45% Open Rates · 56 Nations · WCAG 2.2 AAA',
      projectId: 'commonwealth',
      icon: Briefcase,
    },
    {
      id: 'tfl',
      title: 'Transport for London (TfL)',
      role: 'Lead Designer (Freelance)',
      years: '2022',
      highlight: 'Hired as lead designer for the whole of On Route Issue 25—working closely with the Art Director and Editor, owning the overall design of individual pages and spreads and compiling the full magazine, plus Metro spreads.',
      metrics: 'Full Issue 25 · Type, Vectors & Retouch · WCAG PDF',
      projectId: 'tfl',
      icon: ShieldCheck,
    },
    {
      id: 'dewalt',
      title: 'Dragonfly / WIP (DeWalt & Stanley)',
      role: 'Digital Content Executive',
      years: '2022',
      highlight: 'Managed global licensed power brands. Created Point of Sale retail store displays, branded packaging, promotional 3D motion animations.',
      metrics: 'Global Power Brands · POS Displays · 3D Animation',
      projectId: 'dragonfly-dewalt-stanley',
      icon: Zap,
    },
    {
      id: 'dietetics',
      title: 'Dietetics Today · BDA & One Blue Dot',
      role: 'AR Editorial & UX Systems Designer',
      years: '2018–2019',
      highlight: 'Pioneered the UK membership & trade union sector’s first AR-enabled magazine with Blippar, linking physical covers to One Blue Dot sustainability science.',
      metrics: '1st in UK Sector · One Blue Dot · Blippar AR',
      projectId: 'dietetics-today',
      icon: Sparkles,
    },
  ];

  const selectedNodeData = careerNodes.find(n => n.id === activeNode);

  return (
    <div className="w-full flex flex-col gap-6 animate-in fade-in duration-300">
      {/* 1. TOP AR HUD CONTROL BAR */}
      <div className="bg-[#0c0c10] border border-white/10 rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#ff4d00]/15 border border-[#ff4d00]/35 flex items-center justify-center text-[#ff4d00]">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-architectural-display text-sm font-bold text-white tracking-tight">
                Augmented Reality Spatial CV
              </span>
              <span className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#ff4d00]">
                · AR Core v2.5
              </span>
            </div>
            <p className="text-xs text-zinc-400">
              Interactive 3D Holographic Card · WebRTC Camera Pass-Through · Multi-Plane Z-Depth
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Camera Pass-through Toggle */}
          <button
            type="button"
            onClick={toggleCamera}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer ${
              cameraActive
                ? 'bg-[#ff4d00] text-white'
                : 'bg-white hover:bg-[#ff4d00] text-[#0a0a0b] hover:text-white'
            }`}
          >
            {cameraActive ? (
              <>
                <CameraOff className="w-4 h-4" />
                <span>Disable Camera</span>
              </>
            ) : (
              <>
                <Camera className="w-4 h-4" />
                <span>Enable Camera AR</span>
              </>
            )}
          </button>

          {cameraActive && (
            <button
              type="button"
              onClick={flipCamera}
              className="p-2 rounded-full bg-[#08080b] hover:bg-white/[0.08] text-zinc-300 border border-white/10 transition cursor-pointer"
              title="Flip Front / Rear Camera"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          )}

          {/* Exploded 3D Depth Toggle */}
          <button
            type="button"
            onClick={() => {
              const next = !isExploded;
              setIsExploded(next);
              soundEngine.playLayerExplode(next);
            }}
            className={`px-3.5 py-2 rounded-full text-xs font-semibold border transition flex items-center gap-1.5 cursor-pointer ${
              isExploded
                ? 'bg-[#ff4d00]/20 border-[#ff4d00] text-white'
                : 'bg-[#08080b] border-white/10 text-zinc-300 hover:text-white hover:border-[#ff4d00]/60'
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-[#ff4d00]" />
            <span>{isExploded ? 'Collapse Layers' : 'Explode 3D Layers'}</span>
          </button>

          {/* Hologram Audio Voiceover */}
          <button
            type="button"
            onClick={toggleVoicePitch}
            className={`px-3.5 py-2 rounded-full text-xs font-semibold border transition flex items-center gap-1.5 cursor-pointer ${
              isPitchPlaying
                ? 'bg-[#ff4d00]/20 border-[#ff4d00] text-white'
                : 'bg-[#08080b] border-white/10 text-zinc-300 hover:text-white hover:border-[#ff4d00]/60'
            }`}
            title="Listen to Executive Pitch Voiceover"
          >
            {isPitchPlaying ? <Pause className="w-3.5 h-3.5 text-[#ff4d00]" /> : <Play className="w-3.5 h-3.5 text-[#ff4d00]" />}
            <span>{isPitchPlaying ? 'Pause Voice' : 'Audio Pitch'}</span>
            <span className="text-[10px] font-mono text-[#ff4d00]">
              {pitchSpeed}x
            </span>
          </button>

          {/* AR Target Marker Modal */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setShowMarkerModal(true);
            }}
            className="px-3.5 py-2 rounded-full text-xs font-semibold bg-[#08080b] hover:bg-white/[0.08] text-zinc-300 hover:text-white border border-white/10 transition flex items-center gap-1.5 cursor-pointer"
            title="Download Printable AR Marker Card"
          >
            <QrCode className="w-3.5 h-3.5 text-[#ff4d00]" />
            <span className="hidden sm:inline">AR Marker Card</span>
          </button>

          {/* Quick Switch to Clean Printable Document */}
          {onOpenDocumentView && (
            <button
              type="button"
              onClick={onOpenDocumentView}
              className="px-3.5 py-2 rounded-full text-xs font-semibold bg-[#08080b] hover:bg-white/[0.08] text-zinc-300 hover:text-white border border-white/10 transition flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-[#ff4d00]" />
              <span>Print / PDF View</span>
            </button>
          )}
        </div>
      </div>

      {/* 2. CAMERA ERROR NOTICE (IF CAMERA BLOCKED) */}
      {cameraError && (
        <div className="p-3.5 rounded-2xl bg-[#0c0c10] border border-[#ff4d00]/40 text-zinc-200 text-xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 shrink-0 text-[#ff4d00]" />
            <span>
              Camera pass-through inactive ({cameraError}). Continuing in{' '}
              <strong className="text-white">Spatial Hologram Studio Mode</strong> with full 3D interactive controls.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setCameraError(null)}
            className="text-[#ff4d00] hover:text-white font-mono text-xs cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* 3. MAIN AR VIEWPORT CONTAINER */}
      <div
        ref={canvasContainerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className={`relative w-full min-h-[620px] rounded-3xl overflow-hidden border border-white/10 shadow-2xl flex items-center justify-center select-none touch-none transition-all duration-300 ${
          cameraActive ? 'bg-transparent' : 'bg-[#050507]'
        }`}
        style={{ perspective: '1200px' }}
      >
        {/* WEBRTC CAMERA PASS-THROUGH BACKGROUND */}
        <video
          ref={videoRef}
          playsInline
          muted
          autoPlay
          className={`absolute inset-0 w-full h-full object-cover pointer-events-none transition-opacity duration-700 ${
            cameraActive ? 'opacity-90' : 'opacity-0'
          }`}
        />

        {/* AMBIENT HOLOGRAM STUDIO ROOM (WHEN CAMERA IS OFF) */}
        {!cameraActive && (
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {/* Perspective Floor Grid */}
            <div
              className="absolute inset-0 opacity-25"
              style={{
                backgroundImage: `linear-gradient(to right, ${theme.gridColor} 1px, transparent 1px), linear-gradient(to bottom, ${theme.gridColor} 1px, transparent 1px)`,
                backgroundSize: '42px 42px',
                transform: 'perspective(500px) rotateX(60deg) translateY(120px) scale(2)',
              }}
            />
            {/* Ambient Radial Glows */}
            <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[560px] ${theme.radialColor} rounded-full blur-[110px]`} />
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-80 h-10 rounded-[100%] bg-gradient-to-r from-transparent via-[#ff4d00]/25 to-transparent blur-md" />
          </div>
        )}

        {/* AR SCANNER HUD OVERLAY */}
        <div className="absolute inset-0 pointer-events-none p-3.5 sm:p-6 flex flex-col justify-between z-20">
          {/* Top HUD Stats */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] sm:text-[11px] text-white tracking-widest uppercase">
                {cameraActive ? 'Spatial Pass-Through' : 'Holo-Studio'}
              </span>
              <span className="text-[10px] font-mono text-zinc-400 tabular-nums">
                ROT [{cardRotation.x.toFixed(0)}°, {cardRotation.y.toFixed(0)}°]
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 pointer-events-auto max-w-full">
              {/* Color Scheme Switcher */}
              <div className="flex flex-wrap items-center gap-1 bg-[#0c0c10]/90 backdrop-blur-md p-1 rounded-full border border-white/10 text-[10px] font-mono max-w-full">
                {(['vermilion', 'amber', 'cyan', 'matrix'] as const).map(style => (
                  <button
                    key={style}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setHoloStyle(style);
                    }}
                    className={`px-2 sm:px-2.5 py-1 rounded-full uppercase font-semibold transition cursor-pointer ${
                      holoStyle === style
                        ? 'bg-[#ff4d00] text-white'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    {style}
                  </button>
                ))}
              </div>

              {/* Reset Tilt */}
              <button
                type="button"
                onClick={() => setCardRotation({ x: 8, y: -12 })}
                className="p-2 rounded-full bg-[#0c0c10]/90 hover:bg-white/[0.1] text-zinc-300 border border-white/10 text-xs font-mono cursor-pointer shrink-0"
                title="Reset Card Angle"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* AR Target Reticle Corners */}
          <div className="absolute inset-8 border border-white/[0.08] pointer-events-none rounded-2xl flex flex-col justify-between">
            <div className="flex justify-between p-2 text-white/30 font-mono text-[9px]">
              <span>┌ AR-TRACK // 001</span>
              <span>AR-LOCK // WCAG-AAA ┐</span>
            </div>
            {/* Center Crosshairs */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center opacity-20">
              <Crosshair className="w-16 h-16 text-[#ff4d00] animate-spin" style={{ animationDuration: '28s' }} />
            </div>
            <div className="flex justify-between p-2 text-white/30 font-mono text-[9px]">
              <span>└ MONOGRAM-STAMP: JC</span>
              <span>25+ YRS MASTERY ┘</span>
            </div>
          </div>

          {/* Bottom HUD Controller */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pointer-events-auto">
            <div className="flex items-center gap-2 text-[11px] text-zinc-300 font-mono bg-[#0c0c10]/90 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/10">
              <span className="text-[#ff4d00]">TOUCH &amp; DRAG</span>
              <span className="text-zinc-600">|</span>
              <span>GYRO TILT SUPPORTED</span>
            </div>

            {/* Voice Pitch Speed & Visualizer */}
            {isPitchPlaying && (
              <div className="flex items-center gap-2 bg-[#0c0c10]/95 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-[#ff4d00]/40 text-xs text-white font-mono animate-in fade-in">
                <Volume2 className="w-3.5 h-3.5 text-[#ff4d00]" />
                <span>NARRATING EXECUTIVE SUMMARY</span>
                <div className="flex items-center gap-1 ml-2">
                  {[1.0, 1.15, 1.25, 1.5].map(speed => (
                    <button
                      key={speed}
                      type="button"
                      onClick={() => handleSpeedChange(speed)}
                      className={`px-2 py-0.5 rounded-full text-[10px] cursor-pointer ${
                        pitchSpeed === speed ? 'bg-[#ff4d00] text-white font-bold' : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      {speed}x
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 4. THE 3D HOLOGRAPHIC AUGMENTED REALITY CV CARD */}
        <div
          className="relative z-10 w-[92%] sm:w-[480px] md:w-[540px] transition-transform duration-100 ease-out cursor-grab active:cursor-grabbing my-14"
          style={{
            transform: `rotateX(${cardRotation.x}deg) rotateY(${cardRotation.y}deg)`,
            transformStyle: 'preserve-3d',
          }}
        >
          {/* LAYER 1: BASE SUBSTRATE (ARCHITECTURAL GLASS) */}
          <div
            className={`w-full rounded-3xl p-6 sm:p-8 backdrop-blur-2xl border transition-all duration-500 ${theme.border} ${theme.glow} ${
              cameraActive ? 'bg-[#070709]/90' : 'bg-[#0c0c10]/95'
            }`}
            style={{
              transform: isExploded ? 'translateZ(-50px)' : 'translateZ(0px)',
              boxShadow: '0 25px 60px -15px rgba(0,0,0,0.85)',
            }}
          >
            {/* Subtle Scanline Grid */}
            <div
              className="absolute inset-0 rounded-3xl opacity-15 pointer-events-none overflow-hidden"
              style={{
                backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(255,255,255,0.05) 3px, rgba(255,255,255,0.05) 6px)',
              }}
            />

            {/* Header: Exact Logo Monogram & Name */}
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-5 relative z-10">
              <div className="flex items-center gap-3.5">
                {/* Monogram Logo Container */}
                <div className="w-14 h-16 sm:w-16 sm:h-20 shrink-0 flex items-center justify-center p-1 bg-[#070709] rounded-2xl border border-white/10">
                  <img
                    src="./image.png?v=3"
                    alt="JC Logo"
                    className="w-full h-full object-contain"
                    referrerPolicy="no-referrer"
                  />
                </div>

                <div>
                  <div className={`inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.14em] ${theme.textAccent} mb-1`}>
                    <ShieldCheck className="w-3 h-3" />
                    WCAG 2.2 AAA Accredited
                  </div>
                  <h3 className="font-architectural-display text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                    {CREATOR_PROFILE.name}
                  </h3>
                  <p className="text-xs text-zinc-300 font-medium">
                    Senior Graphic &amp; Digital Designer
                  </p>
                  <p className="text-[11px] text-zinc-400 font-mono mt-0.5">
                    Accessibility &amp; Motion Specialist · 25+ Yrs
                  </p>
                </div>
              </div>

              {/* AR Reference Stamp */}
              <div className="flex flex-col items-end gap-1 shrink-0">
                <span className={`font-mono text-[9px] uppercase tracking-wider ${theme.textAccent}`}>
                  AR Locked
                </span>
                <span className="font-mono text-[9px] text-zinc-500">
                  REF: JC-2026
                </span>
              </div>
            </div>

            {/* Verified Career Timeline Orbitals (Interactive Nodes) */}
            <div className="py-4 border-b border-white/10 relative z-10">
              <div className="flex items-center justify-between mb-2.5">
                <span className={`text-[10px] font-mono uppercase tracking-[0.14em] ${theme.textAccent} flex items-center gap-1.5`}>
                  <Briefcase className="w-3 h-3" />
                  Interactive Career Nodes
                </span>
                <span className="text-[9px] font-mono text-zinc-500">
                  5 Milestones
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {careerNodes.map(node => {
                  const isCurrent = activeNode === node.id;
                  const Icon = node.icon;
                  return (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setActiveNode(node.id);
                      }}
                      className={`p-2.5 rounded-xl text-left transition flex flex-col justify-between border relative overflow-hidden cursor-pointer ${
                        isCurrent
                          ? `${theme.bgAccent} ${theme.border} text-white`
                          : 'bg-[#08080b] border-white/[0.08] text-zinc-400 hover:text-white hover:border-white/25'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <Icon className={`w-3.5 h-3.5 ${isCurrent ? theme.textAccent : 'text-zinc-500'}`} />
                        <span className="text-[9px] font-mono text-zinc-400">{node.years.split('–')[0]}</span>
                      </div>
                      <div className="text-[11px] font-bold truncate text-white">
                        {node.title}
                      </div>
                      <div className="text-[9px] text-zinc-400 truncate">
                        {node.role}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Core Competencies Quick Matrix */}
            <div className="pt-4 relative z-10">
              <span className={`text-[10px] font-mono uppercase tracking-[0.14em] ${theme.textAccent} mb-2 block flex items-center gap-1.5`}>
                <Sparkles className="w-3 h-3" />
                Verified Competency Pillars
              </span>
              <p className="text-[11px] font-mono text-zinc-300 leading-relaxed">
                WCAG 2.2 AAA Accessibility · Augmented Reality (Blippar / WebXR) · Motion Graphics (After Effects) · Editorial &amp; Publication Direction · Brand Architecture · Spatial WebGL
              </p>
            </div>

            {/* Direct Contact Bar */}
            <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between text-[11px] text-zinc-400 font-mono relative z-10">
              <span>LON // 07886 00 64 69</span>
              <a
                href="mailto:info@jonnycoke.com"
                className={`${theme.textAccent} hover:underline`}
              >
                info@jonnycoke.com
              </a>
            </div>
          </div>

          {/* LAYER 2: EXPLODED FLOATING HOLO-INSPECTION BEACON (Z-DEPTH +60px) */}
          {selectedNodeData && (
            <div
              className={`mt-4 rounded-2xl p-4 backdrop-blur-xl border ${theme.border} bg-[#0c0c10]/95 shadow-2xl transition-all duration-500`}
              style={{
                transform: isExploded ? 'translateZ(75px)' : 'translateZ(25px)',
              }}
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-mono uppercase tracking-wider ${theme.textAccent}`}>
                      Spatial Detail Node
                    </span>
                    <span className="text-[10px] font-mono text-zinc-400">
                      · {selectedNodeData.years}
                    </span>
                  </div>
                  <h4 className="font-architectural-display text-sm font-bold text-white mt-0.5">
                    {selectedNodeData.title} — {selectedNodeData.role}
                  </h4>
                </div>
                {onSelectProject && (
                  <button
                    type="button"
                    onClick={() => onSelectProject(selectedNodeData.projectId)}
                    className="px-3 py-1.5 rounded-full bg-white hover:bg-[#ff4d00] text-[#0a0a0b] hover:text-white text-[10px] font-semibold transition flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    <span>Case Study</span>
                    <ChevronRight className="w-3 h-3" />
                  </button>
                )}
              </div>
              <p className="text-xs text-zinc-300 leading-relaxed mb-2.5">
                {selectedNodeData.highlight}
              </p>
              <div className="p-2.5 rounded-xl bg-[#070709] border border-white/10 text-[10px] font-mono text-zinc-300 flex items-center gap-2">
                <CheckCircle2 className={`w-3.5 h-3.5 ${theme.textAccent} shrink-0`} />
                <span>{selectedNodeData.metrics}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 5. AR TARGET MARKER MODAL (FOR PHYSICAL SCANNING) */}
      {showMarkerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in">
          <div className="w-full max-w-md bg-[#0c0c10] border border-white/15 rounded-3xl p-6 shadow-2xl relative">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <QrCode className="w-5 h-5 text-[#ff4d00]" />
                <h3 className="font-architectural-display text-base font-bold text-white">
                  Official AR Target Marker Card
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowMarkerModal(false)}
                className="p-1.5 rounded-full hover:bg-white/10 text-zinc-400 hover:text-white cursor-pointer"
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <div className="py-4 text-center flex flex-col items-center">
              <p className="text-xs text-zinc-300 mb-3 max-w-sm">
                Point your phone camera at the QR code to open the live AR portfolio, or use the optical marker for camera target locking.
              </p>

              {/* Target Dual Presentation: Logo Marker & Live Scannable QR Code */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
                {/* 1. Official Optical Marker Card */}
                <div className="bg-white p-3.5 rounded-2xl border-2 border-neutral-900 shadow-xl flex flex-col items-center justify-between relative min-h-[240px]">
                  {/* Target Corners */}
                  <div className="absolute top-2 left-2 w-5 h-5 border-t-4 border-l-4 border-black" />
                  <div className="absolute top-2 right-2 w-5 h-5 border-t-4 border-r-4 border-black" />
                  <div className="absolute bottom-2 left-2 w-5 h-5 border-b-4 border-l-4 border-black" />
                  <div className="absolute bottom-2 right-2 w-5 h-5 border-b-4 border-r-4 border-black" />

                  <div className="text-[9px] font-mono font-bold tracking-widest text-black uppercase mt-1">
                    OPTICAL AR TARGET
                  </div>

                  <div className="w-20 h-24 flex items-center justify-center my-auto">
                    <img
                      src="./image.png?v=3"
                      alt="JC Logo Optical AR Target"
                      className="w-full h-full object-contain"
                    />
                  </div>

                  <div className="text-[8px] font-mono text-neutral-800 tracking-tighter mb-1">
                    WCAG 2.2 AAA · SPATIAL CV
                  </div>
                </div>

                {/* 2. Real Scannable QR Code */}
                <div className="bg-white p-3.5 rounded-2xl border-2 border-neutral-900 shadow-xl flex flex-col items-center justify-between relative min-h-[240px]">
                  <div className="text-[9px] font-mono font-bold tracking-widest text-black uppercase mt-1">
                    SMARTPHONE SCANNABLE QR
                  </div>

                  <div className="w-24 h-24 flex items-center justify-center my-auto p-1 relative">
                    {markerQrUrl ? (
                      <img
                        src={markerQrUrl}
                        alt="Scannable QR Code"
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <QrCode className="w-16 h-16 text-black" />
                    )}
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="w-4 h-4 rounded-full bg-[#070709] border border-[#ff4d00] flex items-center justify-center p-0.5 shadow">
                        <img src="./image.png?v=3" alt="" className="w-full h-full object-contain" />
                      </div>
                    </div>
                  </div>

                  <div className="text-[8px] font-mono text-neutral-800 tracking-tighter mb-1">
                    SCAN TO LAUNCH MOBILE AR
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 pt-3 border-t border-white/10">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded-full text-xs font-semibold bg-white hover:bg-[#ff4d00] text-[#0a0a0b] hover:text-white transition flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print Targets
                </button>
                {markerQrUrl && (
                  <a
                    href={markerQrUrl}
                    download="jonny_coke_ar_qr.png"
                    className="px-3.5 py-2 rounded-full text-xs font-semibold bg-[#08080b] hover:bg-white/[0.08] text-zinc-200 border border-white/15 transition flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5 text-[#ff4d00]" />
                    Save QR PNG
                  </a>
                )}
              </div>
              <button
                type="button"
                onClick={() => setShowMarkerModal(false)}
                className="px-4 py-2 rounded-full text-xs font-semibold bg-[#08080b] hover:bg-white/[0.08] text-zinc-300 border border-white/10 transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
