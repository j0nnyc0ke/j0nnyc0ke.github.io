import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Volume2, VolumeX, Play, Pause } from 'lucide-react';
import { jigsawVoiceEngine } from '../game/jigsawVoiceEngine';

interface TalkingDigitalHeadProps {
  isPlaying: boolean;
  isSpeaking: boolean;
  speed: number;
  currentLineIndex: number;
  totalLines: number;
  audioMuted?: boolean;
  reducedMotion?: boolean;
  onTogglePlay: () => void;
}

const COLOR_VERMILION = new THREE.Color('#ff4d00');
const COLOR_HIGHLIGHT = new THREE.Color('#ff6a1a');
const COLOR_AMBER = new THREE.Color('#ff9a3c');
const COLOR_GOLD = new THREE.Color('#dfb15b');
const COLOR_CRIMSON = new THREE.Color('#ef233c');
const COLOR_ROSE = new THREE.Color('#fb415c');
const COLOR_VIOLET = new THREE.Color('#a855f7');
const COLOR_DEEP_EMBER = new THREE.Color('#991b1b');

class WireBuilder {
  public positions: number[] = [];
  public colors: number[] = [];
  public nodes: THREE.Vector3[] = [];

  public addSegment(a: THREE.Vector3, b: THREE.Vector3, colA: THREE.Color, colB: THREE.Color = colA) {
    if (a.distanceToSquared(b) < 1e-7) return;
    this.positions.push(a.x, a.y, a.z, b.x, b.y, b.z);
    this.colors.push(colA.r, colA.g, colA.b, colB.r, colB.g, colB.b);
  }

  public addPolyline(
    pts: THREE.Vector3[],
    closed: boolean,
    color: THREE.Color,
    endColor: THREE.Color = color,
    addNodesEvery = 0
  ) {
    if (pts.length < 2) return;
    const count = closed ? pts.length : pts.length - 1;
    for (let i = 0; i < count; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      const tA = i / Math.max(1, count);
      const tB = (i + 1) / Math.max(1, count);
      const cA = color.clone().lerp(endColor, tA);
      const cB = color.clone().lerp(endColor, tB);
      this.addSegment(a, b, cA, cB);
      if (addNodesEvery > 0 && i % addNodesEvery === 0) {
        this.nodes.push(a.clone());
      }
    }
  }

  public addLoftedSurface(
    rings: THREE.Vector3[][],
    closedRing: boolean,
    ringColor: THREE.Color,
    ribColor: THREE.Color,
    ribStep = 1,
    nodeStep = 0
  ) {
    for (let r = 0; r < rings.length; r++) {
      this.addPolyline(rings[r], closedRing, ringColor, ringColor, r % 2 === 0 ? nodeStep : 0);
    }
    if (rings.length < 2) return;
    const cols = rings[0].length;
    for (let c = 0; c < cols; c += ribStep) {
      const rib: THREE.Vector3[] = [];
      for (let r = 0; r < rings.length; r++) {
        rib.push(rings[r][c]);
      }
      this.addPolyline(rib, false, ribColor, ringColor, 0);
    }
  }

  public toBufferGeometry(): THREE.BufferGeometry {
    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(this.positions, 3));
    geom.setAttribute('color', new THREE.Float32BufferAttribute(this.colors, 3));
    return geom;
  }
}

/**
 * Builds the Upper Cranium, Face, Facial Topology, Neck & Cheek Spiral Geometry
 * matching the exact CAD lofted wireframe craft of the Morph Shape Hero.
 */
