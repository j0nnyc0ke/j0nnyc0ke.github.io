import * as THREE from 'three';

export type ConcreteSculptureForm =
  | 'logo'
  | 'mobius'
  | 'skull'
  | 'brain'
  | 'brush'
  | 'mouse'
  | 'keyboard'
  | 'phone'
  | 'vitruvian'
  | 'coffee'
  | 'apple'
  | 'skate';

export type SculptureFormMode = 'auto' | ConcreteSculptureForm;

export const SCULPTURE_CYCLE_ORDER: ConcreteSculptureForm[] = [
  'logo',
  'mobius',
  'skull',
  'brain',
  'brush',
  'mouse',
  'keyboard',
  'phone',
  'vitruvian',
  'coffee',
  'apple',
  'skate',
];

export const SCULPTURE_LABELS: Record<SculptureFormMode, string> = {
  auto: 'Morph Cycle',
  logo: 'JC Logo',
  mobius: 'Möbius Fold',
  skull: 'Skull',
  brain: 'Human Brain',
  brush: 'Paintbrush',
  mouse: 'Mouse',
  keyboard: 'QWERTY',
  phone: 'Smartphone',
  vitruvian: 'Vitruvian Man',
  coffee: 'Coffee Cup',
  apple: 'Apple',
  skate: 'Rollerskate',
};

export const SEGMENT_COUNT = 3000;

export interface BakedSculptureShape {
  id: ConcreteSculptureForm;
  positions: Float32Array;
  colors: Float32Array;
  nodeIndices: number[];
}

interface RawSegment {
  ax: number;
  ay: number;
  az: number;
  bx: number;
  by: number;
  bz: number;
  r: number;
  g: number;
  b: number;
}

const COLOR_VERMILION = new THREE.Color('#ff4d00');
const COLOR_AMBER = new THREE.Color('#ff7b29');
const COLOR_EMBER = new THREE.Color('#c93200');
const COLOR_HIGHLIGHT = new THREE.Color('#ff6a1a');
const COLOR_LOGO_RED = new THREE.Color('#d61426');
const COLOR_LOGO_RED_DARK = new THREE.Color('#fb415c');
const COLOR_LOGO_PURPLE = new THREE.Color('#6b2194');
const COLOR_LOGO_PURPLE_DARK = new THREE.Color('#a855f7');
const COLOR_LOGO_INDIGO = new THREE.Color('#302f94');
const COLOR_LOGO_INDIGO_DARK = new THREE.Color('#7f89fc');

class ShapeSegmentBuilder {
  public segments: RawSegment[] = [];

  public addSegment(
    ax: number,
    ay: number,
    az: number,
    bx: number,
    by: number,
    bz: number,
    color: THREE.Color = COLOR_VERMILION
  ) {
    const dx = bx - ax;
    const dy = by - ay;
    const dz = bz - az;
    if (dx * dx + dy * dy + dz * dz < 1e-7) return;
    this.segments.push({
      ax,
      ay,
      az,
      bx,
      by,
      bz,
      r: color.r,
      g: color.g,
      b: color.b,
    });
  }

  public addPolyline(
    pts: THREE.Vector3[],
    closed: boolean,
    color: THREE.Color = COLOR_VERMILION,
    matrix?: THREE.Matrix4
  ) {
    if (pts.length < 2) return;
    const vA = new THREE.Vector3();
    const vB = new THREE.Vector3();
    const count = closed ? pts.length : pts.length - 1;
    for (let i = 0; i < count; i++) {
      vA.copy(pts[i]);
      vB.copy(pts[(i + 1) % pts.length]);
      if (matrix) {
        vA.applyMatrix4(matrix);
        vB.applyMatrix4(matrix);
      }
      this.addSegment(vA.x, vA.y, vA.z, vB.x, vB.y, vB.z, color);
    }
  }

  public addEdgesGeometry(
    geometry: THREE.BufferGeometry,
    matrix: THREE.Matrix4,
    thresholdAngle: number,
    color: THREE.Color = COLOR_VERMILION
  ) {
    const edges = new THREE.EdgesGeometry(geometry, thresholdAngle);
    const pos = edges.attributes.position as THREE.BufferAttribute;
    const vA = new THREE.Vector3();
    const vB = new THREE.Vector3();
    for (let i = 0; i < pos.count; i += 2) {
      vA.fromBufferAttribute(pos, i).applyMatrix4(matrix);
      vB.fromBufferAttribute(pos, i + 1).applyMatrix4(matrix);
      this.addSegment(vA.x, vA.y, vA.z, vB.x, vB.y, vB.z, color);
    }
    edges.dispose();
    geometry.dispose();
  }

  public addBoxEdges(
    cx: number,
    cy: number,
    cz: number,
    w: number,
    h: number,
    d: number,
    matrix: THREE.Matrix4,
    color: THREE.Color = COLOR_VERMILION,
    topTaper = 1
  ) {
    const hw = w * 0.5;
    const hh = h * 0.5;
    const hd = d * 0.5;
    const tw = hw * topTaper;
    const td = hd * topTaper;

    const corners = [
      new THREE.Vector3(cx - hw, cy - hh, cz - hd),
      new THREE.Vector3(cx + hw, cy - hh, cz - hd),
      new THREE.Vector3(cx + hw, cy - hh, cz + hd),
      new THREE.Vector3(cx - hw, cy - hh, cz + hd),
      new THREE.Vector3(cx - tw, cy + hh, cz - td),
      new THREE.Vector3(cx + tw, cy + hh, cz - td),
      new THREE.Vector3(cx + tw, cy + hh, cz + td),
      new THREE.Vector3(cx - tw, cy + hh, cz + td),
    ].map(v => v.applyMatrix4(matrix));

    const pairs = [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7],
    ];
    for (const [a, b] of pairs) {
      this.addSegment(
        corners[a].x, corners[a].y, corners[a].z,
        corners[b].x, corners[b].y, corners[b].z,
        color
      );
    }
  }

  public addCircleLoop(
    center: THREE.Vector3,
    radiusX: number,
    radiusY: number,
    normalAxis: 'x' | 'y' | 'z',
    segs: number,
    matrix: THREE.Matrix4,
    color: THREE.Color = COLOR_VERMILION
  ) {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      if (normalAxis === 'z') {
        pts.push(new THREE.Vector3(center.x + ca * radiusX, center.y + sa * radiusY, center.z));
      } else if (normalAxis === 'y') {
        pts.push(new THREE.Vector3(center.x + ca * radiusX, center.y, center.z + sa * radiusY));
      } else {
        pts.push(new THREE.Vector3(center.x, center.y + ca * radiusX, center.z + sa * radiusY));
      }
    }
    this.addPolyline(pts, true, color, matrix);
  }

  /**
   * Adds a clean quad-lofted CAD surface grid from an array of cross-section rings.
   */
  public addLoftedSurface(
    rings: THREE.Vector3[][],
    closedRing: boolean,
    ringColor: THREE.Color,
    ribColor: THREE.Color,
    matrix?: THREE.Matrix4,
    ribStep = 1
  ) {
    for (let r = 0; r < rings.length; r++) {
      this.addPolyline(rings[r], closedRing, ringColor, matrix);
    }
    if (rings.length < 2) return;
    const cols = rings[0].length;
    for (let c = 0; c < cols; c += ribStep) {
      const rib: THREE.Vector3[] = [];
      for (let r = 0; r < rings.length; r++) {
        rib.push(rings[r][c]);
      }
      this.addPolyline(rib, false, ribColor, matrix);
    }
  }
}

function finalizeSegments(
  id: ConcreteSculptureForm,
  raw: RawSegment[],
  targetScale = 1.54,
  applyHeightTint = true,
  theme: 'light' | 'dark' = 'light',
  yOffset = 0
): BakedSculptureShape {
  if (raw.length === 0) {
    raw.push({ ax: -1, ay: 0, az: 0, bx: 1, by: 0, bz: 0, r: 1, g: 0.3, b: 0 });
  }

  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (const s of raw) {
    minX = Math.min(minX, s.ax, s.bx);
    minY = Math.min(minY, s.ay, s.by);
    minZ = Math.min(minZ, s.az, s.bz);
    maxX = Math.max(maxX, s.ax, s.bx);
    maxY = Math.max(maxY, s.ay, s.by);
    maxZ = Math.max(maxZ, s.az, s.bz);
  }
  const cx = (minX + maxX) * 0.5;
  const cy = (minY + maxY) * 0.5;
  const cz = (minZ + maxZ) * 0.5;
  const span = Math.max(0.001, maxX - minX, maxY - minY, maxZ - minZ);
  const scale = (targetScale * 2) / span;

  const working: RawSegment[] = raw.map(s => ({
    ax: (s.ax - cx) * scale,
    ay: (s.ay - cy) * scale + yOffset,
    az: (s.az - cz) * scale,
    bx: (s.bx - cx) * scale,
    by: (s.by - cy) * scale + yOffset,
    bz: (s.bz - cz) * scale,
    r: s.r,
    g: s.g,
    b: s.b,
  }));

  working.sort((s1, s2) => {
    const y1 = (s1.ay + s1.by) * 0.5;
    const y2 = (s2.ay + s2.by) * 0.5;
    const x1 = (s1.ax + s1.bx) * 0.5;
    const x2 = (s2.ax + s2.bx) * 0.5;
    return (y1 * 1.45 + x1 * 0.45) - (y2 * 1.45 + x2 * 0.45);
  });

  while (working.length < SEGMENT_COUNT) {
    let bestIdx = 0;
    let bestLenSq = -1;
    for (let i = 0; i < working.length; i++) {
      const s = working[i];
      const dx = s.bx - s.ax;
      const dy = s.by - s.ay;
      const dz = s.bz - s.az;
      const lSq = dx * dx + dy * dy + dz * dz;
      if (lSq > bestLenSq) {
        bestLenSq = lSq;
        bestIdx = i;
      }
    }
    const target = working[bestIdx];
    const mx = (target.ax + target.bx) * 0.5;
    const my = (target.ay + target.by) * 0.5;
    const mz = (target.az + target.bz) * 0.5;
    const secondHalf: RawSegment = {
      ax: mx,
      ay: my,
      az: mz,
      bx: target.bx,
      by: target.by,
      bz: target.bz,
      r: target.r,
      g: target.g,
      b: target.b,
    };
    target.bx = mx;
    target.by = my;
    target.bz = mz;
    working.splice(bestIdx + 1, 0, secondHalf);
  }

  const finalList: RawSegment[] =
    working.length === SEGMENT_COUNT
      ? working
      : Array.from({ length: SEGMENT_COUNT }, (_, i) => {
          const idx = Math.min(working.length - 1, Math.floor((i * working.length) / SEGMENT_COUNT));
          return working[idx];
        });

  const positions = new Float32Array(SEGMENT_COUNT * 6);
  const colors = new Float32Array(SEGMENT_COUNT * 6);
  const tmpColor = new THREE.Color();

  for (let i = 0; i < SEGMENT_COUNT; i++) {
    const s = finalList[i];
    const pOffset = i * 6;
    positions[pOffset] = s.ax;
    positions[pOffset + 1] = s.ay;
    positions[pOffset + 2] = s.az;
    positions[pOffset + 3] = s.bx;
    positions[pOffset + 4] = s.by;
    positions[pOffset + 5] = s.bz;

    if (applyHeightTint) {
      const baseLow = theme === 'dark' ? COLOR_LOGO_INDIGO_DARK : COLOR_LOGO_INDIGO;
      const baseMid = theme === 'dark' ? COLOR_LOGO_PURPLE_DARK : COLOR_LOGO_PURPLE;
      const midCrimson = theme === 'dark' ? COLOR_LOGO_RED_DARK : COLOR_LOGO_RED;
      const crestOrange = theme === 'dark' ? new THREE.Color('#ff6b2b') : COLOR_VERMILION;
      const fwdGlow = theme === 'dark' ? new THREE.Color('#ff9d5c') : new THREE.Color('#ff5e14');

      const samplePalette = (yVal: number, zVal: number, out: THREE.Color) => {
        const blend = THREE.MathUtils.clamp((yVal + targetScale) / (targetScale * 2), 0, 1);
        if (blend < 0.34) {
          out.copy(baseLow).lerp(baseMid, blend / 0.34);
        } else if (blend < 0.68) {
          out.copy(baseMid).lerp(midCrimson, (blend - 0.34) / 0.34);
        } else {
          out.copy(midCrimson).lerp(crestOrange, (blend - 0.68) / 0.32);
        }
        const zBoost = THREE.MathUtils.clamp((zVal + 0.3) * 0.28, 0, 0.38);
        out.lerp(fwdGlow, zBoost);
      };

      samplePalette(s.ay, s.az, tmpColor);
      colors[pOffset] = tmpColor.r;
      colors[pOffset + 1] = tmpColor.g;
      colors[pOffset + 2] = tmpColor.b;

      samplePalette(s.by, s.bz, tmpColor);
      colors[pOffset + 3] = tmpColor.r;
      colors[pOffset + 4] = tmpColor.g;
      colors[pOffset + 5] = tmpColor.b;
    } else {
      const brightBoost = theme === 'dark' ? 1.14 : 1.0;
      colors[pOffset] = Math.min(1, s.r * brightBoost);
      colors[pOffset + 1] = Math.min(1, s.g * brightBoost);
      colors[pOffset + 2] = Math.min(1, s.b * brightBoost);
      colors[pOffset + 3] = Math.min(1, s.r * brightBoost);
      colors[pOffset + 4] = Math.min(1, s.g * brightBoost);
      colors[pOffset + 5] = Math.min(1, s.b * brightBoost);
    }
  }

  const nodeIndices: number[] = [];
  const step = Math.max(1, Math.floor(SEGMENT_COUNT / 56));
  for (let i = 0; i < SEGMENT_COUNT && nodeIndices.length < 56; i += step) {
    nodeIndices.push(i);
  }

  return { id, positions, colors, nodeIndices };
}

/**
 * 1. JONNY COKE LOGO ("JC" Split Rounded Monogram matching /public/image.png)
 */
