import * as THREE from 'three';
import { computeCrystalStrands } from './stageGeometry.ts';

/** Stable seeds keep each light's identity across renders and context recovery. */
export function createCrystalLightGeometry(strands: ReturnType<typeof computeCrystalStrands>, compact: boolean) {
  const positions: number[] = [], paths: number[] = [], styles: number[] = [], windows: number[] = [];
  const random = (n: number) => { const x = Math.sin(n * 127.1 + 91.7) * 43758.5453; return x - Math.floor(x); };
  const push = (x: number, y: number, z: number, length: number, kind: number, seed: number) => {
    positions.push(x, y, z);
    const speed = kind === 2 ? .09 + random(seed + 1) * .05 : .25 + random(seed + 1) * .20;
    const travel = kind === 0 ? 1 : length / speed;
    const period = travel + 3.8 + random(seed + 5) * 4;
    paths.push(length, kind, random(seed), 1 / period);
    const rank = random(seed + 4);
    const diameter = kind === 0 ? (rank > .91 ? 12 : rank > .68 ? 7 : 3.5) : kind === 1 ? 6 : 4;
    styles.push(diameter + random(seed + 2) * 1.1, .55 + random(seed + 3) * .45, rank);
    windows.push(travel / period);
  };
  strands.forEach((strand, i) => {
    for (let j = 0; j < (compact ? 2 : 3); j++) {
      const fraction = j === 0 ? 1 : 0.24 + (j - 1) * 0.32;
      push(strand.x, -0.08 - strand.length * fraction, strand.z, 0, 0, i * 17 + j * 7);
    }
    if (i % (compact ? 4 : 3) === 0) {
      // Only the lateral strands spill below the crystal ends.
      const spill = Math.abs(strand.x) > 3.4 ? 0.65 + random(i + 5) * 1.5 : 0.18;
      push(strand.x, -0.08, strand.z, strand.length + spill, 1, i * 19 + 13);
    }
  });
  for (let i = 0; i < (compact ? 5 : 12); i++) {
    const side = i % 2 ? -1 : 1;
    push(side * (3.65 + random(i + 501) * 1.35), -0.55 - random(i + 502) * 0.7, (random(i + 503) - 0.5) * 4.5, 1.2 + random(i + 504), 2, i + 700);
  }
  const lateral = strands.filter(strand => Math.abs(strand.x) > 2.8);
  for (let i = 0; i < (compact ? 64 : 168) && lateral.length; i++) {
    const strand = lateral[i % lateral.length];
    const distance = (compact ? 2.1 : 3.1) + random(i + 724) * (compact ? 1.15 : 2.25);
    push(strand.x, -.08 - strand.length * .25, strand.z + .06, distance, 3, 1100 + i * 13);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('lightPath', new THREE.Float32BufferAttribute(paths, 4));
  geometry.setAttribute('lightStyle', new THREE.Float32BufferAttribute(styles, 3));
  geometry.setAttribute('travelWindow', new THREE.Float32BufferAttribute(windows, 1));
  geometry.computeBoundingSphere();
  // Vertex animation stays within this local bound; no CPU buffer writes/frame.
  if (geometry.boundingSphere) geometry.boundingSphere.radius += compact ? 4 : 7;
  return geometry;
}