function buildUpperHeadWireframe() {
  const wb = new WireBuilder();

  // 1. Sculpted Cranial Vault & Facial Mask Loft (y = -0.30 up to y = +1.00)
  const ringProfile = [
    { y: -0.32, rx: 0.44, rzFwd: 0.56, rzBack: 0.46, col: COLOR_DEEP_EMBER },
    { y: -0.14, rx: 0.55, rzFwd: 0.68, rzBack: 0.54, col: COLOR_CRIMSON },
    { y: 0.04, rx: 0.62, rzFwd: 0.72, rzBack: 0.60, col: COLOR_VERMILION },
    { y: 0.22, rx: 0.65, rzFwd: 0.74, rzBack: 0.64, col: COLOR_HIGHLIGHT },
    { y: 0.42, rx: 0.64, rzFwd: 0.70, rzBack: 0.66, col: COLOR_VERMILION },
    { y: 0.62, rx: 0.59, rzFwd: 0.62, rzBack: 0.62, col: COLOR_AMBER },
    { y: 0.80, rx: 0.48, rzFwd: 0.50, rzBack: 0.50, col: COLOR_GOLD },
    { y: 0.94, rx: 0.29, rzFwd: 0.31, rzBack: 0.31, col: COLOR_GOLD },
    { y: 1.02, rx: 0.10, rzFwd: 0.11, rzBack: 0.11, col: COLOR_AMBER },
  ];

  const radialSegs = 28;
  const craniumRings: THREE.Vector3[][] = [];
  for (const level of ringProfile) {
    const ring: THREE.Vector3[] = [];
    for (let i = 0; i < radialSegs; i++) {
      const a = (i / radialSegs) * Math.PI * 2;
      const sinA = Math.sin(a);
      const cosA = Math.cos(a);
      const zScale = cosA >= 0 ? level.rzFwd : level.rzBack;

      // Subtly sculpt cheek/brow indentations and cheekbone prominence on frontal hemisphere
      let x = sinA * level.rx;
      let z = cosA * zScale;

      if (cosA > 0.25 && level.y > -0.18 && level.y < 0.25) {
        // Indent eye orbital sockets gently around |sinA| ~ 0.38
        const eyeDistL = Math.abs(sinA - 0.38);
        const eyeDistR = Math.abs(sinA + 0.38);
        const eyeIndent =
          Math.exp(-Math.pow(eyeDistL / 0.16, 2)) + Math.exp(-Math.pow(eyeDistR / 0.16, 2));
        if (level.y > 0.0 && level.y < 0.20) {
          z -= eyeIndent * 0.095;
        }
        // Subtle cheekbone flare just below eyes
        if (level.y < 0.02 && level.y > -0.16) {
          x *= 1 + eyeIndent * 0.05;
          z += eyeIndent * 0.035;
        }
      }

      // Temporal hollow narrowing slightly at temples
      if (Math.abs(sinA) > 0.78 && level.y > 0.05 && level.y < 0.45) {
        x *= 0.94;
      }

      ring.push(new THREE.Vector3(x, level.y, z));
    }
    craniumRings.push(ring);
  }
  wb.addLoftedSurface(craniumRings, true, COLOR_VERMILION, COLOR_DEEP_EMBER, 2, 4);

  // 2. Crisp Sagittal Centerline & Coronal Diagnostic Meridians
  const sagittal: THREE.Vector3[] = [];
  for (let i = 0; i < craniumRings.length; i++) {
    sagittal.push(craniumRings[i][0].clone().add(new THREE.Vector3(0, 0, 0.015)));
  }
  wb.addPolyline(sagittal, false, COLOR_GOLD, COLOR_HIGHLIGHT, 1);

  // 3. Sculpted Brow Ridge (Superciliary Arch)
  const browArch = [
    new THREE.Vector3(-0.50, 0.14, 0.42),
    new THREE.Vector3(-0.36, 0.24, 0.64),
    new THREE.Vector3(-0.18, 0.26, 0.74),
    new THREE.Vector3(0.0, 0.21, 0.77),
    new THREE.Vector3(0.18, 0.26, 0.74),
    new THREE.Vector3(0.36, 0.24, 0.64),
    new THREE.Vector3(0.50, 0.14, 0.42),
  ];
  wb.addPolyline(browArch, false, COLOR_HIGHLIGHT, COLOR_AMBER, 1);

  const upperBrowArch = browArch.map(v => new THREE.Vector3(v.x * 0.96, v.y + 0.075, v.z - 0.015));
  wb.addLoftedSurface([browArch, upperBrowArch], false, COLOR_VERMILION, COLOR_GOLD, 1, 0);

  // 4. Sculpted Nasal Bridge, Nasal Spine & Wing Contours
  wb.addPolyline(
    [
      new THREE.Vector3(0, 0.21, 0.77),
      new THREE.Vector3(0, 0.09, 0.83),
      new THREE.Vector3(0, -0.05, 0.89),
      new THREE.Vector3(0, -0.13, 0.80),
      new THREE.Vector3(0, -0.19, 0.73),
    ],
    false,
    COLOR_GOLD,
    COLOR_HIGHLIGHT,
    1
  );

  for (const side of [-1, 1]) {
    wb.addPolyline(
      [
        new THREE.Vector3(side * 0.065, 0.19, 0.73),
        new THREE.Vector3(side * 0.06, 0.05, 0.79),
        new THREE.Vector3(side * 0.115, -0.09, 0.76),
        new THREE.Vector3(side * 0.05, -0.14, 0.81),
        new THREE.Vector3(0, -0.05, 0.89),
      ],
      false,
      COLOR_AMBER,
      COLOR_VERMILION
    );
  }

  // 5. Orbital Eye Socket Frames + Cheek Spiral Signature (CAD Wireframe Jigsaw Motif)
  for (const side of [-1, 1]) {
    const cx = side * 0.245;
    const cy = 0.095;
    const cz = 0.675;
    const outerSocket: THREE.Vector3[] = [];
    const innerSocket: THREE.Vector3[] = [];
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      outerSocket.push(
        new THREE.Vector3(
          cx + Math.cos(a) * 0.145,
          cy + Math.sin(a) * 0.092,
          cz + Math.cos(a) * side * -0.032 + 0.028
        )
      );
      innerSocket.push(
        new THREE.Vector3(
          cx + Math.cos(a) * 0.112,
          cy + Math.sin(a) * 0.068,
          cz + Math.cos(a) * side * -0.025 + 0.005
        )
      );
    }
    wb.addLoftedSurface([outerSocket, innerSocket], true, COLOR_HIGHLIGHT, COLOR_CRIMSON, 2, 0);

    // Sweeping Zygomatic Arch & Cheekbone Lattice
    wb.addPolyline(
      [
        new THREE.Vector3(side * 0.14, -0.04, 0.72),
        new THREE.Vector3(side * 0.35, -0.03, 0.66),
        new THREE.Vector3(side * 0.53, -0.06, 0.45),
        new THREE.Vector3(side * 0.59, -0.09, 0.14),
        new THREE.Vector3(side * 0.55, -0.12, -0.06),
      ],
      false,
      COLOR_AMBER,
      COLOR_CRIMSON,
      1
    );

    // Crisp CAD Wireframe Cheek Spiral (subtle nod to Jigsaw aesthetic in Morph Shape Hero language)
    const spiralPts: THREE.Vector3[] = [];
    const spiralSteps = 22;
    for (let s = 0; s <= spiralSteps; s++) {
      const t = s / spiralSteps;
      const theta = t * Math.PI * 3.4;
      const rad = 0.015 + t * 0.092;
      const sx = side * (0.31 + Math.cos(theta) * rad * 0.92);
      const sy = -0.11 + Math.sin(theta) * rad * 0.85;
      const sz = 0.65 - rad * 0.25 + (1 - Math.abs(Math.cos(theta))) * 0.02;
      spiralPts.push(new THREE.Vector3(sx, sy, sz));
    }
    wb.addPolyline(spiralPts, false, COLOR_ROSE, COLOR_CRIMSON);
  }

  // 6. Upper Maxilla & Cupid's Bow Upper Lip Contour
  const upperLipOuter = [
    new THREE.Vector3(-0.27, -0.25, 0.61),
    new THREE.Vector3(-0.15, -0.22, 0.70),
    new THREE.Vector3(-0.06, -0.20, 0.75),
    new THREE.Vector3(0.0, -0.22, 0.76),
    new THREE.Vector3(0.06, -0.20, 0.75),
    new THREE.Vector3(0.15, -0.22, 0.70),
    new THREE.Vector3(0.27, -0.25, 0.61),
  ];
  const upperLipInner = [
    new THREE.Vector3(-0.24, -0.26, 0.60),
    new THREE.Vector3(-0.12, -0.25, 0.69),
    new THREE.Vector3(0.0, -0.25, 0.74),
    new THREE.Vector3(0.12, -0.25, 0.69),
    new THREE.Vector3(0.24, -0.26, 0.60),
  ];
  wb.addPolyline(upperLipOuter, false, COLOR_HIGHLIGHT, COLOR_ROSE, 2);
  wb.addPolyline(upperLipInner, false, COLOR_GOLD, COLOR_CRIMSON);

  // Subtle Upper Dental / Emitter Arc inside upper mouth edge
  const upperTeethPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 10; i++) {
    const u = (i / 10) * 2 - 1;
    const ang = u * 0.88;
    upperTeethPts.push(new THREE.Vector3(Math.sin(ang) * 0.21, -0.28, 0.68 * Math.cos(ang * 0.78)));
  }
  wb.addPolyline(upperTeethPts, false, COLOR_AMBER, COLOR_VERMILION);

  // 7. Architectural Neck & Collar Bust Foundation (anchoring head inside orbital torus)
  const neckLevels = [
    { y: -0.40, rx: 0.34, rz: 0.36, col: COLOR_DEEP_EMBER },
    { y: -0.60, rx: 0.32, rz: 0.34, col: COLOR_CRIMSON },
    { y: -0.82, rx: 0.36, rz: 0.38, col: COLOR_VERMILION },
    { y: -1.04, rx: 0.48, rz: 0.44, col: COLOR_DEEP_EMBER },
  ];
  const neckRings: THREE.Vector3[][] = [];
  for (const nl of neckLevels) {
    const ring: THREE.Vector3[] = [];
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      ring.push(new THREE.Vector3(Math.sin(a) * nl.rx, nl.y, Math.cos(a) * nl.rz - 0.08));
    }
    neckRings.push(ring);
  }
  wb.addLoftedSurface(neckRings, true, COLOR_DEEP_EMBER, COLOR_CRIMSON, 2, 0);

  return {
    geometry: wb.toBufferGeometry(),
    nodes: wb.nodes,
  };
}