function buildLogoShape(theme: 'light' | 'dark'): BakedSculptureShape {
  const b = new ShapeSegmentBuilder();
  const ident = new THREE.Matrix4();

  const topShape = new THREE.Shape();
  topShape.moveTo(-0.92, -0.10);
  topShape.lineTo(-0.09, -0.10);
  topShape.lineTo(-0.09, 0.56);
  topShape.quadraticCurveTo(-0.09, 0.70, 0.01, 0.70);
  topShape.quadraticCurveTo(0.11, 0.70, 0.11, 0.56);
  topShape.lineTo(0.11, 0.40);
  topShape.lineTo(0.92, 0.40);
  topShape.lineTo(0.92, 0.78);
  topShape.quadraticCurveTo(0.92, 1.16, 0.50, 1.16);
  topShape.lineTo(-0.50, 1.16);
  topShape.quadraticCurveTo(-0.92, 1.16, -0.92, 0.78);
  topShape.closePath();

  // Sharp single-step extrusion with bevelEnabled: false eliminates nested inner bevel rectangles on flat faces
  const extrudeOpts: THREE.ExtrudeGeometryOptions = {
    depth: 0.34,
    steps: 1,
    bevelEnabled: false,
    curveSegments: 18,
  };

  const topGeo = new THREE.ExtrudeGeometry(topShape, extrudeOpts);
  topGeo.translate(0, 0, -0.17);
  b.addEdgesGeometry(topGeo, ident, 22, COLOR_LOGO_RED);

  const bottomShape = new THREE.Shape();
  bottomShape.moveTo(-0.92, -0.18);
  bottomShape.lineTo(-0.09, -0.18);
  bottomShape.lineTo(-0.09, -0.58);
  bottomShape.quadraticCurveTo(-0.09, -0.72, 0.01, -0.72);
  bottomShape.quadraticCurveTo(0.11, -0.72, 0.11, -0.58);
  bottomShape.lineTo(0.11, 0.10);
  bottomShape.lineTo(0.92, 0.10);
  bottomShape.lineTo(0.92, -0.78);
  bottomShape.quadraticCurveTo(0.92, -1.16, 0.50, -1.16);
  bottomShape.lineTo(-0.50, -1.16);
  bottomShape.quadraticCurveTo(-0.92, -1.16, -0.92, -0.78);
  bottomShape.closePath();

  const bottomGeo = new THREE.ExtrudeGeometry(bottomShape, extrudeOpts);
  bottomGeo.translate(0, 0, -0.17);
  const purpleColor = theme === 'dark' ? new THREE.Color('#a855f7') : COLOR_LOGO_PURPLE;
  b.addEdgesGeometry(bottomGeo, ident, 22, purpleColor);

  return finalizeSegments('logo', b.segments, 1.54, false, theme);
}

/**
 * 2. SCIENTIFICALLY ACCURATE HOMO SAPIENS SKULL CAD SPEC
 * Mesocephalic anthropometric ratios (index ~0.78): frontal eminence, supraorbital margin,
 * temporal fossa concavity, external occipital protuberance, zygomatic arches, mastoid processes,
 * projecting nasal bridge + piriform aperture + vomer, canine fossa, articulated mandible
 * (condyle, coronoid process, mandibular notch, 122° gonial angle, mental protuberance) & parabolic teeth.
 */
function buildSkullShape(theme: 'light' | 'dark'): BakedSculptureShape {
  const b = new ShapeSegmentBuilder();
  const rotMat = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0.05, -0.32, 0));

  // A. Dense Continuous Neurocranium + Upper Facial Vault (CT-style quad surface mesh)
  const latSteps = 18;
  const lonSteps = 30;
  const craniumVerts: THREE.Vector3[][] = [];

  for (let ilat = 0; ilat <= latSteps; ilat++) {
    const t = ilat / latSteps;
    const phi = t * Math.PI * 0.78;
    const row: THREE.Vector3[] = [];

    for (let ilon = 0; ilon < lonSteps; ilon++) {
      const theta = (ilon / lonSteps) * Math.PI * 2;
      const sx = Math.sin(theta);
      const cz = Math.cos(theta);

      const parietalFlare = 0.72 + 0.11 * Math.exp(-Math.pow((t - 0.42) / 0.22, 2)) * (cz < 0.25 ? 1 : 0.2);
      const frontalNarrow = cz > 0.15 ? 1 - 0.16 * cz * Math.min(1, t * 1.4) : 1;
      const apLength = cz > 0 ? 0.80 : 0.98;

      const rSin = Math.sin(phi);
      let x = sx * rSin * parietalFlare * frontalNarrow;
      let z = cz * rSin * apLength - 0.11;
      let y = 0.28 + Math.cos(phi) * 0.84;

      // Temporal Fossa depression posterior to lateral orbital rim
      if (t > 0.36 && t < 0.72 && cz > 0.05 && cz < 0.62 && Math.abs(sx) > 0.55) {
        const tfFactor = Math.sin(((t - 0.36) / 0.36) * Math.PI);
        x *= 1 - 0.12 * tfFactor;
      }

      // Supraorbital Brow Ridge & Glabella
      if (t > 0.38 && t < 0.54 && cz > 0.68) {
        const browFactor = Math.sin(((t - 0.38) / 0.16) * Math.PI);
        z += browFactor * 0.068;
      }

      // Occipital protuberance & nuchal base tuck
      if (cz < -0.35 && t > 0.65) {
        const nuchal = (t - 0.65) / 0.35;
        y += nuchal * 0.32;
        z += nuchal * 0.26 * Math.abs(cz);
      }

      // Narrow Anterior Maxillary Face below orbits
      if (t > 0.66 && cz > 0.2) {
        const faceT = (t - 0.66) / 0.34;
        x *= 1 - 0.26 * faceT;
        z -= 0.04 * faceT * (1 - cz);
      }

      row.push(new THREE.Vector3(x, y, z));
    }
    craniumVerts.push(row);
  }
  b.addLoftedSurface(craniumVerts.slice(1), true, COLOR_VERMILION, COLOR_EMBER, rotMat, 1);

  // B. Paired Pyramidal Orbital Cavities + Continuous Cheekbone (Zygomatic) Quad Ribbon
  for (const side of [-1, 1]) {
    const buildOrbitRing = (scale: number, depthOffset: number) => {
      const pts: THREE.Vector3[] = [];
      const cx = side * 0.27;
      const cy = 0.06;
      const segs = 16;
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const ca = Math.cos(a);
        const sa = Math.sin(a);
        const lx = Math.sign(ca) * Math.pow(Math.abs(ca), 0.72) * 0.178 * scale;
        const ly = Math.sign(sa) * Math.pow(Math.abs(sa), 0.72) * 0.155 * scale;
        const tilt = -side * 0.14;
        const rx = lx * Math.cos(tilt) - ly * Math.sin(tilt);
        const ry = lx * Math.sin(tilt) + ly * Math.cos(tilt);
        const sweepBack = Math.max(0, side * rx) * 0.52 + (1 - Math.abs(sa)) * 0.02;
        pts.push(new THREE.Vector3(cx + rx, cy + ry, depthOffset - sweepBack));
      }
      return pts;
    };

    const orbitOuter = buildOrbitRing(1.0, 0.67);
    const orbitMid = buildOrbitRing(0.76, 0.54);
    const orbitDeep = buildOrbitRing(0.46, 0.43);
    b.addLoftedSurface([orbitOuter, orbitMid, orbitDeep], true, COLOR_AMBER, COLOR_EMBER, rotMat, 2);
    b.addPolyline(orbitOuter, true, COLOR_HIGHLIGHT, rotMat);

    // Sculpted Cheekbone (Zygomatic Bone & Arch quad ribbon tucked flush into temple)
    const archUpper = [
      new THREE.Vector3(side * 0.42, 0.11, 0.54),
      new THREE.Vector3(side * 0.46, -0.02, 0.49),
      new THREE.Vector3(side * 0.56, -0.07, 0.30),
      new THREE.Vector3(side * 0.59, -0.06, 0.08),
      new THREE.Vector3(side * 0.56, -0.04, -0.13),
    ];
    const archMid = [
      new THREE.Vector3(side * 0.39, -0.04, 0.56),
      new THREE.Vector3(side * 0.45, -0.10, 0.50),
      new THREE.Vector3(side * 0.54, -0.12, 0.30),
      new THREE.Vector3(side * 0.58, -0.10, 0.08),
      new THREE.Vector3(side * 0.55, -0.08, -0.13),
    ];
    const archLower = [
      new THREE.Vector3(side * 0.36, -0.19, 0.54),
      new THREE.Vector3(side * 0.43, -0.19, 0.47),
      new THREE.Vector3(side * 0.51, -0.17, 0.30),
      new THREE.Vector3(side * 0.56, -0.13, 0.08),
      new THREE.Vector3(side * 0.53, -0.11, -0.12),
    ];
    b.addLoftedSurface([archUpper, archMid, archLower], false, COLOR_AMBER, COLOR_VERMILION, rotMat, 1);

    // Mastoid Process & Auditory Meatus cone behind jaw hinge
    b.addCircleLoop(new THREE.Vector3(side * 0.57, -0.13, -0.18), 0.055, 0.068, 'x', 10, rotMat, COLOR_AMBER);
    b.addPolyline(
      [
        new THREE.Vector3(side * 0.58, -0.09, -0.25),
        new THREE.Vector3(side * 0.54, -0.32, -0.27),
        new THREE.Vector3(side * 0.47, -0.16, -0.37),
      ],
      false,
      COLOR_VERMILION,
      rotMat
    );
  }

  // C. Nasal Bridge + Piriform Aperture + Anterior Nasal Spine
  b.addPolyline(
    [
      new THREE.Vector3(0, 0.17, 0.72),
      new THREE.Vector3(-0.045, 0.09, 0.76),
      new THREE.Vector3(-0.055, 0.02, 0.78),
      new THREE.Vector3(-0.105, -0.13, 0.70),
      new THREE.Vector3(-0.085, -0.22, 0.68),
      new THREE.Vector3(0, -0.21, 0.715),
      new THREE.Vector3(0.085, -0.22, 0.68),
      new THREE.Vector3(0.105, -0.13, 0.70),
      new THREE.Vector3(0.055, 0.02, 0.78),
      new THREE.Vector3(0.045, 0.09, 0.76),
    ],
    true,
    COLOR_HIGHLIGHT,
    rotMat
  );
  b.addPolyline(
    [
      new THREE.Vector3(0, 0.17, 0.72),
      new THREE.Vector3(0, 0.02, 0.79),
      new THREE.Vector3(0, -0.21, 0.715),
    ],
    false,
    COLOR_AMBER,
    rotMat
  );

  // D. Maxilla Quad Surface Mesh (Cheekbone-to-alveolar continuity)
  const maxillaLevels: { yBase: number; width: number; zFwd: number; col: THREE.Color }[] = [
    { yBase: -0.20, width: 0.44, zFwd: 0.69, col: COLOR_VERMILION },
    { yBase: -0.29, width: 0.39, zFwd: 0.70, col: COLOR_VERMILION },
    { yBase: -0.37, width: 0.36, zFwd: 0.70, col: COLOR_VERMILION },
    { yBase: -0.43, width: 0.33, zFwd: 0.69, col: COLOR_AMBER },
  ];
  const maxRows: THREE.Vector3[][] = [];
  for (const ml of maxillaLevels) {
    const arc: THREE.Vector3[] = [];
    for (let i = 0; i <= 14; i++) {
      const u = (i / 14) * 2 - 1;
      const ang = u * Math.PI * 0.52;
      arc.push(
        new THREE.Vector3(
          Math.sin(ang) * ml.width,
          ml.yBase + Math.pow(Math.abs(u), 2.2) * 0.11,
          ml.zFwd * Math.cos(ang * 0.75) - u * u * 0.25
        )
      );
    }
    maxRows.push(arc);
  }
  b.addLoftedSurface(maxRows, false, COLOR_VERMILION, COLOR_EMBER, rotMat, 1);

  // E. True 3D Volumetric Quad-Lofted Mandible (Swept 4-corner jaw cross-section from Right Condyle -> Chin -> Left Condyle)
  const halfJawStations: { sideX: number; topY: number; topZ: number; botY: number; botZ: number; thickX: number }[] = [
    { sideX: 0.52, topY: -0.09, topZ: -0.10, botY: -0.19, botZ: -0.12, thickX: 0.030 }, // Condyle
    { sideX: 0.49, topY: -0.20, topZ: 0.00, botY: -0.40, botZ: -0.06, thickX: 0.032 },  // Notch / Mid Ramus
    { sideX: 0.47, topY: -0.24, topZ: 0.12, botY: -0.60, botZ: 0.04, thickX: 0.036 },  // Coronoid slope / Gonial angle
    { sideX: 0.41, topY: -0.42, topZ: 0.24, botY: -0.68, botZ: 0.18, thickX: 0.040 },  // Oblique line / Body rear
    { sideX: 0.32, topY: -0.52, topZ: 0.41, botY: -0.74, botZ: 0.36, thickX: 0.042 },  // Molar jaw body
    { sideX: 0.18, topY: -0.54, topZ: 0.59, botY: -0.80, botZ: 0.58, thickX: 0.042 },  // Premolar body
    { sideX: 0.00, topY: -0.55, topZ: 0.66, botY: -0.82, botZ: 0.67, thickX: 0.040 },  // Chin / Symphysis
  ];

  // Build continuous full arch: Right Condyle -> Chin -> Left Condyle
  const fullJawStations = [
    ...halfJawStations.slice(0, -1).map(s => ({ ...s, x: s.sideX })),
    { ...halfJawStations[halfJawStations.length - 1], x: 0 },
    ...halfJawStations.slice(0, -1).reverse().map(s => ({ ...s, x: -s.sideX })),
  ];

  const jawRings: THREE.Vector3[][] = [];
  for (const js of fullJawStations) {
    const innerShiftX = js.x === 0 ? 0 : -Math.sign(js.x) * js.thickX;
    const innerShiftZ = js.x === 0 ? -js.thickX * 1.1 : -js.thickX * 0.45;
    jawRings.push([
      new THREE.Vector3(js.x, js.topY, js.topZ),
      new THREE.Vector3(js.x + innerShiftX, js.topY, js.topZ + innerShiftZ),
      new THREE.Vector3(js.x + innerShiftX, js.botY, js.botZ + innerShiftZ),
      new THREE.Vector3(js.x, js.botY, js.botZ),
    ]);
  }
  b.addLoftedSurface(jawRings, true, COLOR_VERMILION, COLOR_AMBER, rotMat, 1);

  // Subtle Coronoid Process fin peaking cleanly upward behind the cheek on each side
  for (const side of [-1, 1]) {
    b.addPolyline(
      [
        new THREE.Vector3(side * 0.49, -0.20, 0.00),
        new THREE.Vector3(side * 0.45, -0.10, 0.08),
        new THREE.Vector3(side * 0.43, -0.30, 0.15),
      ],
      false,
      COLOR_HIGHLIGHT,
      rotMat
    );
  }

  // F. Sculpted Rounded Anatomical Tooth Crowns (12 Upper + 12 Lower curved oval enamel arches — ZERO boxy cubes)
  const archSlots = 12;
  for (let i = 0; i < archSlots; i++) {
    const u = ((i + 0.5) / archSlots) * 2 - 1;
    const absU = Math.abs(u);
    const angle = u * Math.PI * 0.48;
    const tx = Math.sin(angle) * 0.30;
    const tz = 0.68 * Math.cos(angle * 0.72) - absU * absU * 0.25;

    const isIncisor = absU < 0.34;
    const isCanine = absU >= 0.34 && absU < 0.52;
    const toothRx = isIncisor ? 0.020 : isCanine ? 0.022 : 0.026;
    const toothRy = isCanine ? 0.025 : isIncisor ? 0.022 : 0.017;

    // Upper & Lower rounded crown loops
    const upperCenter = new THREE.Vector3(tx, -0.455 + absU * absU * 0.05, tz);
    const lowerCenter = new THREE.Vector3(tx * 0.94, -0.495 + absU * absU * 0.05, tz - 0.015);
    const tMatU = rotMat.clone().multiply(new THREE.Matrix4().makeTranslation(upperCenter.x, upperCenter.y, upperCenter.z)).multiply(new THREE.Matrix4().makeRotationY(angle * 0.75));
    const tMatL = rotMat.clone().multiply(new THREE.Matrix4().makeTranslation(lowerCenter.x, lowerCenter.y, lowerCenter.z)).multiply(new THREE.Matrix4().makeRotationY(angle * 0.75));

    b.addCircleLoop(new THREE.Vector3(0, 0, 0), toothRx, toothRy, 'z', 8, tMatU, COLOR_HIGHLIGHT);
    b.addCircleLoop(new THREE.Vector3(0, 0, -0.016), toothRx * 0.85, toothRy * 0.85, 'z', 8, tMatU, COLOR_VERMILION);
    b.addCircleLoop(new THREE.Vector3(0, 0, 0), toothRx * 0.92, toothRy * 0.92, 'z', 8, tMatL, COLOR_AMBER);
  }

  return finalizeSegments('skull', b.segments, 1.32, true, theme, 0.16);
}

