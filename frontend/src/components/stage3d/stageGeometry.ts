/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as THREE from 'three';

export interface TrussFixtureData {
  index: number;
  angle: number;
  x: number;
  z: number;
  targetPos: [number, number, number];
  quaternion: [number, number, number, number];
}

export interface CameraFraming {
  position: [number, number, number];
  lookAt: [number, number, number];
  fov: number;
}

/**
 * Pure helper: non-uniform organic velvet fold profile.
 * Combines 3 incommensurate spatial harmonics so drape folds never look
 * like repetitive mechanical bars or fence slats.
 */
export function sampleOrganicFold(u: number, pleatCount: number, seed = 0): number {
  const clampedU = Math.max(0, Math.min(1, u));
  const phase1 = clampedU * Math.PI * 2 * pleatCount + seed;
  const phase2 = clampedU * Math.PI * 2 * (pleatCount * 1.63) + seed * 1.7 + 0.9;
  const phase3 = clampedU * Math.PI * 2 * (pleatCount * 0.57) - seed * 0.8 + 1.4;

  const primary = Math.sin(phase1);
  const secondary = Math.sin(phase2) * 0.42;
  const broadSwell = Math.sin(phase3) * 0.28;

  // Soften crests while preserving rich chiaroscuro valleys
  const combined = (primary + secondary + broadSwell) / 1.55;
  return Math.sign(combined) * Math.pow(Math.abs(combined), 0.84);
}

/**
 * Both the camera and look target stay on the stage axis. Portrait framing is
 * independent of desktop; geometry layout handles the narrower field of view.
 */
export function computeCameraFraming(aspect: number): CameraFraming {
  if (aspect < 1.15) {
    return {
      position: [0, 2, 24],
      lookAt: [0, 3.45, 0],
      fov: 34,
    };
  }

  return {
    position: [0, 2, 24],
    lookAt: [0, 3.45, 0],
    fov: 30,
  };
}

/** A solid, lightly bevelled metal annulus rather than a luminous flat line. */
export function createRingBandGeometry(radius: number, width: number, height: number) {
  const outer = radius + width / 2;
  const inner = radius - width / 2;
  const bevel = Math.min(0.015, width / 5, height / 5);
  const y = height / 2;
  const profile = [
    [inner + bevel, -y], [outer - bevel, -y], [outer, -y + bevel],
    [outer, y - bevel], [outer - bevel, y], [inner + bevel, y],
    [inner, y - bevel], [inner, -y + bevel], [inner + bevel, -y],
  ].map(([x, yy]) => new THREE.Vector2(x, yy));
  const geometry = new THREE.LatheGeometry(profile, 128);
  geometry.computeBoundingSphere();
  return geometry;
}

/** A continuous hanging sheet: folds wander, deepen under weight, and settle
 * into small rounded gathers at the floor. Shared by the cloth and its seam. */
export function sampleCurtainSurface(u: number, v: number, side: 'left' | 'right', floor = -6.39) {
  const sign = side === 'left' ? -1 : 1;
  const seed = side === 'left' ? .3 : 2.1;
  const inner = side === 'left' ? u : 1 - u;
  const weight = 1 - v;
  const warp = u + .11 * Math.sin(v * 3.8 + u * 4.6 + seed) * weight + .035 * Math.sin(v * 7 + u * 10 + seed) * Math.sin(Math.PI * v);
  const phase = (warp * 6.2 + .14 * Math.sin(warp * 7 + seed)) * Math.PI * 2 + seed + .35 * Math.sin(v * 4.1 + u * 8.3);
  const folds = .72 * Math.sin(phase) + .17 * Math.sin(phase * 1.91 + v * 1.2) + .08 * Math.sin(warp * 26 * Math.PI + v * 2);
  const sweep = (1 - Math.pow(v, 2.6)) * 3.35 * Math.pow(inner, 1.25);
  const hem = Math.exp(-v * 17);
  const x = (u - .5) * 6.8 + sign * sweep + .10 * Math.sin(v * 5 + seed) * Math.sin(Math.PI * v) * inner + sign * .15 * hem * Math.sin(u * Math.PI);
  const sag = .20 * Math.pow(Math.sin(u * 12 + seed), 2) * Math.sin(Math.PI * v) * weight;
  const y = floor + (8.5 - floor) * v - sag + hem * (.025 + .11 * Math.pow(Math.sin(u * 14 + seed), 2));
  const tension = .075 * Math.sin(v * 48 + u * 22 + seed) * Math.pow(weight, 1.7) * Math.sin(u * Math.PI);
  const z = folds * (.28 + weight * .18) + tension - Math.pow(inner, 1.2) * .36 + hem * (.38 + .20 * Math.sin(phase + .6));
  return new THREE.Vector3(x, y, z);
}