/**
 * Builds the Independent Articulated Lower Jaw / Mandible Sub-Assembly in hinge-local coordinates.
 * Hinge Pivot World Coordinate: (0, -0.14, -0.02)
 */
const JAW_HINGE_Y = -0.14;
const JAW_HINGE_Z = -0.02;

function buildJawWireframe() {
  const wb = new WireBuilder();
  const toLocal = (x: number, y: number, z: number) =>
    new THREE.Vector3(x, y - JAW_HINGE_Y, z - JAW_HINGE_Z);

  // Condyle hinge -> Gonial Angle -> Jaw Body -> Chin Symphysis (symmetric lofted mandible)
  const halfStations = [
    { x: 0.51, topY: -0.14, topZ: -0.02, botY: -0.22, botZ: -0.04, thick: 0.04 },
    { x: 0.48, topY: -0.28, topZ: 0.08, botY: -0.48, botZ: 0.03, thick: 0.045 },
    { x: 0.41, topY: -0.34, topZ: 0.28, botY: -0.60, botZ: 0.24, thick: 0.05 },
    { x: 0.29, topY: -0.34, topZ: 0.50, botY: -0.65, botZ: 0.48, thick: 0.05 },
    { x: 0.14, topY: -0.34, topZ: 0.64, botY: -0.68, botZ: 0.64, thick: 0.045 },
    { x: 0.00, topY: -0.34, topZ: 0.70, botY: -0.69, botZ: 0.70, thick: 0.045 },
  ];

  const fullStations = [
    ...halfStations.slice(0, -1),
    halfStations[halfStations.length - 1],
    ...halfStations
      .slice(0, -1)
      .reverse()
      .map(s => ({ ...s, x: -s.x })),
  ];

  const jawRings: THREE.Vector3[][] = [];
  for (const s of fullStations) {
    const ix = s.x === 0 ? 0 : -Math.sign(s.x) * s.thick;
    const iz = -s.thick * 0.7;
    jawRings.push([
      toLocal(s.x, s.topY, s.topZ),
      toLocal(s.x + ix, s.topY, s.topZ + iz),
      toLocal(s.x + ix, s.botY, s.botZ + iz),
      toLocal(s.x, s.botY, s.botZ),
    ]);
  }
  wb.addLoftedSurface(jawRings, true, COLOR_VERMILION, COLOR_AMBER, 1, 2);

  // Lower Lip Contour Line (tracks cleanly with mandible speech opening)
  const lowerLip = [
    toLocal(-0.24, -0.29, 0.59),
    toLocal(-0.12, -0.32, 0.69),
    toLocal(0.0, -0.33, 0.74),
    toLocal(0.12, -0.32, 0.69),
    toLocal(0.24, -0.29, 0.59),
  ];
  wb.addPolyline(lowerLip, false, COLOR_ROSE, COLOR_HIGHLIGHT, 1);

  // Chin Geometric Facet Ring
  wb.addPolyline(
    [
      toLocal(-0.14, -0.45, 0.68),
      toLocal(0.0, -0.42, 0.75),
      toLocal(0.14, -0.45, 0.68),
      toLocal(0.09, -0.64, 0.70),
      toLocal(0.0, -0.68, 0.73),
      toLocal(-0.09, -0.64, 0.70),
    ],
    true,
    COLOR_GOLD,
    COLOR_HIGHLIGHT
  );

  // Lower Dental / Emitter Rim
  const lowerTeethPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 10; i++) {
    const u = (i / 10) * 2 - 1;
    const ang = u * 0.85;
    lowerTeethPts.push(
      toLocal(Math.sin(ang) * 0.195, -0.31, 0.67 * Math.cos(ang * 0.78))
    );
  }
  wb.addPolyline(lowerTeethPts, false, COLOR_GOLD, COLOR_AMBER);

  return {
    geometry: wb.toBufferGeometry(),
    nodes: wb.nodes,
  };
}