/**
 * 3. ARTIST'S PAINTBRUSH & PALETTE (Ortho UV Grid Kidney Board + Sculpted Paint Wells + Bold Studio Paintbrush — Ref 10 Inspired)
 */
function buildBrushShape(theme: 'light' | 'dark'): BakedSculptureShape {
  const b = new ShapeSegmentBuilder();

  // Tilted isometric studio angle showing full palette board thickness, paint domes, and diagonal bold paintbrush
  const palMat = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0.64, -0.36, 0.12));
  palMat.setPosition(0.0, -0.10, 0.0);

  // Smooth Kidney Palette signed boundary helper
  const palBoundary = (a: number): [number, number] => {
    // Smooth indented kidney waist on upper-left near thumbhole
    const notch = 1.0 - 0.25 * Math.exp(-Math.pow((Math.sin(a + 2.45) - 0.92) / 0.28, 2));
    return [Math.cos(a) * 1.42 * notch, Math.sin(a) * 0.98 * notch];
  };

  // Point-in-kidney test via radial angle interpolation
  const isInsidePalette = (x: number, z: number): boolean => {
    // Exclude thumb hole centered at (-0.64, -0.18) with rx=0.185, rz=0.125
    const thx = (x + 0.64) / 0.185;
    const thz = (z + 0.18) / 0.125;
    if (thx * thx + thz * thz < 1.02) return false;
    const ang = Math.atan2(z / 0.98, x / 1.42);
    const [bx, bz] = palBoundary(ang);
    return (x * x + z * z) < (bx * bx + bz * bz) * 0.97;
  };

  // A. Beveled Kidney Perimeter Rim (Top y=0.02, Bottom y=-0.045)
  const palPerimSegs = 44;
  const topPerim: THREE.Vector3[] = [];
  const botPerim: THREE.Vector3[] = [];
  for (let i = 0; i < palPerimSegs; i++) {
    const a = (i / palPerimSegs) * Math.PI * 2;
    const [px, pz] = palBoundary(a);
    topPerim.push(new THREE.Vector3(px, 0.02, pz));
    botPerim.push(new THREE.Vector3(px * 0.988, -0.045, pz * 0.988));
  }
  b.addLoftedSurface([botPerim, topPerim], true, COLOR_HIGHLIGHT, COLOR_EMBER, palMat, 2);

  // Clean Orthogonal UV Grid clipped neatly inside the wooden kidney board (Ref 10 visual signature!)
  const gridStep = 0.22;
  const fineStep = 0.06;
  for (let gx = -1.32; gx <= 1.32; gx += gridStep) {
    let run: THREE.Vector3[] = [];
    for (let gz = -0.96; gz <= 0.96; gz += fineStep) {
      if (isInsidePalette(gx, gz)) {
        run.push(new THREE.Vector3(gx, 0.02, gz));
      } else if (run.length >= 2) {
        b.addPolyline(run, false, COLOR_EMBER, palMat);
        run = [];
      } else {
        run = [];
      }
    }
    if (run.length >= 2) b.addPolyline(run, false, COLOR_EMBER, palMat);
  }
  for (let gz = -0.88; gz <= 0.88; gz += gridStep) {
    let run: THREE.Vector3[] = [];
    for (let gx = -1.40; gx <= 1.40; gx += fineStep) {
      if (isInsidePalette(gx, gz)) {
        run.push(new THREE.Vector3(gx, 0.02, gz));
      } else if (run.length >= 2) {
        b.addPolyline(run, false, COLOR_EMBER, palMat);
        run = [];
      } else {
        run = [];
      }
    }
    if (run.length >= 2) b.addPolyline(run, false, COLOR_EMBER, palMat);
  }

  // Elliptical Beveled Thumb Cutout
  b.addCircleLoop(new THREE.Vector3(-0.64, 0.022, -0.18), 0.175, 0.12, 'y', 16, palMat, COLOR_HIGHLIGHT);
  b.addCircleLoop(new THREE.Vector3(-0.64, -0.045, -0.18), 0.17, 0.115, 'y', 16, palMat, COLOR_EMBER);

  // B. 7 Sculpted Oil Paint Mounds cleanly arrayed around palette edge
  const paintWells: [number, number, number][] = [
    [-0.98, -0.22, 0.14],
    [-0.64, -0.60, 0.15],
    [-0.08, -0.70, 0.155],
    [0.50, -0.62, 0.15],
    [0.98, -0.24, 0.145],
    [0.98, 0.28, 0.145],
    [0.44, 0.66, 0.15],
  ];
  for (const [wx, wz, wr] of paintWells) {
    const moundRings: THREE.Vector3[][] = [];
    const latSteps = 4;
    const radSegs = 12;
    for (let il = 0; il <= latSteps; il++) {
      const f = il / latSteps;
      const r = wr * Math.cos(f * Math.PI * 0.48);
      const y = 0.02 + Math.sin(f * Math.PI * 0.5) * wr * 0.62;
      const ring: THREE.Vector3[] = [];
      for (let ir = 0; ir < radSegs; ir++) {
        const a = (ir / radSegs) * Math.PI * 2;
        ring.push(new THREE.Vector3(wx + Math.cos(a) * r, y, wz + Math.sin(a) * r));
      }
      moundRings.push(ring);
    }
    b.addLoftedSurface(moundRings, true, COLOR_AMBER, COLOR_HIGHLIGHT, palMat, 2);
  }

  // C. Bold Expressive Artist's Paintbrush poised dynamically diagonally above the palette (clear separation from paint mounds)
  const brushLocal = palMat
    .clone()
    .multiply(new THREE.Matrix4().makeTranslation(-0.16, 0.42, 0.14))
    .multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0.18, 0.22, -Math.PI / 2 + 0.32)));

  const radSegs = 14;
  const brushStations: { y: number; rx: number; rz: number; col: THREE.Color }[] = [
    { y: -1.56, rx: 0.018, rz: 0.018, col: COLOR_EMBER }, // Tapered tail butt
    { y: -1.18, rx: 0.042, rz: 0.042, col: COLOR_VERMILION },
    { y: -0.72, rx: 0.068, rz: 0.068, col: COLOR_VERMILION },
    { y: -0.22, rx: 0.092, rz: 0.092, col: COLOR_VERMILION },
    { y: 0.28, rx: 0.102, rz: 0.100, col: COLOR_VERMILION }, // Belly swell before ferrule
    { y: 0.54, rx: 0.092, rz: 0.088, col: COLOR_EMBER },
    // Crimped Metal Ferrule
    { y: 0.55, rx: 0.100, rz: 0.092, col: COLOR_HIGHLIGHT },
    { y: 0.65, rx: 0.102, rz: 0.090, col: COLOR_AMBER },
    { y: 0.69, rx: 0.092, rz: 0.080, col: COLOR_HIGHLIGHT },
    { y: 0.73, rx: 0.103, rz: 0.080, col: COLOR_AMBER },
    { y: 0.87, rx: 0.105, rz: 0.068, col: COLOR_HIGHLIGHT },
    // Plush Tapered Filbert Bristle Head + Wet Paint Load Tip
    { y: 0.89, rx: 0.102, rz: 0.062, col: COLOR_VERMILION },
    { y: 1.04, rx: 0.122, rz: 0.056, col: COLOR_AMBER },
    { y: 1.18, rx: 0.108, rz: 0.046, col: COLOR_HIGHLIGHT },
    { y: 1.30, rx: 0.066, rz: 0.030, col: COLOR_HIGHLIGHT },
    { y: 1.38, rx: 0.018, rz: 0.012, col: COLOR_HIGHLIGHT },
  ];

  const brushRings: THREE.Vector3[][] = [];
  for (const st of brushStations) {
    const ring: THREE.Vector3[] = [];
    for (let i = 0; i < radSegs; i++) {
      const a = (i / radSegs) * Math.PI * 2;
      ring.push(new THREE.Vector3(Math.cos(a) * st.rx, st.y, Math.sin(a) * st.rz));
    }
    brushRings.push(ring);
    b.addPolyline(ring, true, st.col, brushLocal);
  }
  for (let i = 0; i < radSegs; i += 2) {
    const rib = brushRings.map(r => r[i]);
    b.addPolyline(rib, false, i % 4 === 0 ? COLOR_HIGHLIGHT : COLOR_VERMILION, brushLocal);
  }

  return finalizeSegments('brush', b.segments, 1.56, true, theme, 0.04);
}

/**
 * 4. CLASSIC CORDED TWO-BUTTON COMPUTER MOUSE (Dense Quad UV Mesh, Left/Right Split Click Seam, NO Scroll Ball/Wheel & S-Curve Cord)
 */
function buildMouseShape(theme: 'light' | 'dark'): BakedSculptureShape {
  const b = new ShapeSegmentBuilder();
  const rotMat = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0.38, -0.78, 0.16));

  const halfL = 1.08;
  const maxHalfW = 0.64;

  const halfWidthAt = (zn: number): number => {
    const edgeRound = Math.sqrt(Math.max(0.001, 1 - zn * zn * 0.992));
    const ergoTaper = 0.88 + 0.12 * zn - 0.04 * zn * zn;
    return maxHalfW * edgeRound * ergoTaper;
  };

  // A. Smooth Classic Two-Button Mouse Dome Quad UV Surface (zn: -1 front nose .. +1 rear heel, ZERO Scroll Ball/Slot!)
  const zStations = 20;
  const uCross = 16;
  const mouseGrid: THREE.Vector3[][] = [];

  for (let iz = 0; iz <= zStations; iz++) {
    const tz = iz / zStations;
    const zn = tz * 2 - 1;
    const z = zn * halfL;
    const localHalfW = halfWidthAt(zn);

    const frontSlope = zn < 0 ? Math.pow(1 + zn, 0.62) : 1.0;
    const rearDrop = zn >= 0 ? Math.pow(Math.max(0, 1 - zn), 0.56) : 1.0;
    const centerPeak = 0.54 * frontSlope * rearDrop * (1 + 0.14 * Math.sin((zn + 0.35) * Math.PI * 0.5));

    const row: THREE.Vector3[] = [];
    for (let iu = 0; iu <= uCross; iu++) {
      const tu = iu / uCross;
      const un = tu * 2 - 1;
      const x = un * localHalfW;
      const domeArch = Math.pow(Math.max(0, 1 - un * un), 0.58);
      const y = 0.04 + domeArch * centerPeak;
      row.push(new THREE.Vector3(x, y, z));
    }
    mouseGrid.push(row);
  }

  // Transverse quad ribs + emphasized Left/Right button horizontal split seam at iz = 6
  for (let iz = 1; iz < mouseGrid.length - 1; iz++) {
    const isSeam = iz === 6;
    b.addPolyline(
      mouseGrid[iz],
      false,
      isSeam ? COLOR_HIGHLIGHT : iz % 2 === 0 ? COLOR_VERMILION : COLOR_EMBER,
      rotMat
    );
  }

  // Longitudinal quad ribs along the dome
  for (let iu = 0; iu <= uCross; iu++) {
    const rib = mouseGrid.map(row => row[iu]);
    const isRim = iu === 0 || iu === uCross;
    b.addPolyline(
      rib,
      false,
      isRim ? COLOR_HIGHLIGHT : iu % 2 === 0 ? COLOR_AMBER : COLOR_VERMILION,
      rotMat
    );
  }

  // Crisp emphasized Left/Right two-button split line ONLY in the front button deck (iz: 0 -> 6)
  const frontButtonSplit = mouseGrid.slice(0, 7).map(row => row[uCross / 2]);
  b.addPolyline(frontButtonSplit, false, COLOR_HIGHLIGHT, rotMat);

  // B. Crisp Flat Desk Base Skirt Perimeter (y = 0)
  const baseRing: THREE.Vector3[] = [];
  const baseSegs = 36;
  for (let i = 0; i < baseSegs; i++) {
    const a = (i / baseSegs) * Math.PI * 2;
    const zn = Math.sin(a);
    const w = halfWidthAt(zn);
    baseRing.push(new THREE.Vector3(Math.cos(a) * w, 0.0, zn * halfL));
  }
  b.addPolyline(baseRing, true, COLOR_HIGHLIGHT, rotMat);

  for (let iz = 1; iz < mouseGrid.length - 1; iz += 2) {
    const leftEdge = mouseGrid[iz][0];
    const rightEdge = mouseGrid[iz][uCross];
    b.addPolyline([new THREE.Vector3(leftEdge.x, 0.0, leftEdge.z), leftEdge], false, COLOR_EMBER, rotMat);
    b.addPolyline([new THREE.Vector3(rightEdge.x, 0.0, rightEdge.z), rightEdge], false, COLOR_EMBER, rotMat);
  }

  // C. Classic S-Curved Cylindrical Wireframe USB Cable sweeping cleanly from the front nose
  const cordCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.0, 0.08, -1.07),
    new THREE.Vector3(-0.04, 0.06, -1.38),
    new THREE.Vector3(-0.34, 0.05, -1.66),
    new THREE.Vector3(-0.82, 0.05, -1.78),
    new THREE.Vector3(-1.12, 0.05, -2.08),
    new THREE.Vector3(-1.10, 0.05, -2.54),
    new THREE.Vector3(-1.46, 0.05, -2.92),
    new THREE.Vector3(-2.04, 0.05, -3.02),
  ]);
  const cordSteps = 28;
  const cordSides = 6;
  const cordR = 0.036;
  const cordFrames = cordCurve.computeFrenetFrames(cordSteps, false);
  const cordRings: THREE.Vector3[][] = [];
  for (let ic = 0; ic <= cordSteps; ic++) {
    const pt = cordCurve.getPointAt(ic / cordSteps);
    const n = cordFrames.normals[ic];
    const bi = cordFrames.binormals[ic];
    const ring: THREE.Vector3[] = [];
    for (let ir = 0; ir < cordSides; ir++) {
      const ang = (ir / cordSides) * Math.PI * 2;
      const v = pt
        .clone()
        .addScaledVector(n, Math.cos(ang) * cordR)
        .addScaledVector(bi, Math.sin(ang) * cordR);
      ring.push(v);
    }
    cordRings.push(ring);
  }
  b.addLoftedSurface(cordRings, true, COLOR_AMBER, COLOR_VERMILION, rotMat, 1);

  return finalizeSegments('mouse', b.segments, 1.56, true, theme, 0.02);
}

