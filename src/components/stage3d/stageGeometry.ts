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
 * Compute natural 3/4 camera framing so the circular theatre occupies the
 * right ~60% of the desktop Hero while keeping the left typography zone clear.
 */
export function computeCameraFraming(aspect: number): CameraFraming {
  if (aspect < 0.95) {
    // Portrait / mobile viewport: center gently with wider framing
    return {
      position: [-1.4, 2.1, 14.2],
      lookAt: [-0.2, 0.75, -2.0],
      fov: 45,
    };
  }

  if (aspect < 1.32) {
    // Compact tablet / square-ish desktop viewport
    return {
      position: [-3.3, 2.2, 12.6],
      lookAt: [-2.15, 0.82, -2.0],
      fov: 42,
    };
  }

  // Standard widescreen desktop (1280px - 1920px+): subtle 3/4 view, stage on right
  return {
    position: [-3.7, 2.2, 12.1],
    lookAt: [-2.5, 0.82, -2.0],
    fov: 40,
  };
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