/**
 * Builds glowing concentric wireframe eye reticle geometry centered at local origin.
 */
function buildEyeReticleGeometry(): THREE.BufferGeometry {
  const wb = new WireBuilder();
  const outer: THREE.Vector3[] = [];
  const inner: THREE.Vector3[] = [];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    outer.push(new THREE.Vector3(Math.cos(a) * 0.068, Math.sin(a) * 0.068, 0));
    inner.push(new THREE.Vector3(Math.cos(a) * 0.028, Math.sin(a) * 0.028, 0.01));
  }
  wb.addPolyline(outer, true, COLOR_CRIMSON, COLOR_HIGHLIGHT);
  wb.addPolyline(inner, true, COLOR_GOLD, COLOR_AMBER);

  // Crosshair iris ticks
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    wb.addSegment(
      new THREE.Vector3(Math.cos(a) * 0.032, Math.sin(a) * 0.032, 0.005),
      new THREE.Vector3(Math.cos(a) * 0.075, Math.sin(a) * 0.075, 0),
      COLOR_GOLD,
      COLOR_CRIMSON
    );
  }
  return wb.toBufferGeometry();
}

/**
 * Builds an articulated vocal frequency harmonic ring sitting in the oral cavity
 * that expands and glows when the digital head speaks.
 */
function buildVocalCoreGeometry(): THREE.BufferGeometry {
  const wb = new WireBuilder();
  const rings = 3;
  for (let r = 0; r < rings; r++) {
    const scale = 0.45 + r * 0.27;
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      pts.push(
        new THREE.Vector3(
          Math.cos(a) * 0.18 * scale,
          Math.sin(a) * 0.055 * scale,
          -r * 0.035
        )
      );
    }
    wb.addPolyline(pts, true, r === 0 ? COLOR_GOLD : COLOR_CRIMSON, COLOR_HIGHLIGHT);
  }
  return wb.toBufferGeometry();
}