/**
 * 5. APPLE MAGIC KEYBOARD (Made-to-Spec CAD — Blank Precision Chiclet Grid, NO "QWERTY" Text, Unibody Wedge + Touch ID + Inverted-T)
 */
function buildKeyboardShape(theme: 'light' | 'dark'): BakedSculptureShape {
  const b = new ShapeSegmentBuilder();
  const rotMat = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0.64, -0.44, 0.14));

  // Real Apple Magic Keyboard compact dimensions (278.9mm x 114.9mm x 10.9mm -> 4.1mm)
  const W = 2.94;
  const D = 1.24;
  const tiltY = (z: number) => ((D * 0.5 - z) / D) * 0.115;

  // Precision milled aluminum unibody shell (beveled front lip to subtle rear wedge)
  const topDeckPts = [
    new THREE.Vector3(-W * 0.5, tiltY(-D * 0.5), -D * 0.5),
    new THREE.Vector3(W * 0.5, tiltY(-D * 0.5), -D * 0.5),
    new THREE.Vector3(W * 0.5, tiltY(D * 0.5), D * 0.5),
    new THREE.Vector3(-W * 0.5, tiltY(D * 0.5), D * 0.5),
  ];
  const botDeckPts = [
    new THREE.Vector3(-W * 0.5, -0.025, -D * 0.5),
    new THREE.Vector3(W * 0.5, -0.025, -D * 0.5),
    new THREE.Vector3(W * 0.5, -0.025, D * 0.5),
    new THREE.Vector3(-W * 0.5, -0.025, D * 0.5),
  ];
  b.addPolyline(topDeckPts, true, COLOR_HIGHLIGHT, rotMat);
  b.addPolyline(botDeckPts, true, COLOR_EMBER, rotMat);
  for (let i = 0; i < 4; i++) {
    b.addPolyline([botDeckPts[i], topDeckPts[i]], false, COLOR_AMBER, rotMat);
  }

  // Rear Lightning port cutout + power toggle slider on back vertical aluminum edge
  b.addBoxEdges(0, 0.055, -D * 0.5, 0.14, 0.04, 0.01, rotMat, COLOR_HIGHLIGHT, 1);
  b.addBoxEdges(1.18, 0.055, -D * 0.5, 0.09, 0.032, 0.01, rotMat, COLOR_AMBER, 1);

  // Recessed precision deck keywell border
  b.addPolyline(
    [
      new THREE.Vector3(-1.39, tiltY(-0.54) + 0.004, -0.54),
      new THREE.Vector3(1.39, tiltY(-0.54) + 0.004, -0.54),
      new THREE.Vector3(1.39, tiltY(0.55) + 0.004, 0.55),
      new THREE.Vector3(-1.39, tiltY(0.55) + 0.004, 0.55),
    ],
    true,
    COLOR_VERMILION,
    rotMat
  );

  const unit = 0.188;
  const startX = -1.363;

  // Row 0: Half-height Function row (Esc + F1..F12 + circular Touch ID / Lock sensor key top right!)
  const fUnit = (14.5 * unit) / 14;
  for (let i = 0; i < 14; i++) {
    const cx = startX + (i + 0.5) * fUnit;
    const cz = -0.47;
    const kw = fUnit - 0.024;
    const kd = 0.095;
    const ky = tiltY(cz) + 0.016;
    b.addBoxEdges(cx, ky, cz, kw, 0.022, kd, rotMat, COLOR_VERMILION, 0.94);
    if (i === 13) {
      // Precision recessed Touch ID circular sensor ring on top-right key
      b.addCircleLoop(new THREE.Vector3(cx, ky + 0.014, cz), 0.036, 0.036, 'y', 12, rotMat, COLOR_HIGHLIGHT);
    }
  }

  // Rows 1-4: Full US/UK ISO/ANSI precision blank chiclet scissor-switch keycap blocks (NO etched QWERTY text!)
  const rowSpecs: { z: number; widths: number[] }[] = [
    { z: -0.30, widths: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5] },
    { z: -0.11, widths: [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1] },
    { z: 0.08, widths: [1.75, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.75] },
    { z: 0.27, widths: [2.25, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.25] },
  ];

  for (let rIdx = 0; rIdx < rowSpecs.length; rIdx++) {
    let curX = startX;
    const { z, widths } = rowSpecs[rIdx];
    const kd = 0.158;
    for (let cIdx = 0; cIdx < widths.length; cIdx++) {
      const uW = widths[cIdx];
      const w = uW * unit - 0.026;
      const cx = curX + (uW * unit) * 0.5;
      const ky = tiltY(z) + 0.018;
      b.addBoxEdges(cx, ky, z, w, 0.026, kd, rotMat, COLOR_VERMILION, 0.94);
      // Tactile F & J homing bars on Row 3 indices 4 & 7
      if (rIdx === 2 && (cIdx === 4 || cIdx === 7)) {
        b.addPolyline(
          [
            new THREE.Vector3(cx - 0.032, ky + 0.015, z + 0.044),
            new THREE.Vector3(cx + 0.032, ky + 0.015, z + 0.044),
          ],
          false,
          COLOR_HIGHLIGHT,
          rotMat
        );
      }
      curX += uW * unit;
    }
  }

  // Row 5: Apple Mac Bottom Modifier Row + Spacebar + Apple Inverted-T Arrow Cluster
  const bottomZ = 0.46;
  const modWidths = [1, 1, 1, 1.25, 5.0, 1.25, 1];
  let bX = startX;
  for (let i = 0; i < modWidths.length; i++) {
    const uW = modWidths[i];
    const w = uW * unit - 0.026;
    const cx = bX + (uW * unit) * 0.5;
    const ky = tiltY(bottomZ) + 0.018;
    const isSpace = i === 4;
    b.addBoxEdges(cx, ky, bottomZ, w, 0.026, 0.16, rotMat, isSpace ? COLOR_AMBER : COLOR_VERMILION, 0.94);
    bX += uW * unit;
  }

  // Inverted-T half-height Apple arrow keys
  const arrowStartX = bX;
  const arrowW = unit - 0.026;
  const kyArrow = tiltY(bottomZ) + 0.018;
  b.addBoxEdges(arrowStartX + unit * 0.5, kyArrow, bottomZ + 0.04, arrowW, 0.024, 0.075, rotMat, COLOR_AMBER, 0.94);
  b.addBoxEdges(arrowStartX + unit * 1.5, kyArrow + 0.004, bottomZ - 0.042, arrowW, 0.024, 0.072, rotMat, COLOR_AMBER, 0.94);
  b.addBoxEdges(arrowStartX + unit * 1.5, kyArrow, bottomZ + 0.04, arrowW, 0.024, 0.072, rotMat, COLOR_AMBER, 0.94);
  b.addBoxEdges(arrowStartX + unit * 2.5, kyArrow, bottomZ + 0.04, arrowW, 0.024, 0.075, rotMat, COLOR_AMBER, 0.94);

  return finalizeSegments('keyboard', b.segments, 1.64, true, theme, 0.06);
}

/**
 * 6. BAUER HOCKEY BOOT QUAD ROLLERSKATE WITH AIRWAVE WHEELS (Made-to-Spec Contoured 3D Foot-Last Loft — ZERO Toe Stopper)
 */
