import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { isSoftwareWebGL } from '../utils/webglUtils';
import {
  bakeAllSculptureShapes,
  ConcreteSculptureForm,
  SCULPTURE_CYCLE_ORDER,
  SculptureFormMode,
  SEGMENT_COUNT,
} from './wireframeShapes';

export type { SculptureFormMode, ConcreteSculptureForm } from './wireframeShapes';
export { SCULPTURE_CYCLE_ORDER, SCULPTURE_LABELS } from './wireframeShapes';

interface GenerativeWireframeSculptureProps {
  mode: SculptureFormMode;
  scrollProgress: number;
  reducedMotion?: boolean;
  theme?: 'light' | 'dark';
  className?: string;
  onActiveFormChange?: (form: ConcreteSculptureForm) => void;
}

const _dummy = new THREE.Object3D();

export const GenerativeWireframeSculpture: React.FC<GenerativeWireframeSculptureProps> = ({
  mode,
  scrollProgress,
  reducedMotion = false,
  theme = 'light',
  className = '',
  onActiveFormChange,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const modeRef = useRef<SculptureFormMode>(mode);
  const scrollRef = useRef<number>(scrollProgress);
  const onActiveFormChangeRef = useRef(onActiveFormChange);
  const pointerRef = useRef<{ x: number; y: number; active: boolean; impulse: number }>({
    x: 0,
    y: 0,
    active: false,
    impulse: 0,
  });
  const modeSwitchSignalRef = useRef<number>(0);
  const kickTickRef = useRef<(() => void) | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState<boolean>(false);

  useEffect(() => {
    onActiveFormChangeRef.current = onActiveFormChange;
  }, [onActiveFormChange]);

  useEffect(() => {
    modeRef.current = mode;
    modeSwitchSignalRef.current += 1;
    pointerRef.current.impulse = 1.0;
    kickTickRef.current?.();
  }, [mode]);

  useEffect(() => {
    scrollRef.current = scrollProgress;
  }, [scrollProgress]);

  useEffect(() => {
    if (reducedMotion) return;
    const container = containerRef.current;
    if (!container) return;

    const isSoftwareGl = isSoftwareWebGL();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'default',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.5));

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    container.innerHTML = '';
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      40,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      100
    );
    camera.position.set(0, 0.04, 6.2);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Pre-bake all 6 iconic morphable wireframe shapes (Logo, Skull, Paintbrush, Mouse, QWERTY, Rollerskate)
    const bakedShapes = bakeAllSculptureShapes(theme === 'dark' ? 'dark' : 'light');

    const initialForm: ConcreteSculptureForm =
      modeRef.current === 'auto' ? SCULPTURE_CYCLE_ORDER[0] : modeRef.current;

    const floatCount = SEGMENT_COUNT * 6;
    const livePositions = new Float32Array(bakedShapes[initialForm].positions);
    const liveColors = new Float32Array(bakedShapes[initialForm].colors);
    const fromPositions = new Float32Array(bakedShapes[initialForm].positions);
    const fromColors = new Float32Array(bakedShapes[initialForm].colors);

    const morphGeom = new THREE.BufferGeometry();
    morphGeom.setAttribute('position', new THREE.BufferAttribute(livePositions, 3));
    morphGeom.setAttribute('color', new THREE.BufferAttribute(liveColors, 3));

    const morphMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: theme === 'dark' ? 0.94 : 0.88,
    });
    const morphLines = new THREE.LineSegments(morphGeom, morphMat);
    rootGroup.add(morphLines);

    // Subtle Secondary Orbital Reference Cage & Golden-Ratio Rings
    const ringGeom1 = new THREE.TorusGeometry(2.38, 0.0045, 6, 108);
    const ringMat1 = new THREE.MeshBasicMaterial({
      color: 0xff4d00,
      transparent: true,
      opacity: theme === 'dark' ? 0.34 : 0.24,
    });
    const ringMesh1 = new THREE.Mesh(ringGeom1, ringMat1);
    ringMesh1.rotation.set(Math.PI * 0.34, 0.28, 0.14);
    rootGroup.add(ringMesh1);

    const ringGeom2 = new THREE.TorusGeometry(2.68, 0.0032, 6, 108);
    const ringMat2 = new THREE.MeshBasicMaterial({
      color: theme === 'dark' ? 0xa855f7 : 0x6b2194,
      transparent: true,
      opacity: theme === 'dark' ? 0.26 : 0.20,
    });
    const ringMesh2 = new THREE.Mesh(ringGeom2, ringMat2);
    ringMesh2.rotation.set(-Math.PI * 0.26, -0.42, 0.08);
    rootGroup.add(ringMesh2);

    // Instanced Structural Junction Nodes locked onto morphing segments
    const nodeSampleIndices = bakedShapes[initialForm].nodeIndices;
    const nodeGeom = new THREE.OctahedronGeometry(0.022, 0);
    const nodeMat = new THREE.MeshBasicMaterial({
      color: theme === 'dark' ? 0xff6b2b : 0xff4d00,
      transparent: true,
      opacity: 0.9,
    });
    const nodeInstances = new THREE.InstancedMesh(nodeGeom, nodeMat, nodeSampleIndices.length);
    nodeInstances.frustumCulled = false;
    rootGroup.add(nodeInstances);

    // Synchronized Luminous Micro-Particle Aura drifting smoothly during morphs
    const auraCount = 96;
    const auraPositions = new Float32Array(auraCount * 3);
    const auraGeom = new THREE.BufferGeometry();
    auraGeom.setAttribute('position', new THREE.BufferAttribute(auraPositions, 3));
    const auraMat = new THREE.PointsMaterial({
      color: theme === 'dark' ? 0xd946ef : 0xd61426,
      size: 0.036,
      transparent: true,
      opacity: theme === 'dark' ? 0.72 : 0.56,
      sizeAttenuation: true,
    });
    const auraPoints = new THREE.Points(auraGeom, auraMat);
    auraPoints.frustumCulled = false;
    rootGroup.add(auraPoints);

    const updateSize = () => {
      if (!container) return;
      const width = Math.max(1, container.clientWidth);
      const height = Math.max(1, container.clientHeight);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };
    updateSize();

    const resizeObserver = new ResizeObserver(() => updateSize());
    resizeObserver.observe(container);

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointerRef.current.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointerRef.current.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      pointerRef.current.active = true;
    };

    const onPointerLeave = () => {
      pointerRef.current.active = false;
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglUnavailable(true);
    };

    const onContextRestored = () => {
      setWebglUnavailable(false);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    container.addEventListener('pointerleave', onPointerLeave);
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    let frameId = 0;
    let disposed = false;
    let isInViewport = true;
    const clock = new THREE.Clock();

    const intersectionObserver = new IntersectionObserver(
      entries => {
        const entry = entries[0];
        if (!entry) return;
        const visible = entry.isIntersecting;
        const wasVisible = isInViewport;
        isInViewport = visible;
        if (visible && !wasVisible && !disposed && !document.hidden) {
          kickTickRef.current?.();
        }
      },
      { threshold: 0.02 }
    );
    intersectionObserver.observe(container);

    const onVisibilityChange = () => {
      if (!document.hidden && isInViewport && !disposed) {
        kickTickRef.current?.();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    // Pre-allocate deterministic spatially coherent cluster-shatter physics (zero per-frame GC allocations)
    const CLUSTER_SIZE = 14;
    const CLUSTER_COUNT = Math.ceil(SEGMENT_COUNT / CLUSTER_SIZE);

    const clusterDir = new Float32Array(CLUSTER_COUNT * 3);
    const clusterAxis = new Float32Array(CLUSTER_COUNT * 3);
    const clusterParams = new Float32Array(CLUSTER_COUNT * 3); // [blastDist, spinRadians, stagger]
    const clusterFromPivot = new Float32Array(CLUSTER_COUNT * 3);
    const clusterToPivot = new Float32Array(CLUSTER_COUNT * 3);
    const shardMicroScatter = new Float32Array(SEGMENT_COUNT * 3);

    const pseudoRand = (seed: number) => {
      const s = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
      return s - Math.floor(s);
    };

    for (let c = 0; c < CLUSTER_COUNT; c++) {
      const u1 = pseudoRand(c * 3 + 1) * 2 - 1;
      const a1 = pseudoRand(c * 3 + 2) * Math.PI * 2;
      const r1 = Math.sqrt(Math.max(0, 1 - u1 * u1));
      clusterAxis[c * 3] = Math.cos(a1) * r1;
      clusterAxis[c * 3 + 1] = u1;
      clusterAxis[c * 3 + 2] = Math.sin(a1) * r1;

      const u2 = pseudoRand(c * 5 + 7) * 2 - 1;
      const a2 = pseudoRand(c * 5 + 11) * Math.PI * 2;
      const r2 = Math.sqrt(Math.max(0, 1 - u2 * u2));
      clusterDir[c * 3] = Math.cos(a2) * r2;
      clusterDir[c * 3 + 1] = u2;
      clusterDir[c * 3 + 2] = Math.sin(a2) * r2;

      // Tuned blast radius so shattered wireframe chunks fill the stage inside the orbital rings cleanly
      const blastDist = 0.48 + pseudoRand(c * 7 + 13) * 0.84;
      const spinSign = pseudoRand(c * 11 + 17) > 0.5 ? 1 : -1;
      const spinRad = spinSign * (1.8 + pseudoRand(c * 13 + 19) * 2.6);
      const stagger = pseudoRand(c * 17 + 23) * 0.16;
      clusterParams[c * 3] = blastDist;
      clusterParams[c * 3 + 1] = spinRad;
      clusterParams[c * 3 + 2] = stagger;
    }

    for (let i = 0; i < SEGMENT_COUNT; i++) {
      shardMicroScatter[i * 3] = (pseudoRand(i * 19 + 3) - 0.5) * 0.18;
      shardMicroScatter[i * 3 + 1] = (pseudoRand(i * 23 + 5) - 0.5) * 0.18;
      shardMicroScatter[i * 3 + 2] = (pseudoRand(i * 29 + 7) - 0.5) * 0.18;
    }

    // Morph state machine (driven by real wall-clock timestamps so software/throttled GPUs never stall mid-morph)
    let activeTarget: ConcreteSculptureForm = initialForm;
    let lastReportedForm: ConcreteSculptureForm = initialForm;
    onActiveFormChangeRef.current?.(initialForm);

    const HOLD_DURATION_MS = 2800;
    const AUTO_MORPH_DURATION_MS = 2200;
    const MANUAL_MORPH_DURATION_MS = 1850;

    let morphStartMs = performance.now() - MANUAL_MORPH_DURATION_MS;
    let morphDurationMs = MANUAL_MORPH_DURATION_MS;
    let morphProgress = 1; // 1 = settled on activeTarget
    let holdStartMs = performance.now();
    let cycleIdx = Math.max(0, SCULPTURE_CYCLE_ORDER.indexOf(initialForm));
    let seenSwitchSignal = modeSwitchSignalRef.current;

    const beginMorphTo = (nextTarget: ConcreteSculptureForm, durationMs: number, nowMs: number) => {
      fromPositions.set(livePositions);
      fromColors.set(liveColors);

      const toPos = bakedShapes[nextTarget].positions;

      // Compute spatial pivot and outward fracture blast vector per wireframe cluster
      for (let c = 0; c < CLUSTER_COUNT; c++) {
        const startIdx = c * CLUSTER_SIZE;
        const endIdx = Math.min(SEGMENT_COUNT, startIdx + CLUSTER_SIZE);
        const count = Math.max(1, endIdx - startIdx);

        let fmx = 0, fmy = 0, fmz = 0;
        let tmx = 0, tmy = 0, tmz = 0;
        for (let i = startIdx; i < endIdx; i++) {
          const pOff = i * 6;
          fmx += (fromPositions[pOff] + fromPositions[pOff + 3]) * 0.5;
          fmy += (fromPositions[pOff + 1] + fromPositions[pOff + 4]) * 0.5;
          fmz += (fromPositions[pOff + 2] + fromPositions[pOff + 5]) * 0.5;

          tmx += (toPos[pOff] + toPos[pOff + 3]) * 0.5;
          tmy += (toPos[pOff + 1] + toPos[pOff + 4]) * 0.5;
          tmz += (toPos[pOff + 2] + toPos[pOff + 5]) * 0.5;
        }
        fmx /= count; fmy /= count; fmz /= count;
        tmx /= count; tmy /= count; tmz /= count;

        const cOff = c * 3;
        clusterFromPivot[cOff] = fmx;
        clusterFromPivot[cOff + 1] = fmy;
        clusterFromPivot[cOff + 2] = fmz;

        clusterToPivot[cOff] = tmx;
        clusterToPivot[cOff + 1] = tmy;
        clusterToPivot[cOff + 2] = tmz;

        const jx = pseudoRand(c * 31 + nowMs * 0.001) * 2 - 1;
        const jy = pseudoRand(c * 37 + nowMs * 0.001) * 2 - 1;
        const jz = pseudoRand(c * 41 + nowMs * 0.001) * 2 - 1;
        const vx = fmx * 1.15 + jx * 0.45;
        const vy = fmy * 1.15 + jy * 0.45;
        const vz = fmz * 1.15 + jz * 0.45;
        const len = Math.hypot(vx, vy, vz) || 1;
        clusterDir[cOff] = vx / len;
        clusterDir[cOff + 1] = vy / len;
        clusterDir[cOff + 2] = vz / len;
      }

      activeTarget = nextTarget;
      morphStartMs = nowMs;
      morphDurationMs = durationMs;
      morphProgress = 0;
      if (lastReportedForm !== nextTarget) {
        lastReportedForm = nextTarget;
        onActiveFormChangeRef.current?.(nextTarget);
      }
    };

    let smoothRx = 0.14;
    let smoothRy = -0.22;
    let smoothPosX = 0;
    let smoothPosY = 0;
    let smoothScale = 1;
    let pendingDraw = false;

    function afterDraw(cb: () => void) {
      if (disposed) return;
      frameId = window.setTimeout(cb, 85);
    }

    function tick() {
      if (disposed || !isInViewport || document.hidden) {
        pendingDraw = false;
        return;
      }
      pendingDraw = false;
      const nowMs = performance.now();
      const rawDelta = clock.getDelta();
      const delta = Math.min(0.06, rawDelta);
      const elapsed = clock.getElapsedTime();

      // Detect user mode change
      if (seenSwitchSignal !== modeSwitchSignalRef.current) {
        seenSwitchSignal = modeSwitchSignalRef.current;
        const requested = modeRef.current;
        if (requested !== 'auto' && requested !== activeTarget) {
          cycleIdx = Math.max(0, SCULPTURE_CYCLE_ORDER.indexOf(requested));
          beginMorphTo(requested, MANUAL_MORPH_DURATION_MS, nowMs);
          holdStartMs = nowMs;
        } else if (requested === 'auto') {
          // Kick straight into advancing soon on cycle resume
          holdStartMs = nowMs - HOLD_DURATION_MS * 0.72;
        }
      }

      // Advance morph or auto-cycle hold using wall-clock performance.now()
      if (morphProgress < 1) {
        morphProgress = Math.min(1, (nowMs - morphStartMs) / Math.max(1, morphDurationMs));
        if (morphProgress >= 1) {
          holdStartMs = nowMs;
        }
      } else if (modeRef.current === 'auto') {
        if (nowMs - holdStartMs >= HOLD_DURATION_MS) {
          cycleIdx = (cycleIdx + 1) % SCULPTURE_CYCLE_ORDER.length;
          beginMorphTo(SCULPTURE_CYCLE_ORDER[cycleIdx], AUTO_MORPH_DURATION_MS, nowMs);
        }
      }

      pointerRef.current.impulse = THREE.MathUtils.damp(pointerRef.current.impulse, 0, 3.2, delta);

      const targetShape = bakedShapes[activeTarget];
      const toPositions = targetShape.positions;
      const toColors = targetShape.colors;

      const posAttr = morphGeom.attributes.position as THREE.BufferAttribute;
      const colAttr = morphGeom.attributes.color as THREE.BufferAttribute;

      const px = pointerRef.current.active ? pointerRef.current.x : Math.sin(elapsed * 0.32) * 0.25;
      const py = pointerRef.current.active ? pointerRef.current.y : Math.cos(elapsed * 0.26) * 0.18;

      const isMorphing = morphProgress < 1;
      const glowTargetR = theme === 'dark' ? 1.0 : 0.96;
      const glowTargetG = theme === 'dark' ? 0.76 : 0.24;
      const glowTargetB = theme === 'dark' ? 0.36 : 0.02;

      for (let i = 0; i < SEGMENT_COUNT; i++) {
        const pOffset = i * 6;
        const cIdx = Math.floor(i / CLUSTER_SIZE);
        const cOff = cIdx * 3;
        let morphBlend = 1;
        let explodeEnv = 0;

        if (isMorphing) {
          const stagger = clusterParams[cOff + 2]; // 0 .. 0.16
          const local = THREE.MathUtils.clamp(morphProgress * 1.16 - stagger, 0, 1);

          // Phase 1 (0 -> 0.44): outgoing wireframe cracks open & shards blast outward while tumbling
          // Phase 2 (0.44 -> 1.0): shards pull back together & lock into the new item
          if (local < 0.44) {
            const p1 = local / 0.44;
            explodeEnv = Math.pow(Math.sin(p1 * Math.PI * 0.5), 0.72);
            morphBlend = p1 * p1 * 0.10;
          } else {
            const p2 = (local - 0.44) / 0.56;
            const s2 = p2 * p2 * p2 * (p2 * (p2 * 6 - 15) + 10);
            explodeEnv = 1 - s2;
            const b2 = THREE.MathUtils.clamp((local - 0.36) / 0.56, 0, 1);
            const sb2 = b2 * b2 * (3 - 2 * b2);
            morphBlend = 0.10 + sb2 * 0.90;
          }
        }

        const axLerp = fromPositions[pOffset] + (toPositions[pOffset] - fromPositions[pOffset]) * morphBlend;
        const ayLerp = fromPositions[pOffset + 1] + (toPositions[pOffset + 1] - fromPositions[pOffset + 1]) * morphBlend;
        const azLerp = fromPositions[pOffset + 2] + (toPositions[pOffset + 2] - fromPositions[pOffset + 2]) * morphBlend;

        const bxLerp = fromPositions[pOffset + 3] + (toPositions[pOffset + 3] - fromPositions[pOffset + 3]) * morphBlend;
        const byLerp = fromPositions[pOffset + 4] + (toPositions[pOffset + 4] - fromPositions[pOffset + 4]) * morphBlend;
        const bzLerp = fromPositions[pOffset + 5] + (toPositions[pOffset + 5] - fromPositions[pOffset + 5]) * morphBlend;

        let axOut = axLerp;
        let ayOut = ayLerp;
        let azOut = azLerp;
        let bxOut = bxLerp;
        let byOut = byLerp;
        let bzOut = bzLerp;

        if (explodeEnv > 0.0005) {
          // Rotate both endpoints around their cluster pivot so broken wireframe fragments stay cohesive
          const pmx = clusterFromPivot[cOff] + (clusterToPivot[cOff] - clusterFromPivot[cOff]) * morphBlend;
          const pmy = clusterFromPivot[cOff + 1] + (clusterToPivot[cOff + 1] - clusterFromPivot[cOff + 1]) * morphBlend;
          const pmz = clusterFromPivot[cOff + 2] + (clusterToPivot[cOff + 2] - clusterFromPivot[cOff + 2]) * morphBlend;

          const angle = explodeEnv * clusterParams[cOff + 1];
          const cosA = Math.cos(angle);
          const sinA = Math.sin(angle);
          const kx = clusterAxis[cOff];
          const ky = clusterAxis[cOff + 1];
          const kz = clusterAxis[cOff + 2];

          const blast = explodeEnv * clusterParams[cOff];
          const mOff = i * 3;
          const dx = clusterDir[cOff] * blast + shardMicroScatter[mOff] * explodeEnv;
          const dy = clusterDir[cOff + 1] * blast + shardMicroScatter[mOff + 1] * explodeEnv;
          const dz = clusterDir[cOff + 2] * blast + shardMicroScatter[mOff + 2] * explodeEnv;
          const cxVortex = -dz * 0.22 * explodeEnv;
          const czVortex = dx * 0.22 * explodeEnv;

          const destPivotX = pmx + dx + cxVortex;
          const destPivotY = pmy + dy;
          const destPivotZ = pmz + dz + czVortex;

          // Transform endpoint A relative to cluster pivot
          const vax = axLerp - pmx;
          const vay = ayLerp - pmy;
          const vaz = azLerp - pmz;
          const kDotA = kx * vax + ky * vay + kz * vaz;
          const cax = ky * vaz - kz * vay;
          const cay = kz * vax - kx * vaz;
          const caz = kx * vay - ky * vax;
          axOut = destPivotX + vax * cosA + cax * sinA + kx * kDotA * (1 - cosA);
          ayOut = destPivotY + vay * cosA + cay * sinA + ky * kDotA * (1 - cosA);
          azOut = destPivotZ + vaz * cosA + caz * sinA + kz * kDotA * (1 - cosA);

          // Transform endpoint B relative to cluster pivot
          const vbx = bxLerp - pmx;
          const vby = byLerp - pmy;
          const vbz = bzLerp - pmz;
          const kDotB = kx * vbx + ky * vby + kz * vbz;
          const cbx = ky * vbz - kz * vby;
          const cby = kz * vbx - kx * vbz;
          const cbz = kx * vby - ky * vbx;
          bxOut = destPivotX + vbx * cosA + cbx * sinA + kx * kDotB * (1 - cosA);
          byOut = destPivotY + vby * cosA + cby * sinA + ky * kDotB * (1 - cosA);
          bzOut = destPivotZ + vbz * cosA + cbz * sinA + kz * kDotB * (1 - cosA);
        }

        // Gentle pointer-reactive breath when settled (kept minimal so CAD wireframes stay sharp)
        const rippleAmp = isMorphing ? 0.010 : 0.007;
        const rippleA = 1 + Math.sin(axOut * 1.6 + px * 1.9 - elapsed * 1.0) * rippleAmp;
        const rippleB = 1 + Math.sin(bxOut * 1.6 + px * 1.9 - elapsed * 1.0) * rippleAmp;

        livePositions[pOffset] = axOut * rippleA;
        livePositions[pOffset + 1] = ayOut * rippleA;
        livePositions[pOffset + 2] = azOut * rippleA;

        livePositions[pOffset + 3] = bxOut * rippleB;
        livePositions[pOffset + 4] = byOut * rippleB;
        livePositions[pOffset + 5] = bzOut * rippleB;

        if (isMorphing) {
          const waveGlow = explodeEnv * 0.45;
          for (let c = 0; c < 6; c++) {
            const baseCol =
              fromColors[pOffset + c] + (toColors[pOffset + c] - fromColors[pOffset + c]) * morphBlend;
            const targetGlow = c % 3 === 0 ? glowTargetR : c % 3 === 1 ? glowTargetG : glowTargetB;
            liveColors[pOffset + c] = baseCol + (targetGlow - baseCol) * waveGlow;
          }
        } else {
          for (let c = 0; c < 6; c++) {
            liveColors[pOffset + c] = toColors[pOffset + c];
          }
        }
      }

      // Unused guard for floatCount lint clarity
      if (floatCount > 0) {
        posAttr.needsUpdate = true;
        colAttr.needsUpdate = true;
      }

      // Sync instanced structural nodes to live segment midpoints (so nodes blast & re-converge with shards)
      for (let i = 0; i < nodeSampleIndices.length; i++) {
        const segIdx = nodeSampleIndices[i];
        const pOff = segIdx * 6;
        _dummy.position.set(
          (livePositions[pOff] + livePositions[pOff + 3]) * 0.5,
          (livePositions[pOff + 1] + livePositions[pOff + 4]) * 0.5,
          (livePositions[pOff + 2] + livePositions[pOff + 5]) * 0.5
        );
        const pulseScale = 0.72 + 0.34 * Math.sin(elapsed * 2.1 + i * 0.65);
        _dummy.scale.setScalar(pulseScale);
        _dummy.updateMatrix();
        nodeInstances.setMatrixAt(i, _dummy.matrix);
      }
      nodeInstances.instanceMatrix.needsUpdate = true;

      // Sync floating micro-particle aura dispersing outward cleanly during the breakup blast
      const globalExplode = isMorphing ? Math.sin(morphProgress * Math.PI) : 0;
      const auraAttr = auraGeom.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < auraCount; i++) {
        const segIdx = Math.floor((i * SEGMENT_COUNT) / auraCount);
        const pOff = segIdx * 6;
        const drift = 0.04 + globalExplode * 0.45;
        const ang = elapsed * 1.8 + i * 0.9;
        auraPositions[i * 3] = livePositions[pOff] + Math.cos(ang) * drift;
        auraPositions[i * 3 + 1] = livePositions[pOff + 1] + Math.sin(ang * 0.8) * drift;
        auraPositions[i * 3 + 2] = livePositions[pOff + 2] + Math.sin(ang) * drift;
      }
      auraAttr.needsUpdate = true;

      // Smooth damped camera-facing sculptural tilt + gentle turntable sway + shockwave ring pulse
      const scroll = scrollRef.current;
      const idleOrbit = Math.sin(elapsed * 0.42) * 0.36;
      const targetRx = 0.1 + py * 0.28 + scroll * 0.45;
      const targetRy = idleOrbit + px * 0.42 + scroll * 1.2;
      const targetPosX = px * 0.16;
      const targetPosY = -py * 0.1 - scroll * 0.38;
      const targetScale = 1 + pointerRef.current.impulse * 0.045 - Math.min(0.16, scroll * 0.22);

      smoothRx = THREE.MathUtils.damp(smoothRx, targetRx, 4.0, delta);
      smoothRy = THREE.MathUtils.damp(smoothRy, targetRy, 4.0, delta);
      smoothPosX = THREE.MathUtils.damp(smoothPosX, targetPosX, 4.0, delta);
      smoothPosY = THREE.MathUtils.damp(smoothPosY, targetPosY, 4.0, delta);
      smoothScale = THREE.MathUtils.damp(smoothScale, targetScale, 5.0, delta);

      rootGroup.rotation.set(smoothRx, smoothRy, Math.sin(elapsed * 0.25) * 0.05);
      rootGroup.position.set(smoothPosX, smoothPosY, 0);
      rootGroup.scale.setScalar(smoothScale);

      const ringPulse = 1 + globalExplode * 0.12;
      ringMesh1.scale.setScalar(ringPulse);
      ringMesh2.scale.setScalar(1 + globalExplode * 0.08);
      ringMesh1.rotation.z += delta * (0.12 + globalExplode * 0.95);
      ringMesh2.rotation.z -= delta * (0.08 + globalExplode * 0.72);

      renderer.render(scene, camera);

      if (!pendingDraw) {
        pendingDraw = true;
        if (isSoftwareGl) {
          afterDraw(tick);
        } else {
          frameId = requestAnimationFrame(tick);
        }
      }
    }

    kickTickRef.current = () => {
      if (disposed) return;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      pendingDraw = false;
      tick();
    };

    tick();

    return () => {
      disposed = true;
      kickTickRef.current = null;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      intersectionObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);

      morphGeom.dispose();
      morphMat.dispose();
      ringGeom1.dispose();
      ringMat1.dispose();
      ringGeom2.dispose();
      ringMat2.dispose();
      nodeGeom.dispose();
      nodeMat.dispose();
      auraGeom.dispose();
      auraMat.dispose();
      renderer.dispose();
    };
  }, [reducedMotion, theme]);

  if (reducedMotion || webglUnavailable) {
    return (
      <div className={`w-full h-full flex items-center justify-center pointer-events-none ${className}`}>
        <svg viewBox="0 0 600 600" fill="none" className="w-full max-w-[540px] h-auto opacity-85">
          {Array.from({ length: 14 }).map((_, i) => {
            const rx = 210 - i * 11;
            const ry = 95 + Math.sin(i * 0.45) * 70;
            const rot = i * 13;
            return (
              <ellipse
                key={`lat-${i}`}
                cx="300"
                cy="300"
                rx={Math.max(40, rx)}
                ry={Math.max(40, ry)}
                transform={`rotate(${rot} 300 300)`}
                stroke={
                  i % 3 === 0
                    ? '#ff4d00'
                    : i % 3 === 1
                    ? theme === 'dark'
                      ? '#fb415c'
                      : '#d61426'
                    : theme === 'dark'
                    ? '#a855f7'
                    : '#6b2194'
                }
                strokeOpacity={0.35 + (i % 4) * 0.14}
                strokeWidth="1.2"
              />
            );
          })}
          <circle
            cx="300"
            cy="300"
            r="248"
            stroke={theme === 'dark' ? '#a855f7' : '#6b2194'}
            strokeOpacity={theme === 'dark' ? 0.26 : 0.20}
            strokeDasharray="4 8"
          />
        </svg>
      </div>
    );
  }

  return <div ref={containerRef} className={`w-full h-full ${className}`} aria-hidden="true" />;
};