export function createSideCurtainGeometry(side: 'left' | 'right', floor = -6.39) {
  const geometry = new THREE.PlaneGeometry(6.8, 17, 128, 96);
  const position = geometry.attributes.position;
  const colors = new Float32Array(position.count * 3);
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i);
    const y = position.getY(i);
    const u = THREE.MathUtils.clamp(x / 6.8 + 0.5, 0, 1);
    const v = THREE.MathUtils.clamp(y / 17 + 0.5, 0, 1);
    const p = sampleCurtainSurface(u, v, side, floor);
    position.setXYZ(i, p.x, p.y, p.z);
    // Low-contrast intrinsic dye/nap variation, not baked illumination.
    const nap = .90 + .06 * Math.sin(u * 37 + v * 8) + .04 * Math.sin(u * 11 - v * 17);
    colors.set([nap,nap,nap],i*3);
  }
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}

export function createCurtainHemGeometry(side: 'left' | 'right', floor = -6.39) {
  const points = Array.from({ length: 97 }, (_, index) => {
    const v = index / 96;
    const u = side === 'left' ? 1 : 0;
    return sampleCurtainSurface(u, v, side, floor);
  });
  const geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 128, 0.010, 6, false);
  geometry.computeBoundingSphere();
  return geometry;
}

/** Deterministic static crystal strands; no particles or animation in Phase 1. */
export function computeCrystalStrands(count: number, radius = 5.15) {
  const random = (seed: number) => {
    const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  return Array.from({ length: count }, (_, index) => {
    const angle = ((index + random(index + 1) * 0.8) / count) * Math.PI * 2 + Math.sin(index * 0.71) * 0.012;
    const strandRadius = radius - 0.05 - random(index + 31) * 0.045;
    const x = Math.cos(angle) * strandRadius;
    const z = Math.sin(angle) * strandRadius * 0.72;
    const center = Math.abs(x) < radius * 0.85;
    const length = center ? 0.12 + random(index + 9) * (z > 0 ? 0.23 : 0.32) : 0.38 + Math.pow(random(index + 7), 1.7) * 0.92;
    return { x, z, length, glint: random(index + 21) > 0.88 && Math.abs(x) > radius * 0.25, variation: random(index + 42) };
  });
}

/** Satin surface microvariation, with no baked lighting or image reference. */
export function createSatinRoughnessTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const context = canvas.getContext('2d');
  if (!context) return null;
  const pixels = context.createImageData(256, 256);
  let seed = 97531;
  for (let i = 0; i < 256 * 256; i++) {
    seed = seed * 16807 % 2147483647;
    const x = i % 256;
    const y = Math.floor(i / 256);
    const grain = Math.sin(x * 0.31 + Math.sin(y * 0.035) * 4) * 8;
    const value = Math.round(180 + grain + seed / 2147483647 * 45);
    pixels.data.set([value, value, value, 255], i * 4);
  }
  context.putImageData(pixels, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 3);
  return texture;
}

/** Rounded structural riser: actual bevels catch narrow champagne highlights. */
export function createStageTierGeometry(radius: number, height: number) {
  const b = 0.045;
  const y = height / 2;
  const profile = [[0, -y], [radius - b, -y], [radius, -y + b], [radius, y - b], [radius - b, y], [0, y]].map(([r, yy]) => new THREE.Vector2(r, yy));
  const geometry = new THREE.LatheGeometry(profile, 128);
  geometry.computeBoundingSphere();
  return geometry;
}

/**
 * Pure geometry builder: Main Proscenium Velvet Curtain with organic open sweep.
 * Sweeps naturally outward from upper rigging down past the stage apron so no
 * hard rectangular bottom edge floats above the floor.
 */