function buildSkateShape(theme: 'light' | 'dark'): BakedSculptureShape {
  const b = new ShapeSegmentBuilder();
  // Clean heroic 3/4 profile separating all 4 Airwave wheels, aluminum quad plate, trucks & Bauer boot curve
  const rotMat = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0.18, -0.44, -0.02));

  // A. Smooth High-Resolution Bauer Hockey Boot Shell (17 contoured anatomical foot-last stations)
  interface BootStation {
    x: number;
    yBot: number;
    yTop: number;
    halfW: number;
    upperPinch: number;
  }
  const bootStations: BootStation[] = [
    { x: -0.78, yBot: 0.02, yTop: 0.34, halfW: 0.19, upperPinch: 0.86 }, // Rounded heel counter rear
    { x: -0.72, yBot: -0.09, yTop: 0.56, halfW: 0.22, upperPinch: 0.82 }, // Lower Achilles tendon cuff
    { x: -0.62, yBot: -0.12, yTop: 0.72, halfW: 0.24, upperPinch: 0.80 }, // Padded Achilles guard peak
    { x: -0.48, yBot: -0.12, yTop: 0.80, halfW: 0.26, upperPinch: 0.80 }, // Rear ankle collar
    { x: -0.34, yBot: -0.11, yTop: 0.84, halfW: 0.265, upperPinch: 0.82 }, // Malleolus ankle bolster
    { x: -0.20, yBot: -0.10, yTop: 0.82, halfW: 0.255, upperPinch: 0.84 }, // Top lace eyelet collar
    { x: -0.06, yBot: -0.08, yTop: 0.68, halfW: 0.245, upperPinch: 0.82 }, // Throat transition
    { x: 0.08, yBot: -0.10, yTop: 0.54, halfW: 0.245, upperPinch: 0.78 }, // Mid-instep lacing slope
    { x: 0.24, yBot: -0.12, yTop: 0.41, halfW: 0.255, upperPinch: 0.76 }, // Lower instep
    { x: 0.40, yBot: -0.14, yTop: 0.31, halfW: 0.268, upperPinch: 0.75 }, // Forefoot vamp
    { x: 0.56, yBot: -0.14, yTop: 0.26, halfW: 0.278, upperPinch: 0.76 }, // Toe box rim
    { x: 0.72, yBot: -0.14, yTop: 0.24, halfW: 0.275, upperPinch: 0.78 }, // Molded hockey toe box
    { x: 0.86, yBot: -0.13, yTop: 0.21, halfW: 0.252, upperPinch: 0.78 }, // Rounded front toe cap
    { x: 0.98, yBot: -0.11, yTop: 0.16, halfW: 0.205, upperPinch: 0.78 }, // Toe taper
    { x: 1.06, yBot: -0.06, yTop: 0.08, halfW: 0.125, upperPinch: 0.82 }, // Molded front bumper
  ];

  const crossSegs = 16;
  const bootRings: THREE.Vector3[][] = [];
  for (const st of bootStations) {
    const ring: THREE.Vector3[] = [];
    const midY = (st.yBot + st.yTop) * 0.5;
    const radY = (st.yTop - st.yBot) * 0.5;
    for (let i = 0; i < crossSegs; i++) {
      const a = (i / crossSegs) * Math.PI * 2;
      const cy = Math.cos(a);
      const sz = Math.sin(a);
      const y = midY + cy * radY;
      const pinch = cy > 0 ? 1 - (1 - st.upperPinch) * cy : 1;
      const z = Math.sign(sz) * Math.pow(Math.abs(sz), 0.76) * st.halfW * pinch;
      ring.push(new THREE.Vector3(st.x, y, z));
    }
    bootRings.push(ring);
  }
  b.addLoftedSurface(bootRings, true, COLOR_VERMILION, COLOR_EMBER, rotMat, 1);

  // Plush Curved Padded Bauer Felt Tongue hugging the ankle throat smoothly (no stiff fins!)
  const tongueRows: THREE.Vector3[][] = [];
  for (let i = 0; i <= 7; i++) {
    const t = i / 7;
    // Sweeps from toe throat (x=0.44, y=0.29) up & gently folding forward over top collar lip
    const x = 0.44 - t * 0.52 + Math.pow(Math.max(0, t - 0.65), 2) * 0.55;
    const y = 0.29 + Math.sin(t * Math.PI * 0.58) * 0.60;
    const halfSpan = 0.12 + Math.sin(t * Math.PI) * 0.035;
    tongueRows.push([
      new THREE.Vector3(x, y - 0.015, -halfSpan),
      new THREE.Vector3(x + 0.025, y + 0.012, -halfSpan * 0.48),
      new THREE.Vector3(x + 0.038, y + 0.022, 0),
      new THREE.Vector3(x + 0.025, y + 0.012, halfSpan * 0.48),
      new THREE.Vector3(x, y - 0.015, halfSpan),
    ]);
  }
  b.addLoftedSurface(tongueRows, false, COLOR_AMBER, COLOR_HIGHLIGHT, rotMat, 1);

  // Signature Bauer Thermoformed Lateral Quarter Ribs hugging exact boot contours
  for (const side of [-1, 1]) {
    b.addPolyline(
      [
        new THREE.Vector3(-0.62, 0.52, side * 0.23),
        new THREE.Vector3(-0.34, 0.58, side * 0.26),
        new THREE.Vector3(0.02, 0.42, side * 0.245),
        new THREE.Vector3(0.36, 0.20, side * 0.245),
      ],
      false,
      COLOR_HIGHLIGHT,
      rotMat
    );
    b.addPolyline(
      [
        new THREE.Vector3(-0.69, 0.28, side * 0.22),
        new THREE.Vector3(-0.32, 0.34, side * 0.265),
        new THREE.Vector3(0.14, 0.18, side * 0.255),
        new THREE.Vector3(0.66, 0.06, side * 0.275),
      ],
      false,
      COLOR_AMBER,
      rotMat
    );
  }

  // Criss-Cross Hockey Laces & Brass Eyelets seated cleanly along throat
  for (let i = 0; i < 6; i++) {
    const t = i / 5;
    const x0 = 0.48 - t * 0.48;
    const y0 = 0.29 + t * 0.44;
    const w = 0.135;
    b.addCircleLoop(new THREE.Vector3(x0, y0, -w), 0.018, 0.018, 'z', 6, rotMat, COLOR_AMBER);
    b.addCircleLoop(new THREE.Vector3(x0, y0, w), 0.018, 0.018, 'z', 6, rotMat, COLOR_AMBER);
    if (i < 5) {
      const nextX = 0.48 - ((i + 1) / 5) * 0.48;
      const nextY = 0.29 + ((i + 1) / 5) * 0.44;
      b.addPolyline([new THREE.Vector3(x0, y0, -w), new THREE.Vector3(nextX, nextY, w)], false, COLOR_HIGHLIGHT, rotMat);
      b.addPolyline([new THREE.Vector3(x0, y0, w), new THREE.Vector3(nextX, nextY, -w)], false, COLOR_HIGHLIGHT, rotMat);
    }
  }

  // B. Precision Milled Outsole + Full-Length Aluminum Quad Plate (ZERO TOE STOPPER!)
  const solePts: THREE.Vector3[] = [];
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    const sx = Math.cos(a) * 0.90 + 0.14;
    const sz = Math.sin(a) * (0.22 + 0.05 * Math.max(0, Math.cos(a)));
    solePts.push(new THREE.Vector3(sx, -0.14, sz));
  }
  const platePts = solePts.map(p => new THREE.Vector3(p.x * 0.90 + 0.04, -0.21, p.z * 0.78));
  b.addLoftedSurface([solePts, platePts], true, COLOR_HIGHLIGHT, COLOR_EMBER, rotMat, 2);

  // Double-Action Kingpins, Urethane Cushions & Sculpted 3D Cast Truck Hangers (NO toe stopper!)
  const rearTruckX = -0.44;
  const frontTruckX = 0.56;
  for (const tx of [rearTruckX, frontTruckX]) {
    const lean = tx > 0 ? 0.10 : -0.10;
    const pivotBase = new THREE.Vector3(tx - lean * 1.4, -0.21, 0);
    const axleY = -0.56;
    const axleX = tx + lean;

    // Kingpin & twin conical urethane cushions
    b.addPolyline([new THREE.Vector3(tx, -0.21, 0), new THREE.Vector3(axleX, axleY, 0)], false, COLOR_HIGHLIGHT, rotMat);
    b.addCircleLoop(new THREE.Vector3(tx + lean * 0.35, -0.32, 0), 0.075, 0.075, 'y', 10, rotMat, COLOR_AMBER);
    b.addCircleLoop(new THREE.Vector3(tx + lean * 0.65, -0.43, 0), 0.075, 0.075, 'y', 10, rotMat, COLOR_AMBER);

    // 3D Tapered Truck Hanger Bridge (axle bar -> pivot arm -> kingpin housing)
    const hangerRings = [
      [
        new THREE.Vector3(axleX - 0.045, axleY + 0.04, -0.28),
        new THREE.Vector3(axleX + 0.045, axleY + 0.04, -0.28),
        new THREE.Vector3(axleX + 0.045, axleY - 0.04, -0.28),
        new THREE.Vector3(axleX - 0.045, axleY - 0.04, -0.28),
      ],
      [
        new THREE.Vector3(axleX - 0.06, axleY + 0.065, 0),
        new THREE.Vector3(axleX + 0.06, axleY + 0.065, 0),
        new THREE.Vector3(axleX + 0.06, axleY - 0.055, 0),
        new THREE.Vector3(axleX - 0.06, axleY - 0.055, 0),
      ],
      [
        new THREE.Vector3(axleX - 0.045, axleY + 0.04, 0.28),
        new THREE.Vector3(axleX + 0.045, axleY + 0.04, 0.28),
        new THREE.Vector3(axleX + 0.045, axleY - 0.04, 0.28),
        new THREE.Vector3(axleX - 0.045, axleY - 0.04, 0.28),
      ],
    ];
    b.addLoftedSurface(hangerRings, true, COLOR_AMBER, COLOR_VERMILION, rotMat, 1);
    // Diagonal pivot arm into pivot cup
    b.addPolyline([new THREE.Vector3(axleX, axleY, 0), pivotBase], false, COLOR_HIGHLIGHT, rotMat);
    // Full solid steel axle rod
    b.addPolyline([new THREE.Vector3(axleX, axleY, -0.51), new THREE.Vector3(axleX, axleY, 0.51)], false, COLOR_HIGHLIGHT, rotMat);
  }

  // C. Four Wide 65mm x 42mm Smooth Lathe-Profiled Airwave Quad Wheels (Translucent Barrel + Concentric Core — ZERO Spokes!)
  const wheelCoords: [number, number][] = [
    [rearTruckX - 0.10, -0.39],
    [rearTruckX - 0.10, 0.39],
    [frontTruckX + 0.10, -0.39],
    [frontTruckX + 0.10, 0.39],
  ];

  for (const [wx, wz] of wheelCoords) {
    const faceSign = wz > 0 ? 1 : -1;
    const tireSegs = 24;
    const zSlices: { dz: number; r: number }[] = [
      { dz: -faceSign * 0.052, r: 0.092 },
      { dz: -faceSign * 0.098, r: 0.145 },
      { dz: -faceSign * 0.106, r: 0.215 },
      { dz: -faceSign * 0.088, r: 0.262 },
      { dz: 0.0, r: 0.268 },
      { dz: faceSign * 0.088, r: 0.262 },
      { dz: faceSign * 0.106, r: 0.215 },
      { dz: faceSign * 0.098, r: 0.145 },
      { dz: faceSign * 0.058, r: 0.105 },
      { dz: faceSign * 0.045, r: 0.052 },
    ];
    const tireRings: THREE.Vector3[][] = [];
    for (const sl of zSlices) {
      const ring: THREE.Vector3[] = [];
      for (let i = 0; i < tireSegs; i++) {
        const a = (i / tireSegs) * Math.PI * 2;
        ring.push(new THREE.Vector3(wx + Math.cos(a) * sl.r, -0.56 + Math.sin(a) * sl.r, wz + sl.dz));
      }
      tireRings.push(ring);
    }
    b.addLoftedSurface(tireRings, true, COLOR_VERMILION, COLOR_EMBER, rotMat, 2);

    const outerHubMat = rotMat.clone().multiply(new THREE.Matrix4().makeTranslation(wx, -0.56, wz));
    b.addCircleLoop(new THREE.Vector3(0, 0, faceSign * 0.098), 0.145, 0.145, 'z', 20, outerHubMat, COLOR_HIGHLIGHT);
    b.addCircleLoop(new THREE.Vector3(0, 0, faceSign * 0.058), 0.105, 0.105, 'z', 16, outerHubMat, COLOR_AMBER);
    b.addCircleLoop(new THREE.Vector3(0, 0, faceSign * 0.045), 0.052, 0.052, 'z', 12, outerHubMat, COLOR_HIGHLIGHT);
  }

  return finalizeSegments('skate', b.segments, 1.44, true, theme, 0.18);
}

/**
 * 7. HUMAN BRAIN (Unified Spherified-Quad Cortical Manifold, Deep Meandering Sulci/Gyri, Striated Cerebellum & Brainstem)
 */