export const TalkingDigitalHead: React.FC<TalkingDigitalHeadProps> = ({
  isPlaying,
  isSpeaking,
  speed,
  currentLineIndex,
  totalLines,
  audioMuted = false,
  reducedMotion = false,
  onTogglePlay,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState<boolean>(false);

  const isPlayingRef = useRef(isPlaying);
  const isSpeakingRef = useRef(isSpeaking);
  const speedRef = useRef(speed);
  const audioMutedRef = useRef(audioMuted);
  const lineChangePulseRef = useRef<number>(0);

  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    isSpeakingRef.current = isSpeaking;
  }, [isSpeaking]);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  useEffect(() => {
    audioMutedRef.current = audioMuted;
  }, [audioMuted]);

  // Trigger a Morph-Hero-style harmonic snap pulse whenever advancing to a new spoken line
  useEffect(() => {
    lineChangePulseRef.current = 1.0;
  }, [currentLineIndex]);

  useEffect(() => {
    if (reducedMotion) return;
    const container = containerRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas');
        const gl = probe.getContext('webgl2') || probe.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param) || '');
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.14;
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    container.innerHTML = '';
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      36,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      100
    );
    camera.position.set(0, -0.04, 3.85);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Subtle Head Rig Sub-Group (rotates smoothly with gaze & speech emphasis)
    const headRig = new THREE.Group();
    headRig.position.y = 0.06;
    rootGroup.add(headRig);

    // 1. Upper Cranium + Facial Wireframe
    const upperBuilt = buildUpperHeadWireframe();
    const upperMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.94,
    });
    const upperLines = new THREE.LineSegments(upperBuilt.geometry, upperMat);
    headRig.add(upperLines);

    // 2. Articulated Mandible / Lower Jaw Rig
    const jawPivotGroup = new THREE.Group();
    jawPivotGroup.position.set(0, JAW_HINGE_Y, JAW_HINGE_Z);
    headRig.add(jawPivotGroup);

    const jawBuilt = buildJawWireframe();
    const jawMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.96,
    });
    const jawLines = new THREE.LineSegments(jawBuilt.geometry, jawMat);
    jawPivotGroup.add(jawLines);

    // 3. Animated Eye Reticles inside Left & Right Sockets
    const eyeGeomL = buildEyeReticleGeometry();
    const eyeGeomR = eyeGeomL.clone();
    const eyeMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
    });
    const leftEyeGroup = new THREE.Group();
    leftEyeGroup.position.set(-0.245, 0.095, 0.675);
    leftEyeGroup.rotation.y = -0.18;
    leftEyeGroup.add(new THREE.LineSegments(eyeGeomL, eyeMat));
    headRig.add(leftEyeGroup);

    const rightEyeGroup = new THREE.Group();
    rightEyeGroup.position.set(0.245, 0.095, 0.675);
    rightEyeGroup.rotation.y = 0.18;
    rightEyeGroup.add(new THREE.LineSegments(eyeGeomR, eyeMat));
    headRig.add(rightEyeGroup);

    // 4. Oral Cavity Vocal Resonance Core (scales with vocal envelope)
    const vocalCoreGeom = buildVocalCoreGeometry();
    const vocalCoreMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.45,
    });
    const vocalCoreMesh = new THREE.LineSegments(vocalCoreGeom, vocalCoreMat);
    vocalCoreMesh.position.set(0, -0.285, 0.62);
    headRig.add(vocalCoreMesh);

    // 5. Dual Counter-Rotating Morph-Hero Orbital Torus Rings
    const ringGeom1 = new THREE.TorusGeometry(1.64, 0.0052, 6, 108);
    const ringMat1 = new THREE.MeshBasicMaterial({
      color: 0xff4d00,
      transparent: true,
      opacity: 0.40,
    });
    const ringMesh1 = new THREE.Mesh(ringGeom1, ringMat1);
    ringMesh1.rotation.set(Math.PI * 0.34, 0.26, 0.12);
    rootGroup.add(ringMesh1);

    const ringGeom2 = new THREE.TorusGeometry(1.90, 0.0036, 6, 108);
    const ringMat2 = new THREE.MeshBasicMaterial({
      color: 0xa855f7,
      transparent: true,
      opacity: 0.32,
    });
    const ringMesh2 = new THREE.Mesh(ringGeom2, ringMat2);
    ringMesh2.rotation.set(-Math.PI * 0.25, -0.38, 0.08);
    rootGroup.add(ringMesh2);

    // 6. Instanced Structural Junction Nodes (Morph-Hero Signature)
    const totalUpperNodes = upperBuilt.nodes.length;
    const totalJawNodes = jawBuilt.nodes.length;
    const totalNodeCount = totalUpperNodes + totalJawNodes;
    const nodeGeom = new THREE.OctahedronGeometry(0.020, 0);
    const nodeMat = new THREE.MeshBasicMaterial({
      color: 0xff6b2b,
      transparent: true,
      opacity: 0.92,
    });
    const upperNodesMesh = new THREE.InstancedMesh(nodeGeom, nodeMat, Math.max(1, totalUpperNodes));
    const jawNodesMesh = new THREE.InstancedMesh(nodeGeom, nodeMat, Math.max(1, totalJawNodes));
    upperNodesMesh.frustumCulled = false;
    jawNodesMesh.frustumCulled = false;
    headRig.add(upperNodesMesh);
    jawPivotGroup.add(jawNodesMesh);

    const _dummy = new THREE.Object3D();
    for (let i = 0; i < totalUpperNodes; i++) {
      _dummy.position.copy(upperBuilt.nodes[i]);
      _dummy.scale.setScalar(0.85);
      _dummy.updateMatrix();
      upperNodesMesh.setMatrixAt(i, _dummy.matrix);
    }
    upperNodesMesh.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < totalJawNodes; i++) {
      _dummy.position.copy(jawBuilt.nodes[i]);
      _dummy.scale.setScalar(0.85);
      _dummy.updateMatrix();
      jawNodesMesh.setMatrixAt(i, _dummy.matrix);
    }
    jawNodesMesh.instanceMatrix.needsUpdate = true;

    // 7. Luminous Micro-Particle Aura (96 drifting dots expanding softly on speech)
    const auraCount = 96;
    const auraBase = new Float32Array(auraCount * 3);
    const auraPositions = new Float32Array(auraCount * 3);
    for (let i = 0; i < auraCount; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / auraCount);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const rad = 1.05 + (i % 5) * 0.16;
      auraBase[i * 3] = Math.sin(phi) * Math.cos(theta) * rad * 0.9;
      auraBase[i * 3 + 1] = Math.cos(phi) * rad * 1.12;
      auraBase[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * rad * 0.9;
    }
    auraPositions.set(auraBase);

    const auraGeom = new THREE.BufferGeometry();
    auraGeom.setAttribute('position', new THREE.BufferAttribute(auraPositions, 3));
    const auraMat = new THREE.PointsMaterial({
      color: 0xfb415c,
      size: 0.032,
      transparent: true,
      opacity: 0.62,
      sizeAttenuation: true,
    });
    const auraPoints = new THREE.Points(auraGeom, auraMat);
    auraPoints.frustumCulled = false;
    rootGroup.add(auraPoints);

    const updateSize = () => {
      if (!container) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    updateSize();
    const resizeObserver = new ResizeObserver(() => updateSize());
    resizeObserver.observe(container);

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointerRef.current.x = THREE.MathUtils.clamp(((e.clientX - rect.left) / rect.width - 0.5) * 2, -1.2, 1.2);
      pointerRef.current.y = THREE.MathUtils.clamp(((e.clientY - rect.top) / rect.height - 0.5) * 2, -1.2, 1.2);
      pointerRef.current.active = true;
    };
    const onPointerLeave = () => {
      pointerRef.current.active = false;
    };
    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglUnavailable(true);
    };
    const onContextRestored = () => setWebglUnavailable(false);

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    container.addEventListener('pointerleave', onPointerLeave);
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    let frameId = 0;
    let disposed = false;
    let pendingDraw = false;
    const clock = new THREE.Clock();

    let smoothRx = 0.05;
    let smoothRy = -0.14;
    let smoothJaw = 0;
    let smoothVocal = 0;
    let nextBlinkAt = 2.4;

    function afterDraw(cb: () => void) {
      if (disposed) return;
      frameId = window.setTimeout(cb, 45);
    }

    function tick() {
      if (disposed) return;
      pendingDraw = false;
      const delta = Math.min(0.06, clock.getDelta());
      const elapsed = clock.getElapsedTime();

      // Line transition shatter/snap wave decay
      lineChangePulseRef.current = THREE.MathUtils.damp(lineChangePulseRef.current, 0, 4.5, delta);
      const lineSnap = lineChangePulseRef.current;

      // Measure real-time Web Audio vocal amplitude + harmonic syllable cadence envelope fallback
      const liveAudioAmp = jigsawVoiceEngine.getSpeechAmplitude();
      let targetSpeech = 0;
      if (isSpeakingRef.current) {
        const sp = speedRef.current || 1;
        // Organic phonetic cadence when muted/SpeechSynthesis/HTMLAudio or to add micro-articulation
        const syllabic =
          Math.max(
            0,
            0.48 +
              0.32 * Math.sin(elapsed * 13.4 * sp) +
              0.22 * Math.sin(elapsed * 7.8 * sp + 1.2) +
              0.14 * Math.cos(elapsed * 21.1 * sp)
          ) *
          (0.65 + 0.35 * Math.sin(elapsed * 2.7 * sp));

        if (!audioMutedRef.current && liveAudioAmp > 0.015) {
          targetSpeech = Math.min(1, liveAudioAmp * 1.15 + syllabic * 0.14);
        } else {
          targetSpeech = Math.min(1, syllabic * 0.85);
        }
      } else if (isPlayingRef.current) {
        // Subtle living breath when armed between lines
        targetSpeech = 0.03 + 0.025 * Math.sin(elapsed * 2.1);
      }

      smoothVocal = THREE.MathUtils.damp(smoothVocal, targetSpeech, 18, delta);
      const jawTargetAngle = 0.02 + smoothVocal * 0.34;
      smoothJaw = THREE.MathUtils.damp(smoothJaw, jawTargetAngle, 22, delta);

      // Articulate Lower Jaw rotation & slight forward-downward TMJ translation
      jawPivotGroup.rotation.x = smoothJaw;
      jawPivotGroup.position.y = JAW_HINGE_Y - smoothVocal * 0.035;
      jawPivotGroup.position.z = JAW_HINGE_Z + smoothVocal * 0.012;

      // Vocal Resonance Lattice scaling inside open mouth
      vocalCoreMesh.scale.set(
        0.75 + smoothVocal * 0.45,
        0.25 + smoothVocal * 2.15,
        1
      );
      vocalCoreMat.opacity = isSpeakingRef.current ? 0.35 + smoothVocal * 0.65 : 0.18;

      // Natural blinking & cyber-iris rotation
      let blinkScaleY = 1;
      if (elapsed >= nextBlinkAt) {
        const blinkPhase = elapsed - nextBlinkAt;
        if (blinkPhase < 0.16) {
          blinkScaleY = Math.max(0.08, Math.abs(Math.cos((blinkPhase / 0.16) * Math.PI)));
        } else {
          nextBlinkAt = elapsed + 2.8 + (totalNodeCount % 3) * 0.55;
        }
      }
      const eyeSpeakScale = 1 + smoothVocal * 0.18;
      leftEyeGroup.scale.set(eyeSpeakScale, eyeSpeakScale * blinkScaleY, 1);
      rightEyeGroup.scale.set(eyeSpeakScale, eyeSpeakScale * blinkScaleY, 1);
      leftEyeGroup.rotation.z = elapsed * (isSpeakingRef.current ? 0.85 : 0.25);
      rightEyeGroup.rotation.z = -elapsed * (isSpeakingRef.current ? 0.85 : 0.25);

      // Head gaze tracking & expressive speech micro-nods (Morph Shape Hero damped feel)
      const px = pointerRef.current.active ? pointerRef.current.x : Math.sin(elapsed * 0.45) * 0.22;
      const py = pointerRef.current.active ? pointerRef.current.y : Math.cos(elapsed * 0.36) * 0.14;
      const speechNod = isSpeakingRef.current
        ? Math.sin(elapsed * 5.2) * 0.055 * (0.4 + smoothVocal)
        : 0;
      const speechTiltZ = isSpeakingRef.current
        ? Math.sin(elapsed * 2.3) * 0.04
        : Math.sin(elapsed * 0.5) * 0.02;

      const targetRx = 0.04 + py * 0.22 + speechNod;
      const targetRy = Math.sin(elapsed * 0.38) * 0.18 + px * 0.38;
      smoothRx = THREE.MathUtils.damp(smoothRx, targetRx, 5.5, delta);
      smoothRy = THREE.MathUtils.damp(smoothRy, targetRy, 5.5, delta);

      headRig.rotation.set(smoothRx, smoothRy, speechTiltZ);
      const snapScale = 1 + lineSnap * 0.065 + smoothVocal * 0.025;
      headRig.scale.setScalar(snapScale);

      // Pulse instanced structural junction nodes gently with vocal energy
      if (totalUpperNodes > 0) {
        const nodePulse = 0.78 + smoothVocal * 0.48 + lineSnap * 0.35;
        for (let i = 0; i < totalUpperNodes; i++) {
          _dummy.position.copy(upperBuilt.nodes[i]);
          _dummy.scale.setScalar(nodePulse * (0.85 + 0.18 * Math.sin(elapsed * 2.8 + i)));
          _dummy.updateMatrix();
          upperNodesMesh.setMatrixAt(i, _dummy.matrix);
        }
        upperNodesMesh.instanceMatrix.needsUpdate = true;
      }

      // Sync luminous particle aura expanding softly on speech & line transitions
      const auraAttr = auraGeom.attributes.position as THREE.BufferAttribute;
      const auraExpand = 1 + smoothVocal * 0.22 + lineSnap * 0.38;
      for (let i = 0; i < auraCount; i++) {
        const drift = 0.045 + smoothVocal * 0.08 + lineSnap * 0.16;
        const ang = elapsed * 1.4 + i * 0.85;
        auraPositions[i * 3] = auraBase[i * 3] * auraExpand + Math.cos(ang) * drift;
        auraPositions[i * 3 + 1] = auraBase[i * 3 + 1] * auraExpand + Math.sin(ang * 0.8) * drift;
        auraPositions[i * 3 + 2] = auraBase[i * 3 + 2] * auraExpand + Math.sin(ang) * drift;
      }
      auraAttr.needsUpdate = true;

      // Dual Morph-Hero Orbital Rings respond cleanly to voice energy & line switches
      const ringPulse = 1 + smoothVocal * 0.09 + lineSnap * 0.14;
      ringMesh1.scale.setScalar(ringPulse);
      ringMesh2.scale.setScalar(1 + smoothVocal * 0.06 + lineSnap * 0.10);
      ringMesh1.rotation.z += delta * (0.14 + smoothVocal * 0.95 + lineSnap * 1.4);
      ringMesh2.rotation.z -= delta * (0.10 + smoothVocal * 0.72 + lineSnap * 1.1);
      ringMat1.opacity = 0.28 + smoothVocal * 0.42;
      ringMat2.opacity = 0.22 + smoothVocal * 0.32;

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

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);

      upperBuilt.geometry.dispose();
      jawBuilt.geometry.dispose();
      upperMat.dispose();
      jawMat.dispose();
      eyeGeomL.dispose();
      eyeGeomR.dispose();
      eyeMat.dispose();
      vocalCoreGeom.dispose();
      vocalCoreMat.dispose();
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
  }, [reducedMotion]);

  return (
    <div className="w-full bg-[#07070b] border border-red-900/50 rounded-2xl relative overflow-hidden select-none">
      {/* Subtle Morph-Hero radial crimson/vermilion ambient field */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(255,77,0,0.12) 0%, rgba(220,38,38,0.06) 42%, rgba(7,7,11,0) 76%)',
        }}
        aria-hidden="true"
      />

      {/* Minimal Top Interactive Trigger Bar (no duplicate line counter chrome) */}
      <div className="relative z-10 flex items-center justify-between gap-3 px-4 pt-3 text-[11px] font-mono text-zinc-400">
        <span className="text-zinc-400">
          3D Wireframe Digital Entity · Move cursor to track
        </span>

        <button
          type="button"
          onClick={onTogglePlay}
          className="inline-flex items-center gap-1.5 text-[11px] font-mono text-zinc-200 hover:text-[#ff4d00] transition-colors cursor-pointer whitespace-nowrap"
          aria-label={isPlaying ? 'Pause voice playback' : 'Play voice playback'}
        >
          {audioMuted ? (
            <VolumeX className="w-3.5 h-3.5 text-amber-400" />
          ) : (
            <Volume2 className={`w-3.5 h-3.5 ${isSpeaking ? 'text-[#ff4d00]' : 'text-zinc-400'}`} />
          )}
          {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
          <span>{isSpeaking ? 'Speaking' : isPlaying ? 'Listening' : 'Paused'}</span>
        </button>
      </div>

      {/* 3D Wireframe Digital Talking Head Stage (Interactive Click-to-Toggle + Cursor Look) */}
      <div
        onClick={onTogglePlay}
        role="button"
        tabIndex={0}
        onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onTogglePlay();
          }
        }}
        aria-label="Interactive 3D Wireframe Talking Head — click to play or pause speech"
        className="relative w-full h-[270px] sm:h-[310px] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#ff4d00]"
      >
        {reducedMotion || webglUnavailable ? (
          /* Reduced-Motion / Non-WebGL Architectural CAD SVG Head Fallback */
          <div className="w-full h-full flex items-center justify-center">
            <svg viewBox="0 0 260 240" className="w-56 h-52" aria-hidden="true">
              <ellipse
                cx="130"
                cy="120"
                rx="96"
                ry="88"
                fill="none"
                stroke="#ff4d00"
                strokeOpacity="0.28"
                strokeWidth="1"
                transform="rotate(-14 130 120)"
              />
              <ellipse
                cx="130"
                cy="120"
                rx="108"
                ry="78"
                fill="none"
                stroke="#a855f7"
                strokeOpacity="0.24"
                strokeWidth="1"
                transform="rotate(16 130 120)"
              />
              <path
                d="M84,96 C82,50 105,28 130,28 C155,28 178,50 176,96 L168,142 L150,174 L130,182 L110,174 L92,142 Z"
                fill="none"
                stroke="#ff4d00"
                strokeWidth="1.5"
              />
              <path
                d="M92,82 Q130,72 168,82 M130,28 L130,136"
                fill="none"
                stroke="#dfb15b"
                strokeOpacity="0.7"
                strokeWidth="1"
              />
              <circle cx="106" cy="96" r="10" fill="none" stroke="#ef233c" strokeWidth="1.3" />
              <circle cx="106" cy="96" r="4" fill="#dfb15b" />
              <circle cx="154" cy="96" r="10" fill="none" stroke="#ef233c" strokeWidth="1.3" />
              <circle cx="154" cy="96" r="4" fill="#dfb15b" />
              {/* Articulated Mouth Aperture */}
              <path
                d={
                  isSpeaking
                    ? 'M106,144 Q130,136 154,144 Q130,164 106,144 Z'
                    : 'M108,145 Q130,147 152,145'
                }
                fill="none"
                stroke="#fb415c"
                strokeWidth="1.6"
              />
              {/* Cheek Spirals */}
              <circle cx="96" cy="120" r="8" fill="none" stroke="#fb415c" strokeOpacity="0.7" strokeDasharray="3 2" />
              <circle cx="164" cy="120" r="8" fill="none" stroke="#fb415c" strokeOpacity="0.7" strokeDasharray="3 2" />
            </svg>
          </div>
        ) : (
          <div ref={containerRef} className="w-full h-full" />
        )}
      </div>

      {/* Bottom Whisper Caption */}
      <div className="relative z-10 px-4 pb-3 flex items-center justify-between text-[11px] font-mono text-zinc-500">
        <span>Click sculpture to toggle speech</span>
        <span className="text-zinc-400 tabular-nums">
          {speed.toFixed(2)}× cadence · {currentLineIndex + 1}/{totalLines}
        </span>
      </div>
    </div>
  );
};