export function createProsceniumDrapeGeometry(options: {
  width: number;
  height: number;
  pleatCount: number;
  pleatDepth: number;
  side: 'left' | 'right';
  segmentsW?: number;
  segmentsH?: number;
}): THREE.BufferGeometry {
  const {
    width,
    height,
    pleatCount,
    pleatDepth,
    side,
    segmentsW = 48,
    segmentsH = 28,
  } = options;

  const geom = new THREE.PlaneGeometry(width, height, segmentsW, segmentsH);
  const pos = geom.attributes.position;
  const sign = side === 'left' ? -1 : 1;
  const seed = side === 'left' ? 0.35 : 2.15;

  for (let i = 0; i < pos.count; i++) {
    const origX = pos.getX(i);
    const origY = pos.getY(i);
    const u = THREE.MathUtils.clamp(origX / width + 0.5, 0, 1);
    const v = THREE.MathUtils.clamp(origY / height + 0.5, 0, 1); // 0 bottom, 1 top

    // Inner edge ratio: 1 at stage-facing edge, 0 at outer wall edge
    const innerEdge = side === 'left' ? u : 1.0 - u;
    const invV = Math.max(0, 1.0 - v);

    // Organic multi-harmonic velvet folds (tighter near top pleat header, fuller at bottom)
    const foldEnvelope = 0.72 + 0.42 * Math.pow(invV, 0.9);
    const lobe = sampleOrganicFold(u, pleatCount, seed);
    const verticalRipple = Math.sin(v * Math.PI * 2.5 + u * 8.0 + seed) * (pleatDepth * 0.08);
    const zCurve = Math.pow(1.0 - innerEdge, 1.4) * 0.45; // Subtle wrap toward proscenium

    pos.setZ(i, (lobe * pleatDepth + verticalRipple) * foldEnvelope + zCurve);

    // Graceful open theatrical drape: inner edge curves smoothly outward from top to mid-height
    const sweepArch = Math.sin(invV * Math.PI * 0.85) * 0.55 + Math.pow(invV, 1.35) * 0.25;
    const xShift = sign * sweepArch * Math.pow(innerEdge, 1.15);
    pos.setX(i, origX + xShift);
  }

  geom.computeVertexNormals();
  geom.computeBoundingSphere();
  return geom;
}

/**
 * Pure geometry builder: Stepped Side Wing Velvet Drape.
 * Soft non-uniform folds with natural fabric weight and subtle taper.
 */
export function createWingDrapeGeometry(options: {
  width: number;
  height: number;
  pleatCount: number;
  pleatDepth: number;
  seed?: number;
  segmentsW?: number;
  segmentsH?: number;
}): THREE.BufferGeometry {
  const {
    width,
    height,
    pleatCount,
    pleatDepth,
    seed = 0.7,
    segmentsW = 36,
    segmentsH = 22,
  } = options;

  const geom = new THREE.PlaneGeometry(width, height, segmentsW, segmentsH);
  const pos = geom.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const origX = pos.getX(i);
    const origY = pos.getY(i);
    const u = THREE.MathUtils.clamp(origX / width + 0.5, 0, 1);
    const v = THREE.MathUtils.clamp(origY / height + 0.5, 0, 1);

    const invV = Math.max(0, 1.0 - v);
    const drapeWeight = 0.78 + 0.34 * Math.pow(invV, 1.15);
    const lobe = sampleOrganicFold(u, pleatCount, seed);
    const fabricRipple = Math.sin(v * Math.PI * 2.2 + u * 6.5 + seed) * (pleatDepth * 0.07);

    pos.setZ(i, (lobe * pleatDepth + fabricRipple) * drapeWeight);
  }

  geom.computeVertexNormals();
  geom.computeBoundingSphere();
  return geom;
}

/**
 * Pure geometry builder: Curved Rear Cyclorama Velvet Backdrop.
 * Spans a sweeping rear arc behind the stage with broad, organic chiaroscuro lobes.
 */