function buildBrainShape(theme: 'light' | 'dark'): BakedSculptureShape {
  const b = new ShapeSegmentBuilder();
  // Clean heroic 3/4 lateral profile: Frontal (-x) slightly angled forward, Occipital (+x) & Cerebellum crisp behind
  const rotMat = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0.15, 0.28, -0.02));

  // Analytical curved lateral-view sulcus splines in normalized cortex space (nx in [-1, 1], ny in [-1, 1])
  // Used both to carve 3D folds into BOTH hemispheres and to trace recessed cortical fissure lines
  const sulcusDefs: {
    pts: [number, number][];
    width: number;
    depth: number;
    drawHighlight: boolean;
  }[] = [
    // 1. Deep Sylvian (Lateral) Fissure separating Temporal Lobe below from Frontal/Parietal above
    {
      pts: [
        [-0.66, -0.18],
        [-0.42, -0.05],
        [-0.12, 0.07],
        [0.18, 0.16],
        [0.44, 0.24],
      ],
      width: 0.115,
      depth: 0.145,
      drawHighlight: true,
    },
    // 2. Central Sulcus (Rolando) winding obliquely from superior crown toward Sylvian fissure
    {
      pts: [
        [0.06, 0.88],
        [-0.02, 0.66],
        [-0.08, 0.44],
        [-0.16, 0.22],
      ],
      width: 0.10,
      depth: 0.115,
      drawHighlight: true,
    },
    // 3. Precentral & Superior Frontal winding fold
    {
      pts: [
        [-0.24, 0.80],
        [-0.32, 0.56],
        [-0.48, 0.38],
        [-0.68, 0.22],
        [-0.82, 0.04],
      ],
      width: 0.095,
      depth: 0.10,
      drawHighlight: true,
    },
    // 4. Middle / Inferior Frontal curved fold
    {
      pts: [
        [-0.78, 0.34],
        [-0.58, 0.16],
        [-0.42, 0.18],
        [-0.30, 0.04],
      ],
      width: 0.09,
      depth: 0.095,
      drawHighlight: false,
    },
    // 5. Postcentral & Intraparietal sweeping arch
    {
      pts: [
        [0.34, 0.78],
        [0.24, 0.54],
        [0.12, 0.38],
        [0.32, 0.28],
        [0.56, 0.18],
      ],
      width: 0.095,
      depth: 0.10,
      drawHighlight: true,
    },
    // 6. Parieto-Occipital & Occipital meandering fold
    {
      pts: [
        [0.58, 0.56],
        [0.50, 0.36],
        [0.68, 0.20],
        [0.80, 0.02],
        [0.68, -0.14],
      ],
      width: 0.095,
      depth: 0.095,
      drawHighlight: false,
    },
    // 7. Superior Temporal Sulcus paralleling Sylvian cleft across Temporal thumb
    {
      pts: [
        [-0.56, -0.34],
        [-0.30, -0.22],
        [0.02, -0.10],
        [0.34, -0.02],
        [0.58, 0.04],
      ],
      width: 0.095,
      depth: 0.11,
      drawHighlight: true,
    },
    // 8. Inferior Temporal lower contour fold
    {
      pts: [
        [-0.44, -0.52],
        [-0.14, -0.40],
        [0.16, -0.26],
        [0.42, -0.16],
      ],
      width: 0.09,
      depth: 0.09,
      drawHighlight: false,
    },
  ];

  const sampledSulci = sulcusDefs.map(def => {
    const curve = new THREE.CatmullRomCurve3(def.pts.map(([x, y]) => new THREE.Vector3(x, y, 0)));
    return {
      ...def,
      samples: Array.from({ length: 18 }, (_, i) => {
        const p = curve.getPoint(i / 17);
        return new THREE.Vector2(p.x, p.y);
      }),
    };
  });

  // Evaluate nearest anatomical sulcus distance, depth & tangent push in (nx, ny) space
  const evalSulcusField = (nx: number, ny: number, sideSign: number) => {
    // Subtle biological left/right asymmetry so hemispheres don't look artificially mirrored
    const asymX = nx + sideSign * 0.028 * Math.sin(ny * 4.2);
    const asymY = ny + sideSign * 0.024 * Math.cos(nx * 3.8);

    let maxValley = 0;
    let pullX = 0;
    let pullY = 0;

    for (const s of sampledSulci) {
      let bestSq = 99;
      let bestDx = 0;
      let bestDy = 0;
      for (let i = 0; i < s.samples.length - 1; i++) {
        const ax = s.samples[i].x, ay = s.samples[i].y;
        const bx = s.samples[i + 1].x, by = s.samples[i + 1].y;
        const dx = bx - ax, dy = by - ay;
        const lenSq = dx * dx + dy * dy || 1e-6;
        const t = THREE.MathUtils.clamp(((asymX - ax) * dx + (asymY - ay) * dy) / lenSq, 0, 1);
        const cx = ax + dx * t;
        const cy = ay + dy * t;
        const qx = cx - asymX;
        const qy = cy - asymY;
        const dSq = qx * qx + qy * qy;
        if (dSq < bestSq) {
          bestSq = dSq;
          bestDx = qx;
          bestDy = qy;
        }
      }
      const v = s.depth * 1.22 * Math.exp(-bestSq / (s.width * s.width));
      if (v > maxValley) {
        maxValley = v;
        pullX = bestDx * Math.min(0.42, v * 2.4);
        pullY = bestDy * Math.min(0.42, v * 2.4);
      }
    }

    // Secondary soft winding gyri folds for continuous organic brain texture across dorsal crown & poles
    const warpX = asymX * 4.8 + Math.sin(asymY * 5.2) * 0.95;
    const warpY = asymY * 5.2 + Math.cos(asymX * 4.4) * 0.95;
    const gyriWave = Math.sin(warpX) * Math.cos(warpY);
    const organicCrease = Math.pow(Math.max(0, 1 - Math.abs(gyriWave) * 1.4), 2) * 0.055;

    return { valley: maxValley + organicCrease, pullX, pullY };
  };

  // Map unit-sphere point (ux, uy, uz) -> sculpted 3D anatomical Cerebral Cortex vertex
  const projectCortexPoint = (ux: number, uy: number, uz: number): THREE.Vector3 => {
    const absZ = Math.abs(uz);
    const sideSign = uz >= 0 ? 1 : -1;

    // 1. Base anatomical cerebral proportions (Frontal -x, Occipital +x, Crown +y)
    let x = ux * 1.04;
    // Broaden parietally (+x back half), slightly gently tapered frontal pole (-x)
    const apTaper = 0.80 + 0.20 * THREE.MathUtils.smoothstep(ux, -0.95, 0.35);
    let z = uz * 0.76 * apTaper;

    // Dorsal arch vs sculpted ventral base
    let y = uy >= 0 ? uy * 0.76 : uy * 0.38;
    // Slight cranial arch higher mid-posteriorly + slight upward curve matching lateral brain curvature
    if (uy > 0) {
      y += 0.065 * uy * (1 - Math.pow(ux - 0.06, 2));
    }

    // 2. Ventral anatomical sculpting: Orbital brow (-x) -> Plump Temporal belly -> Cerebellar notch (+x)
    if (uy < 0.16) {
      const lowerMask = THREE.MathUtils.smoothstep(uy, 0.16, -0.52);
      const latMask = THREE.MathUtils.smoothstep(absZ, 0.05, 0.36);

      // Clean rounded orbital brow under frontal pole (-x)
      const orbMask = Math.exp(-Math.pow((ux + 0.70) / 0.28, 2));
      y += orbMask * lowerMask * 0.18;

      // Iconic protruding rounded Temporal Lobe thumb pointing slightly forward & down
      const tempMask = Math.exp(-Math.pow((ux + 0.14) / 0.34, 2));
      y -= tempMask * lowerMask * latMask * 0.29;
      x -= tempMask * lowerMask * latMask * 0.06;
      z += sideSign * tempMask * lowerMask * latMask * 0.07;

      // Crisp upward cerebellar hollow under posterior occipital pole (+x)
      const cerShelf = Math.exp(-Math.pow((ux - 0.56) / 0.36, 2));
      y += cerShelf * lowerMask * 0.22;
    }

    // 3. Deep Interhemispheric Longitudinal Fissure down midline (z = 0)
    const fissureMask = Math.exp(-Math.pow(absZ / 0.16, 2));
    const crownOrPole = Math.max(
      THREE.MathUtils.smoothstep(uy, -0.22, 0.35),
      THREE.MathUtils.smoothstep(Math.abs(ux), 0.35, 0.85)
    );
    const fissureIndent = 0.155 * fissureMask * crownOrPole;

    // 4. Carve 3D Sulci & raise Puffy Gyri pillows between creases
    const field = evalSulcusField(ux, uy, sideSign);
    const lateralStrength = THREE.MathUtils.smoothstep(absZ, 0.04, 0.32);
    const radialDisplacement = (0.068 - field.valley) * (0.35 + 0.65 * lateralStrength) - fissureIndent;

    // Tangential flow pull bends straight quad grid rows smoothly into curved sulci/gyri like a neuro mesh
    x += field.pullX * 0.42 * lateralStrength;
    y += field.pullY * 0.40 * lateralStrength;

    // Displace along smooth outward direction
    const len = Math.hypot(x, y, z) || 1;
    x += (x / len) * radialDisplacement;
    y += (y / len) * radialDisplacement;
    z += (z / len) * radialDisplacement;

    return new THREE.Vector3(x, y + 0.14, z);
  };

  // A. Unified Spherified-Box Quad Cortical Manifold (17 x 13 x 11 = 2,204 unique zero-pole edges)
  const NX = 17;
  const NY = 13;
  const NZ = 11;
  const vertCache = new Map<string, THREE.Vector3>();
  const edgeSeen = new Set<string>();

  const getCortexVertex = (ix: number, iy: number, iz: number): THREE.Vector3 => {
    const key = `${ix},${iy},${iz}`;
    const cached = vertCache.get(key);
    if (cached) return cached;

    const cx = (ix / NX) * 2 - 1;
    const cy = (iy / NY) * 2 - 1;
    const cz = (iz / NZ) * 2 - 1;

    // Analytic Spherified-Cube projection: yields near-uniform isotropic square quads with ZERO poles!
    const x2 = cx * cx;
    const y2 = cy * cy;
    const z2 = cz * cz;
    let ux = cx * Math.sqrt(Math.max(0, 1 - y2 * 0.5 - z2 * 0.5 + (y2 * z2) / 3));
    let uy = cy * Math.sqrt(Math.max(0, 1 - z2 * 0.5 - x2 * 0.5 + (z2 * x2) / 3));
    const uz = cz * Math.sqrt(Math.max(0, 1 - x2 * 0.5 - y2 * 0.5 + (x2 * y2) / 3));

    // Gentle anatomical lattice curve along A-P dome so horizontal grid rows sweep naturally over the brain arch
    const latArch = (1 - ux * ux) * (1 - uy * uy);
    uy = THREE.MathUtils.clamp(uy + 0.08 * latArch * Math.sin(ux * 1.9 + 0.35), -1, 1);
    ux = THREE.MathUtils.clamp(ux - 0.04 * latArch * uy, -1, 1);
    const nLen = Math.hypot(ux, uy, uz) || 1;

    const v = projectCortexPoint(ux / nLen, uy / nLen, uz / nLen).applyMatrix4(rotMat);
    vertCache.set(key, v);
    return v;
  };

  const addGridEdge = (
    ax: number, ay: number, az: number,
    bx: number, by: number, bz: number,
    color: THREE.Color
  ) => {
    const k1 = `${ax},${ay},${az}`;
    const k2 = `${bx},${by},${bz}`;
    const eKey = k1 < k2 ? `${k1}|${k2}` : `${k2}|${k1}`;
    if (edgeSeen.has(eKey)) return;
    edgeSeen.add(eKey);
    const vA = getCortexVertex(ax, ay, az);
    const vB = getCortexVertex(bx, by, bz);
    b.addSegment(vA.x, vA.y, vA.z, vB.x, vB.y, vB.z, color);
  };

  // Emit all 6 faces of the subdivided box surface without duplicate shared edges
  for (let ix = 0; ix <= NX; ix++) {
    for (let iy = 0; iy <= NY; iy++) {
      for (let iz = 0; iz <= NZ; iz++) {
        const onBoundary =
          ix === 0 || ix === NX ||
          iy === 0 || iy === NY ||
          iz === 0 || iz === NZ;
        if (!onBoundary) continue;

        const col = iz > NZ * 0.5 ? COLOR_VERMILION : COLOR_EMBER;
        if (ix < NX && (iy === 0 || iy === NY || iz === 0 || iz === NZ)) {
          addGridEdge(ix, iy, iz, ix + 1, iy, iz, col);
        }
        if (iy < NY && (ix === 0 || ix === NX || iz === 0 || iz === NZ)) {
          addGridEdge(ix, iy, iz, ix, iy + 1, iz, col);
        }
        if (iz < NZ && (ix === 0 || ix === NX || iy === 0 || iy === NY)) {
          addGridEdge(ix, iy, iz, ix, iy, iz + 1, col);
        }
      }
    }
  }

  // B. Clipped Recessed Anatomical Sulcus Contour Ribbons on both lateral hemispheres
  for (const sideSign of [-1, 1]) {
    for (const sulc of sampledSulci) {
      if (!sulc.drawHighlight) continue;
      const ribbon: THREE.Vector3[] = [];
      for (const p2 of sulc.samples) {
        const r2 = p2.x * p2.x + p2.y * p2.y;
        // Strictly stay well inside lateral hemisphere dome so zero stray segments protrude past boundary
        if (r2 > 0.86) continue;
        const uz = sideSign * Math.sqrt(Math.max(0.02, 1 - r2));
        ribbon.push(projectCortexPoint(p2.x, p2.y, uz));
      }
      if (ribbon.length >= 2) {
        b.addPolyline(ribbon, false, COLOR_HIGHLIGHT, rotMat);
      }
    }
  }

  // C. Striated Twin-Lobed Cerebellum nestled smoothly inside posterior cerebellar shelf (+x, -y)
  for (const side of [-1, 1]) {
    const foliaSteps = 14;
    const lonSegs = 14;
    const cerebRings: THREE.Vector3[][] = [];
    for (let il = 1; il < foliaSteps; il++) {
      const phi = (il / foliaSteps) * Math.PI;
      const rLat = Math.sin(phi);
      const y = -0.26 + Math.cos(phi) * 0.21;
      const ring: THREE.Vector3[] = [];
      for (let io = 0; io < lonSegs; io++) {
        const a = (io / lonSegs) * Math.PI * 2;
        ring.push(
          new THREE.Vector3(
            0.46 + Math.cos(a) * rLat * 0.34,
            y,
            side * 0.19 + Math.sin(a) * rLat * 0.21
          )
        );
      }
      cerebRings.push(ring);
    }
    b.addLoftedSurface(cerebRings, true, COLOR_AMBER, COLOR_EMBER, rotMat, 3);
  }

  // D. Anatomical Pons & Swept Descending Brainstem emerging cleanly anterior to Cerebellum
  const stemStations = [
    { x: 0.02, y: -0.14, rx: 0.12, rz: 0.13 },
    { x: 0.06, y: -0.29, rx: 0.145, rz: 0.155 }, // Rounded Pons bulge
    { x: 0.12, y: -0.45, rx: 0.11, rz: 0.12 },
    { x: 0.17, y: -0.62, rx: 0.088, rz: 0.095 },
    { x: 0.22, y: -0.78, rx: 0.078, rz: 0.084 },
    { x: 0.26, y: -0.90, rx: 0.07, rz: 0.075 },
  ];
  const stemRings: THREE.Vector3[][] = [];
  for (const st of stemStations) {
    const ring: THREE.Vector3[] = [];
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ring.push(new THREE.Vector3(st.x + Math.cos(a) * st.rx, st.y, Math.sin(a) * st.rz));
    }
    stemRings.push(ring);
  }
  b.addLoftedSurface(stemRings, true, COLOR_HIGHLIGHT, COLOR_VERMILION, rotMat, 2);

  return finalizeSegments('brain', b.segments, 1.48, true, theme, 0.06);
}

/**
 * 8. PRECISION SMARTPHONE CAD (Rounded Unibody Rail, OLED Display & Dynamic Island, Side Buttons, Rear Triple-Lens Camera Plateau)
 */
function buildPhoneShape(theme: 'light' | 'dark'): BakedSculptureShape {
  const b = new ShapeSegmentBuilder();
  // Dynamic 3/4 rear-to-front angle separating OLED screen plane and proud rear triple-camera island cleanly
  const rotMat = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-0.18, -0.66, 0.12));

  const W = 1.06;
  const H = 2.16;
  const D = 0.15;
  const cornerR = 0.18;

  const roundedRectRing = (hw: number, hh: number, r: number, z: number, perCorner = 7): THREE.Vector3[] => {
    const pts: THREE.Vector3[] = [];
    const corners = [
      { cx: hw - r, cy: hh - r, start: 0 },
      { cx: -hw + r, cy: hh - r, start: Math.PI * 0.5 },
      { cx: -hw + r, cy: -hh + r, start: Math.PI },
      { cx: hw - r, cy: -hh + r, start: Math.PI * 1.5 },
    ];
    for (const c of corners) {
      for (let i = 0; i <= perCorner; i++) {
        const a = c.start + (i / perCorner) * (Math.PI * 0.5);
        pts.push(new THREE.Vector3(c.cx + Math.cos(a) * r, c.cy + Math.sin(a) * r, z));
      }
    }
    return pts;
  };

  // A. Chamfered Titanium Chassis Shell
  const shellLayers = [
    roundedRectRing(W * 0.488, H * 0.494, cornerR * 0.94, D * 0.52, 6),
    roundedRectRing(W * 0.5, H * 0.5, cornerR, D * 0.36, 6),
    roundedRectRing(W * 0.5, H * 0.5, cornerR, -D * 0.36, 6),
    roundedRectRing(W * 0.488, H * 0.494, cornerR * 0.94, -D * 0.52, 6),
  ];
  b.addLoftedSurface(shellLayers, true, COLOR_HIGHLIGHT, COLOR_EMBER, rotMat, 2);

  // B. Edge-to-Edge OLED Display Bezel, Dynamic Island & Minimal Home Bar
  const screenBezel = roundedRectRing(W * 0.456, H * 0.472, cornerR * 0.80, D * 0.525, 6);
  b.addPolyline(screenBezel, true, COLOR_HIGHLIGHT, rotMat);

  // Dynamic Island Pill Cutout
  const pillRing = roundedRectRing(0.145, 0.042, 0.040, D * 0.53, 4);
  pillRing.forEach(v => (v.y += H * 0.405));
  b.addPolyline(pillRing, true, COLOR_HIGHLIGHT, rotMat);

  // Minimal Center Lockscreen Emblem & Home Bar (keeps display clean so rear camera island never clashes)
  b.addCircleLoop(new THREE.Vector3(0, -0.14, D * 0.526), 0.22, 0.22, 'z', 20, rotMat, COLOR_VERMILION);
  b.addCircleLoop(new THREE.Vector3(0, -0.14, D * 0.526), 0.14, 0.14, 'z', 16, rotMat, COLOR_AMBER);
  b.addPolyline(
    [new THREE.Vector3(-0.18, -H * 0.445, D * 0.528), new THREE.Vector3(0.18, -H * 0.445, D * 0.528)],
    false,
    COLOR_HIGHLIGHT,
    rotMat
  );

  // C. Side Hardware Buttons (Power right, Action + Dual Volume left) & USB-C Bottom Port
  b.addBoxEdges(W * 0.514, 0.26, 0, 0.026, 0.28, 0.046, rotMat, COLOR_AMBER);
  b.addBoxEdges(-W * 0.514, 0.48, 0, 0.026, 0.11, 0.044, rotMat, COLOR_AMBER);
  b.addBoxEdges(-W * 0.514, 0.28, 0, 0.026, 0.18, 0.046, rotMat, COLOR_AMBER);
  b.addBoxEdges(-W * 0.514, 0.05, 0, 0.026, 0.18, 0.046, rotMat, COLOR_AMBER);

  const usbcPort = roundedRectRing(0.085, 0.024, 0.020, 0, 3);
  usbcPort.forEach(p => {
    const zNew = p.y;
    p.y = -H * 0.503;
    p.z = zNew;
  });
  b.addPolyline(usbcPort, true, COLOR_HIGHLIGHT, rotMat);

  // D. Rear Pro Camera Plateau & Triple Stepped Lens Barrels
  const camX = -0.18;
  const camY = 0.64;
  const plateauBase = roundedRectRing(0.24, 0.24, 0.075, -D * 0.52, 4);
  const plateauTop = roundedRectRing(0.23, 0.23, 0.070, -D * 0.60, 4);
  plateauBase.forEach(p => {
    p.x += camX;
    p.y += camY;
  });
  plateauTop.forEach(p => {
    p.x += camX;
    p.y += camY;
  });
  b.addLoftedSurface([plateauBase, plateauTop], true, COLOR_HIGHLIGHT, COLOR_VERMILION, rotMat, 2);

  const lensCenters: [number, number][] = [
    [camX - 0.095, camY + 0.095],
    [camX - 0.095, camY - 0.095],
    [camX + 0.095, camY],
  ];
  for (const [lx, ly] of lensCenters) {
    const outerR = 0.082;
    const innerR = 0.046;
    const z0 = -D * 0.60;
    const z1 = -D * 0.69;
    const lRing0: THREE.Vector3[] = [];
    const lRing1: THREE.Vector3[] = [];
    const lRing2: THREE.Vector3[] = [];
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      lRing0.push(new THREE.Vector3(lx + Math.cos(a) * outerR, ly + Math.sin(a) * outerR, z0));
      lRing1.push(new THREE.Vector3(lx + Math.cos(a) * outerR * 0.94, ly + Math.sin(a) * outerR * 0.94, z1));
      lRing2.push(new THREE.Vector3(lx + Math.cos(a) * innerR, ly + Math.sin(a) * innerR, z1));
    }
    b.addLoftedSurface([lRing0, lRing1, lRing2], true, COLOR_HIGHLIGHT, COLOR_VERMILION, rotMat, 4);
  }
  b.addCircleLoop(new THREE.Vector3(camX + 0.095, camY + 0.125, -D * 0.605), 0.032, 0.032, 'z', 10, rotMat, COLOR_AMBER);
  b.addCircleLoop(new THREE.Vector3(camX + 0.095, camY - 0.125, -D * 0.605), 0.032, 0.032, 'z', 10, rotMat, COLOR_AMBER);

  return finalizeSegments('phone', b.segments, 1.48, true, theme, 0.02);
}

/**
 * 9. LEONARDO DA VINCI — THE VITRUVIAN MAN (L'uomo vitruviano)
 * Canonical Inscribed Circle & Square + Proportional Grids + 3D Articulated Dual-Pose Figure
 */
function buildVitruvianShape(theme: 'light' | 'dark'): BakedSculptureShape {
  const b = new ShapeSegmentBuilder();
  const rotMat = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0.05, -0.22, 0.0));

  const framePurple = theme === 'dark' ? COLOR_LOGO_PURPLE_DARK : COLOR_LOGO_PURPLE;
  const frameIndigo = theme === 'dark' ? COLOR_LOGO_INDIGO_DARK : COLOR_LOGO_INDIGO;
  const poseCrimson = theme === 'dark' ? COLOR_LOGO_RED_DARK : COLOR_LOGO_RED;
  const primaryOrange = theme === 'dark' ? new THREE.Color('#ff6b2b') : COLOR_VERMILION;

  // Da Vinci geometry: Circle center = navel (0, 0.10), r = 1.14; Square bottom flush at y = -1.04, top = +0.98
  const circleCy = 0.10;
  const circleR = 1.14;
  const sqHalf = 1.01;
  const sqBot = circleCy - circleR; // -1.04
  const sqTop = sqBot + sqHalf * 2; // +0.98

  // A. Concentric Da Vinci Circles + Compass Degree Ticks
  b.addCircleLoop(new THREE.Vector3(0, circleCy, -0.045), circleR, circleR, 'z', 64, rotMat, framePurple);
  b.addCircleLoop(new THREE.Vector3(0, circleCy, 0.045), circleR * 0.982, circleR * 0.982, 'z', 64, rotMat, frameIndigo);
  for (let i = 0; i < 32; i++) {
    const a = (i / 32) * Math.PI * 2;
    const r0 = circleR * 0.955;
    const r1 = circleR * (i % 4 === 0 ? 1.03 : 1.005);
    b.addPolyline(
      [
        new THREE.Vector3(Math.cos(a) * r0, circleCy + Math.sin(a) * r0, 0),
        new THREE.Vector3(Math.cos(a) * r1, circleCy + Math.sin(a) * r1, 0),
      ],
      false,
      framePurple,
      rotMat
    );
  }

  // B. Inscribed Canon Square & Leonardo Proportional Rule Lines
  const sqFront = [
    new THREE.Vector3(-sqHalf, sqBot, 0.045),
    new THREE.Vector3(sqHalf, sqBot, 0.045),
    new THREE.Vector3(sqHalf, sqTop, 0.045),
    new THREE.Vector3(-sqHalf, sqTop, 0.045),
  ];
  const sqBack = sqFront.map(v => new THREE.Vector3(v.x, v.y, -0.045));
  b.addPolyline(sqFront, true, frameIndigo, rotMat);
  b.addPolyline(sqBack, true, framePurple, rotMat);
  for (let k = 0; k < 4; k++) {
    b.addPolyline([sqFront[k], sqBack[k]], false, framePurple, rotMat);
  }
  // Canonical anatomical horizontal measurement guides (crown, chest, navel, pubis/midpoint, knee)
  for (const gy of [sqTop, 0.44, circleCy, -0.03, -0.54]) {
    b.addPolyline(
      [new THREE.Vector3(-sqHalf * 0.96, gy, -0.035), new THREE.Vector3(sqHalf * 0.96, gy, -0.035)],
      false,
      frameIndigo,
      rotMat
    );
  }
  b.addPolyline([new THREE.Vector3(0, sqBot, -0.035), new THREE.Vector3(0, circleCy + circleR, -0.035)], false, frameIndigo, rotMat);

  // Helper to loft a sculpted 3D tapered limb between stations
  const addTaperedLimb = (stations: { p: THREE.Vector3; r: number }[], col: THREE.Color) => {
    const segs = 8;
    const rings: THREE.Vector3[][] = [];
    for (let s = 0; s < stations.length; s++) {
      const cur = stations[s].p;
      const nxt = stations[Math.min(stations.length - 1, s + 1)].p;
      const prv = stations[Math.max(0, s - 1)].p;
      const tan = nxt.clone().sub(prv).normalize();
      if (tan.lengthSq() < 0.001) tan.set(0, 1, 0);
      const ref = Math.abs(tan.z) < 0.85 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(1, 0, 0);
      const n = new THREE.Vector3().crossVectors(tan, ref).normalize();
      const bi = new THREE.Vector3().crossVectors(tan, n).normalize();
      const ring: THREE.Vector3[] = [];
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        ring.push(
          cur
            .clone()
            .addScaledVector(n, Math.cos(a) * stations[s].r)
            .addScaledVector(bi, Math.sin(a) * stations[s].r * 0.82)
        );
      }
      rings.push(ring);
    }
    b.addLoftedSurface(rings, true, col, poseCrimson, rotMat, 2);
  };

  // C. Sculpted 3D Head, Neck & Vitruvian Torso
  const headRings: THREE.Vector3[][] = [];
  for (let il = 1; il < 7; il++) {
    const phi = (il / 7) * Math.PI;
    const ring: THREE.Vector3[] = [];
    for (let io = 0; io < 12; io++) {
      const a = (io / 12) * Math.PI * 2;
      ring.push(
        new THREE.Vector3(
          Math.cos(a) * Math.sin(phi) * 0.115,
          0.835 + Math.cos(phi) * 0.145,
          Math.sin(a) * Math.sin(phi) * 0.135
        )
      );
    }
    headRings.push(ring);
  }
  b.addLoftedSurface(headRings, true, primaryOrange, poseCrimson, rotMat, 2);

  const torsoStations: { y: number; rx: number; rz: number }[] = [
    { y: 0.70, rx: 0.068, rz: 0.065 }, // Neck
    { y: 0.60, rx: 0.17, rz: 0.095 },  // Collar / Shoulders
    { y: 0.45, rx: 0.245, rz: 0.125 }, // Pectoral Chest
    { y: 0.28, rx: 0.195, rz: 0.112 }, // Ribcage Taper
    { y: 0.12, rx: 0.165, rz: 0.105 }, // Navel Waist
    { y: -0.02, rx: 0.195, rz: 0.118 }, // Pelvis / Hips
  ];
  const torsoRings: THREE.Vector3[][] = [];
  for (const ts of torsoStations) {
    const ring: THREE.Vector3[] = [];
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      ring.push(new THREE.Vector3(Math.cos(a) * ts.rx, ts.y, Math.sin(a) * ts.rz));
    }
    torsoRings.push(ring);
  }
  b.addLoftedSurface(torsoRings, true, primaryOrange, poseCrimson, rotMat, 2);

  // D. POSE 1 (Square Pose — Horizontal Outstretched Arms + Vertical Standing Legs)
  for (const side of [-1, 1]) {
    addTaperedLimb(
      [
        { p: new THREE.Vector3(side * 0.23, 0.53, 0), r: 0.065 },
        { p: new THREE.Vector3(side * 0.46, 0.53, 0.01), r: 0.056 },
        { p: new THREE.Vector3(side * 0.64, 0.53, 0.015), r: 0.048 }, // Elbow
        { p: new THREE.Vector3(side * 0.87, 0.53, 0.015), r: 0.036 }, // Wrist
        { p: new THREE.Vector3(side * 1.00, 0.53, 0.015), r: 0.026 }, // Hand span touching square edge
      ],
      primaryOrange
    );

    addTaperedLimb(
      [
        { p: new THREE.Vector3(side * 0.105, -0.02, 0.01), r: 0.088 },
        { p: new THREE.Vector3(side * 0.10, -0.32, 0.015), r: 0.072 },
        { p: new THREE.Vector3(side * 0.095, -0.54, 0.015), r: 0.054 }, // Knee
        { p: new THREE.Vector3(side * 0.09, -0.78, 0.01), r: 0.056 },  // Calf
        { p: new THREE.Vector3(side * 0.09, -0.97, 0.01), r: 0.036 },  // Ankle
        { p: new THREE.Vector3(side * 0.11, -1.03, 0.08), r: 0.038 },  // Foot grounded on square bottom
      ],
      primaryOrange
    );
  }

  // E. POSE 2 (Circle Pose — Raised Diagonal Arms + Wide-Stride Legs Touching Circle Circumference)
  for (const side of [-1, 1]) {
    // Raised arm from shoulder (0.22, 0.53) to circle perimeter (~0.94, 0.72)
    addTaperedLimb(
      [
        { p: new THREE.Vector3(side * 0.22, 0.53, -0.02), r: 0.058 },
        { p: new THREE.Vector3(side * 0.44, 0.61, -0.02), r: 0.050 },
        { p: new THREE.Vector3(side * 0.64, 0.69, -0.02), r: 0.043 },
        { p: new THREE.Vector3(side * 0.84, 0.77, -0.02), r: 0.032 },
        { p: new THREE.Vector3(side * 0.94, 0.81, -0.02), r: 0.024 },
      ],
      poseCrimson
    );

    // Wide-striding leg from hip (0.10, -0.02) out to circle perimeter (~0.56, -0.90)
    addTaperedLimb(
      [
        { p: new THREE.Vector3(side * 0.10, -0.02, -0.02), r: 0.078 },
        { p: new THREE.Vector3(side * 0.24, -0.30, -0.02), r: 0.064 },
        { p: new THREE.Vector3(side * 0.34, -0.50, -0.02), r: 0.048 },
        { p: new THREE.Vector3(side * 0.45, -0.71, -0.02), r: 0.050 },
        { p: new THREE.Vector3(side * 0.54, -0.89, -0.02), r: 0.032 },
        { p: new THREE.Vector3(side * 0.58, -0.92, 0.04), r: 0.032 },
      ],
      poseCrimson
    );
  }

  return finalizeSegments('vitruvian', b.segments, 1.56, false, theme, 0.02);
}

/**
 * 10. A CUP OF COFFEE (Porcelain Tulip Mug + Swept Ergonomic Ear Handle + Saucer + Crema Latte Swirl + Rising Steam)
 */
function buildCoffeeShape(theme: 'light' | 'dark'): BakedSculptureShape {
  const b = new ShapeSegmentBuilder();
  const rotMat = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0.28, -0.40, 0.02));

  const saucerPurple = theme === 'dark' ? COLOR_LOGO_PURPLE_DARK : COLOR_LOGO_PURPLE;
  const saucerIndigo = theme === 'dark' ? COLOR_LOGO_INDIGO_DARK : COLOR_LOGO_INDIGO;
  const cupCrimson = theme === 'dark' ? COLOR_LOGO_RED_DARK : COLOR_LOGO_RED;
  const foamOrange = theme === 'dark' ? new THREE.Color('#ff6b2b') : COLOR_VERMILION;
  const steamGlow = theme === 'dark' ? new THREE.Color('#ff9d5c') : new THREE.Color('#ff5a14');

  const cupSegs = 26;

  // A. Wide Porcelain Saucer
  const saucerProf: { y: number; r: number }[] = [
    { y: -0.62, r: 0.44 },
    { y: -0.64, r: 0.52 },
    { y: -0.61, r: 0.68 },
    { y: -0.56, r: 0.88 },
    { y: -0.49, r: 1.06 },
    { y: -0.51, r: 1.04 },
    { y: -0.59, r: 0.72 },
  ];
  const saucerRings: THREE.Vector3[][] = [];
  for (const sp of saucerProf) {
    const ring: THREE.Vector3[] = [];
    for (let i = 0; i < cupSegs; i++) {
      const a = (i / cupSegs) * Math.PI * 2;
      ring.push(new THREE.Vector3(Math.cos(a) * sp.r, sp.y, Math.sin(a) * sp.r));
    }
    saucerRings.push(ring);
  }
  b.addLoftedSurface(saucerRings, true, saucerPurple, saucerIndigo, rotMat, 2);

  // B. Porcelain Tulip Coffee Mug (Outer Wall + Rolled Lip + Inner Wall)
  const cupProf: { y: number; r: number }[] = [
    { y: -0.59, r: 0.34 }, // Foot ring resting in saucer well
    { y: -0.48, r: 0.40 },
    { y: -0.32, r: 0.52 },
    { y: -0.10, r: 0.61 },
    { y: 0.14, r: 0.66 },
    { y: 0.34, r: 0.68 },  // Rolled rim lip outer
    { y: 0.36, r: 0.655 }, // Lip crest
    { y: 0.33, r: 0.625 }, // Inner upper rim
    { y: 0.22, r: 0.615 }, // Coffee meniscus line
  ];
  const cupRings: THREE.Vector3[][] = [];
  for (const cp of cupProf) {
    const ring: THREE.Vector3[] = [];
    for (let i = 0; i < cupSegs; i++) {
      const a = (i / cupSegs) * Math.PI * 2;
      ring.push(new THREE.Vector3(Math.cos(a) * cp.r, cp.y, Math.sin(a) * cp.r));
    }
    cupRings.push(ring);
  }
  b.addLoftedSurface(cupRings, true, cupCrimson, saucerPurple, rotMat, 2);

  // C. Swept 3D Ear Handle anchored cleanly on right cup wall (+X)
  const handleSpline = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.64, 0.22, 0),
    new THREE.Vector3(0.88, 0.26, 0),
    new THREE.Vector3(1.06, 0.12, 0),
    new THREE.Vector3(1.02, -0.14, 0),
    new THREE.Vector3(0.80, -0.34, 0),
    new THREE.Vector3(0.50, -0.36, 0),
  ]);
  const handleRings: THREE.Vector3[][] = [];
  const hSteps = 14;
  const hRadSegs = 8;
  for (let i = 0; i <= hSteps; i++) {
    const t = i / hSteps;
    const pt = handleSpline.getPoint(t);
    const tan = handleSpline.getTangent(t).normalize();
    const bi = new THREE.Vector3(0, 0, 1);
    const n = new THREE.Vector3().crossVectors(bi, tan).normalize();
    const flatTaper = 0.052 + Math.sin(t * Math.PI) * 0.016;
    const ring: THREE.Vector3[] = [];
    for (let j = 0; j < hRadSegs; j++) {
      const a = (j / hRadSegs) * Math.PI * 2;
      ring.push(
        pt
          .clone()
          .addScaledVector(n, Math.cos(a) * flatTaper * 0.68)
          .addScaledVector(bi, Math.sin(a) * flatTaper * 1.18)
      );
    }
    handleRings.push(ring);
  }
  b.addLoftedSurface(handleRings, true, foamOrange, cupCrimson, rotMat, 2);

  // D. Espresso Crema Surface & Rosetta Spiral Swirl
  for (const r of [0.58, 0.44, 0.30, 0.16]) {
    b.addCircleLoop(new THREE.Vector3(0, 0.22, 0), r, r, 'y', 22, rotMat, foamOrange);
  }
  const swirlPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 36; i++) {
    const t = i / 36;
    const a = t * Math.PI * 4.5;
    const r = t * 0.46;
    swirlPts.push(new THREE.Vector3(Math.cos(a) * r, 0.225, Math.sin(a) * r));
  }
  b.addPolyline(swirlPts, false, steamGlow, rotMat);

  // E. 3 Graceful Aromatic Steam Ribbons rising above the mug
  const steamBases = [
    { x0: -0.22, z0: 0.08, ph: 0.0, h: 0.88 },
    { x0: 0.04, z0: -0.10, ph: 2.1, h: 1.04 },
    { x0: 0.24, z0: 0.12, ph: 4.2, h: 0.80 },
  ];
  for (const sb of steamBases) {
    const ribA: THREE.Vector3[] = [];
    const ribB: THREE.Vector3[] = [];
    for (let i = 0; i <= 14; i++) {
      const f = i / 14;
      const y = 0.34 + f * sb.h;
      const sway = Math.sin(f * Math.PI * 2.4 + sb.ph) * (0.08 + f * 0.06);
      const swZ = Math.cos(f * Math.PI * 2.0 + sb.ph) * 0.06;
      const halfW = 0.032 * Math.sin(f * Math.PI);
      ribA.push(new THREE.Vector3(sb.x0 + sway - halfW, y, sb.z0 + swZ));
      ribB.push(new THREE.Vector3(sb.x0 + sway + halfW, y, sb.z0 + swZ + halfW * 0.4));
    }
    b.addPolyline(ribA, false, steamGlow, rotMat);
    b.addPolyline(ribB, false, foamOrange, rotMat);
    for (let i = 2; i < ribA.length; i += 3) {
      b.addPolyline([ribA[i], ribB[i]], false, steamGlow, rotMat);
    }
  }

  return finalizeSegments('coffee', b.segments, 1.48, false, theme, -0.02);
}