export function createCurvedBackdropGeometry(options: {
  radius: number;
  height: number;
  arcAngle: number;
  pleatCount: number;
  pleatDepth: number;
  segmentsArc?: number;
  segmentsH?: number;
}): THREE.BufferGeometry {
  const {
    radius,
    height,
    arcAngle,
    pleatCount,
    pleatDepth,
    segmentsArc = 128,
    segmentsH = 24,
  } = options;

  const geom = new THREE.BufferGeometry();
  const vertices: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const startAngle = -arcAngle / 2;

  for (let j = 0; j <= segmentsH; j++) {
    const v = THREE.MathUtils.clamp(j / segmentsH, 0, 1);
    const y = (v - 0.5) * height;
    const invV = Math.max(0, 1.0 - v);

    for (let i = 0; i <= segmentsArc; i++) {
      const u = THREE.MathUtils.clamp(i / segmentsArc, 0, 1);
      const angle = startAngle + u * arcAngle;

      const lobe = sampleOrganicFold(u, pleatCount, 1.1);
      const drapeSag = Math.sin(v * Math.PI) * 0.14;
      const horizontalDrape = Math.sin(v * Math.PI * 2.0 + u * 9.0) * 0.035;

      const drapeWeight = 0.8 + 0.3 * Math.pow(invV, 1.1);
      const displacement = (lobe * pleatDepth + horizontalDrape) * drapeWeight + drapeSag;
      const r = radius + displacement;

      const x = Math.sin(angle) * r;
      const z = -Math.cos(angle) * r;

      vertices.push(x, y, z);
      uvs.push(u, v);
    }
  }

  const stride = segmentsArc + 1;
  for (let j = 0; j < segmentsH; j++) {
    for (let i = 0; i < segmentsArc; i++) {
      const a = j * stride + i;
      const b = (j + 1) * stride + i;
      const c = (j + 1) * stride + (i + 1);
      const d = j * stride + (i + 1);

      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  geom.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  geom.computeBoundingSphere();
  return geom;
}

/**
 * Pure math: compute 3D positions & aim quaternions for 20 lighting fixtures
 * distributed evenly around the 360° Circular Lighting Truss.
 */
export function computeCircularTrussFixtures(options: {
  trussRadius: number;
  trussY: number;
  stageCenterZ: number;
  stageFloorY: number;
  count?: number;
}): TrussFixtureData[] {
  const {
    trussRadius,
    trussY,
    stageCenterZ,
    stageFloorY,
    count = 20,
  } = options;

  const list: TrussFixtureData[] = [];
  const dummy = new THREE.Object3D();
  const targetVec = new THREE.Vector3();

  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    const x = Math.cos(angle) * trussRadius;
    const z = Math.sin(angle) * trussRadius;

    // Aim inward toward a balanced theatrical pool on the open stage deck
    const tx = x * 0.22;
    const ty = stageFloorY;
    const tz = z * 0.22 + stageCenterZ;

    dummy.position.set(x, trussY - 0.19, z + stageCenterZ);
    targetVec.set(tx, ty, tz);
    dummy.lookAt(targetVec);

    list.push({
      index: i,
      angle,
      x,
      z,
      targetPos: [tx, ty, tz],
      quaternion: [
        dummy.quaternion.x,
        dummy.quaternion.y,
        dummy.quaternion.z,
        dummy.quaternion.w,
      ],
    });
  }

  return list;
}

/**
 * Procedural micro-grain textures for velvet fabric & stage deck sheen.
 * Returns null safely in non-DOM (Node test) environments.
 */
export function createVelvetMicroTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const img = ctx.createImageData(size, size);
  const data = img.data;

  // Deterministic pseudo-random fine velvet weave nap
  let seed = 1337;
  for (let i = 0; i < size * size; i++) {
    seed = (seed * 16807) % 2147483647;
    const n = (seed / 2147483647) * 28;
    const y = Math.floor(i / size);
    const x = i % size;
    const warp = Math.sin(x * 0.55) * 6 + Math.cos(y * 0.35) * 4;
    const v = Math.max(185, Math.min(250, Math.round(212 + n + warp)));
    const idx = i * 4;
    data[idx] = v;
    data[idx + 1] = v;
    data[idx + 2] = v;
    data[idx + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 10);
  tex.needsUpdate = true;
  return tex;
}

export function createStageFloorRoughnessTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const img = ctx.createImageData(size, size);
  const data = img.data;

  let seed = 4242;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      seed = (seed * 16807) % 2147483647;
      const noise = (seed / 2147483647) * 18;
      // Radial subtle brushed finish around center
      const dx = x / size - 0.5;
      const dy = y / size - 0.5;
      const r = Math.hypot(dx, dy);
      const radialGrain = Math.sin(r * 140) * 7;
      const val = Math.max(120, Math.min(210, Math.round(156 + noise + radialGrain)));
      const idx = (y * size + x) * 4;
      data[idx] = val;
      data[idx + 1] = val;
      data[idx + 2] = val;
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.needsUpdate = true;
  return tex;
}