/**
 * 11. AN APPLE (5-Lobed Parametric Fruit Mesh + Deep Stem Cavity + Curved Woody Stem + Veined Leaf)
 */
function buildAppleShape(theme: 'light' | 'dark'): BakedSculptureShape {
  const b = new ShapeSegmentBuilder();
  const rotMat = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0.20, -0.34, -0.08));

  const bodyRed = theme === 'dark' ? COLOR_LOGO_RED_DARK : COLOR_LOGO_RED;
  const bodyOrange = theme === 'dark' ? new THREE.Color('#ff6b2b') : COLOR_VERMILION;
  const stemPurple = theme === 'dark' ? COLOR_LOGO_PURPLE_DARK : COLOR_LOGO_PURPLE;
  const leafIndigo = theme === 'dark' ? COLOR_LOGO_INDIGO_DARK : COLOR_LOGO_INDIGO;

  // A. Sculpted 5-Lobed Organic Apple Envelope
  const latSteps = 20;
  const lonSegs = 26;
  const appleRings: THREE.Vector3[][] = [];
  for (let il = 0; il <= latSteps; il++) {
    const v = il / latSteps; // 0 = top cavity center -> 1 = bottom calyx center
    const thetaLat = v * Math.PI;
    const sinL = Math.sin(thetaLat);
    const cosL = Math.cos(thetaLat);

    // Classic apple radius profile: wider upper shoulder, tapered bottom hip
    const shoulder = 1 + 0.16 * Math.exp(-Math.pow(v - 0.34, 2) * 14) - 0.14 * Math.pow(v, 2.2);
    const rBase = Math.pow(sinL, 0.78) * 0.94 * shoulder;

    // Deep stem dimple at top (v < 0.24) + bottom calyx dimple (v > 0.80)
    const topDimple = Math.exp(-v * 15) * 0.44;
    const botDimple = Math.exp(-(1 - v) * 18) * 0.24;
    const y = cosL * 0.96 - topDimple + botDimple;

    const ring: THREE.Vector3[] = [];
    for (let io = 0; io < lonSegs; io++) {
      const phi = (io / lonSegs) * Math.PI * 2;
      // Subtle 5-fold carpellary apple lobes near crown & base
      const lobeFactor = 1 + (0.042 * Math.sin(thetaLat) + 0.025 * Math.exp(-Math.pow(v - 0.18, 2) * 18)) * Math.cos(5 * phi);
      const r = rBase * lobeFactor;
      ring.push(new THREE.Vector3(Math.cos(phi) * r, y, Math.sin(phi) * r));
    }
    appleRings.push(ring);
  }

  for (let il = 0; il < appleRings.length; il++) {
    const col = il < 10 ? bodyOrange : bodyRed;
    b.addPolyline(appleRings[il], true, col, rotMat);
  }
  for (let io = 0; io < lonSegs; io += 2) {
    const rib = appleRings.map(r => r[io]);
    b.addPolyline(rib, false, io % 4 === 0 ? bodyOrange : bodyRed, rotMat);
  }

  // Bottom 5-point dried calyx star
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    b.addPolyline(
      [
        new THREE.Vector3(0, -0.76, 0),
        new THREE.Vector3(Math.cos(a) * 0.08, -0.84, Math.sin(a) * 0.08),
      ],
      false,
      stemPurple,
      rotMat
    );
  }

  // B. Curved Woody Stem emerging cleanly from deep top cavity
  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.54, 0),
    new THREE.Vector3(0.02, 0.84, 0.01),
    new THREE.Vector3(0.08, 1.12, 0.04),
    new THREE.Vector3(0.20, 1.32, 0.08),
  ]);
  const stemRings: THREE.Vector3[][] = [];
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    const pt = stemCurve.getPoint(t);
    const tan = stemCurve.getTangent(t).normalize();
    const bi = new THREE.Vector3(0, 0, 1);
    const n = new THREE.Vector3().crossVectors(tan, bi).normalize();
    const biO = new THREE.Vector3().crossVectors(tan, n).normalize();
    const rad = 0.036 + Math.pow(t, 1.6) * 0.028; // slightly flared abscission tip
    const ring: THREE.Vector3[] = [];
    for (let j = 0; j < 8; j++) {
      const a = (j / 8) * Math.PI * 2;
      ring.push(pt.clone().addScaledVector(n, Math.cos(a) * rad).addScaledVector(biO, Math.sin(a) * rad));
    }
    stemRings.push(ring);
  }
  b.addLoftedSurface(stemRings, true, stemPurple, leafIndigo, rotMat, 2);

  // C. Arched Veined Botanical Leaf attached near upper stem
  const leafEdgeL: THREE.Vector3[] = [];
  const leafEdgeR: THREE.Vector3[] = [];
  const leafMid: THREE.Vector3[] = [];
  for (let i = 0; i <= 12; i++) {
    const f = i / 12;
    const widthEnv = Math.sin(Math.pow(f, 0.72) * Math.PI) * 0.26;
    const lx = 0.07 + f * 0.72;
    const ly = 0.94 + Math.sin(f * Math.PI * 0.75) * 0.24 - f * 0.06;
    const lz = 0.03 + f * 0.18;
    leafMid.push(new THREE.Vector3(lx, ly, lz));
    leafEdgeL.push(new THREE.Vector3(lx - widthEnv * 0.22, ly + 0.045 * Math.sin(f * Math.PI), lz - widthEnv * 0.85));
    leafEdgeR.push(new THREE.Vector3(lx + widthEnv * 0.22, ly - 0.025 * Math.sin(f * Math.PI), lz + widthEnv * 0.85));
  }
  b.addPolyline(leafEdgeL, false, stemPurple, rotMat);
  b.addPolyline(leafEdgeR, false, stemPurple, rotMat);
  b.addPolyline(leafMid, false, leafIndigo, rotMat);
  for (let i = 2; i < 11; i += 2) {
    b.addPolyline([leafMid[i], leafEdgeL[i]], false, leafIndigo, rotMat);
    b.addPolyline([leafMid[i], leafEdgeR[i]], false, leafIndigo, rotMat);
  }

  return finalizeSegments('apple', b.segments, 1.44, false, theme, 0.02);
}

/**
 * 12. MÖBIUS FOLD (Architectural Half-Twist Parametric Band with Saddle Undulation & Extruded Rim Rails)
 */
function buildMobiusShape(theme: 'light' | 'dark'): BakedSculptureShape {
  const b = new ShapeSegmentBuilder();
  const rotMat = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-0.42, 0.36, 0.18));

  const R = 1.04;
  const halfW = 0.43;
  const edgeThickness = 0.036;

  const evalMobius = (u: number, v: number): THREE.Vector3 => {
    const twist = u * 0.5;
    const radialWave = 0.065 * Math.cos(3 * u);
    const saddleFold = 0.22 * Math.sin(2 * u) * Math.cos(v * 1.15);
    const rad = R + radialWave + v * Math.cos(twist);
    return new THREE.Vector3(
      rad * Math.cos(u),
      rad * Math.sin(u),
      v * Math.sin(twist) + saddleFold
    );
  };

  const evalMobiusNormal = (u: number, v: number): THREE.Vector3 => {
    const epsU = 0.004;
    const epsV = 0.004;
    const pu1 = evalMobius(u + epsU, v);
    const pu0 = evalMobius(u - epsU, v);
    const pv1 = evalMobius(u, v + epsV);
    const pv0 = evalMobius(u, v - epsV);
    const du = pu1.sub(pu0);
    const dv = pv1.sub(pv0);
    return new THREE.Vector3().crossVectors(du, dv).normalize();
  };

  const U_STEPS = 96;
  const V_STEPS = 10;

  // A. Continuous Möbius Strip Quad Mesh (u in [0, 2π], v in [-halfW, +halfW])
  const uSamples: THREE.Vector3[][] = [];
  for (let iu = 0; iu <= U_STEPS; iu++) {
    const u = (iu / U_STEPS) * Math.PI * 2;
    const col: THREE.Vector3[] = [];
    for (let iv = 0; iv <= V_STEPS; iv++) {
      const v = -halfW + (iv / V_STEPS) * (halfW * 2);
      col.push(evalMobius(u, v));
    }
    uSamples.push(col);
  }

  // Longitudinal twist fibers (following the continuous 4π band streamlines)
  for (let iv = 0; iv <= V_STEPS; iv++) {
    const pts = uSamples.map(col => col[iv]);
    const isOuter = iv === 0 || iv === V_STEPS;
    const isSpine = iv === Math.floor(V_STEPS / 2);
    const fiberCol = isOuter ? COLOR_HIGHLIGHT : isSpine ? COLOR_AMBER : COLOR_VERMILION;
    b.addPolyline(pts, false, fiberCol, rotMat);
  }

  // Transverse structural cross-ribs across the ribbon width
  for (let iu = 0; iu < U_STEPS; iu++) {
    const colColor = iu % 2 === 0 ? COLOR_EMBER : COLOR_LOGO_PURPLE;
    b.addPolyline(uSamples[iu], false, colColor, rotMat);
  }

  // B. Extruded Architectural Beveled Rim Rails along both edges (+N and -N wrap continuously over 4π)
  const rimUpperPos: THREE.Vector3[] = [];
  const rimLowerPos: THREE.Vector3[] = [];
  const rimUpperNeg: THREE.Vector3[] = [];
  const rimLowerNeg: THREE.Vector3[] = [];

  for (let iu = 0; iu <= U_STEPS; iu++) {
    const u = (iu / U_STEPS) * Math.PI * 2;
    const pPos = evalMobius(u, halfW);
    const nPos = evalMobiusNormal(u, halfW);
    const pNeg = evalMobius(u, -halfW);
    const nNeg = evalMobiusNormal(u, -halfW);

    const pU1 = pPos.clone().addScaledVector(nPos, edgeThickness);
    const pL1 = pPos.clone().addScaledVector(nPos, -edgeThickness);
    const pU2 = pNeg.clone().addScaledVector(nNeg, edgeThickness);
    const pL2 = pNeg.clone().addScaledVector(nNeg, -edgeThickness);

    rimUpperPos.push(pU1);
    rimLowerPos.push(pL1);
    rimUpperNeg.push(pU2);
    rimLowerNeg.push(pL2);

    // Cross-bevel thickness struts around the perimeter rim
    if (iu < U_STEPS && iu % 2 === 0) {
      b.addPolyline([pU1, pL1], false, COLOR_HIGHLIGHT, rotMat);
      b.addPolyline([pU2, pL2], false, COLOR_HIGHLIGHT, rotMat);
    }
  }

  b.addPolyline(rimUpperPos, false, COLOR_HIGHLIGHT, rotMat);
  b.addPolyline(rimLowerPos, false, COLOR_AMBER, rotMat);
  b.addPolyline(rimUpperNeg, false, COLOR_HIGHLIGHT, rotMat);
  b.addPolyline(rimLowerNeg, false, COLOR_AMBER, rotMat);

  return finalizeSegments('mobius', b.segments, 1.54, true, theme, 0.0);
}

export function bakeAllSculptureShapes(
  theme: 'light' | 'dark'
): Record<ConcreteSculptureForm, BakedSculptureShape> {
  return {
    logo: buildLogoShape(theme),
    mobius: buildMobiusShape(theme),
    skull: buildSkullShape(theme),
    brain: buildBrainShape(theme),
    brush: buildBrushShape(theme),
    mouse: buildMouseShape(theme),
    keyboard: buildKeyboardShape(theme),
    phone: buildPhoneShape(theme),
    vitruvian: buildVitruvianShape(theme),
    coffee: buildCoffeeShape(theme),
    apple: buildAppleShape(theme),
    skate: buildSkateShape(theme),
  };
}
