import React, { useLayoutEffect, useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { computeCrystalStrands, createRingBandGeometry, createStageFloorRoughnessTexture } from './stageGeometry.ts';
import { StageLayout, THEATRE } from './stageLayout.ts';
import { CrystalLightField } from './CrystalLightField.tsx';

export function OuterChandelier({ layout, environment, lowPower = false }: { layout: StageLayout; environment: THREE.Texture | null; lowPower?: boolean }) {
  const threads = useRef<THREE.InstancedMesh>(null);
  const crystals = useRef<THREE.InstancedMesh>(null);
  const drops = useRef<THREE.InstancedMesh>(null);
  const glints = useRef<THREE.InstancedMesh>(null);
  const strands = useMemo(() => computeCrystalStrands(layout.strands, THEATRE.outerRadius), [layout.strands]);
  const highlights = useMemo(() => strands.filter(strand => strand.glint), [strands]);
  const band = useMemo(() => createRingBandGeometry(THEATRE.outerRadius, 0.15, 0.18), []);
  const glintGeometry = useMemo(() => {
    const a = new THREE.OctahedronGeometry(0.023).scale(0.17, 1.8, 0.17);
    const b = a.clone().rotateZ(Math.PI / 2);
    const result = mergeGeometries([a, b]);
    a.dispose(); b.dispose();
    return result;
  }, []);
  const brushedMap = useMemo(() => createStageFloorRoughnessTexture(), []);
  useEffect(() => () => band.dispose(), [band]);
  useEffect(() => () => brushedMap?.dispose(), [brushedMap]);
  useEffect(() => () => glintGeometry.dispose(), [glintGeometry]);
  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    const tint = new THREE.Color();
    strands.forEach((strand, i) => {
      dummy.rotation.set(0, 0, 0);
      dummy.position.set(strand.x, -strand.length / 2 - 0.07, strand.z);
      dummy.scale.set(1, strand.length, 1);
      dummy.updateMatrix();
      threads.current?.setMatrixAt(i, dummy.matrix);
      for (let j = 0; j < 3; j++) {
        const variation = (strand.variation * (j + 2) * 1.73) % 1;
        const length = 0.05 + variation * 0.16;
        dummy.position.set(strand.x + Math.sin(i * 2.3 + j) * 0.009, -0.09 - strand.length * (0.24 + j * 0.32), strand.z);
        dummy.rotation.set(0.07 * variation, i * 0.7, (variation - 0.5) * 0.18);
        dummy.scale.set(0.65 + variation * 0.7, length, 0.65 + variation * 0.7);
        dummy.updateMatrix();
        crystals.current?.setMatrixAt(i * 3 + j, dummy.matrix);
        tint.setHSL(0.1, 0.04 + variation * 0.09, variation > 0.7 ? 0.92 : 0.48 + variation * 0.3);
        crystals.current?.setColorAt(i * 3 + j, tint);
      }
      dummy.position.set(strand.x, -strand.length - 0.08, strand.z);
      dummy.rotation.set(0, i * 1.7, 0);
      dummy.scale.set(0.6 + strand.variation * 0.6, 0.9 + strand.variation, 0.6 + strand.variation * 0.5);
      dummy.updateMatrix();
      drops.current?.setMatrixAt(i, dummy.matrix);
    });
    highlights.forEach((strand, i) => {
      dummy.position.set(strand.x, -strand.length - 0.08, strand.z);
      dummy.rotation.set(0, i * 0.8, Math.PI / 4);
      dummy.scale.setScalar(0.55 + strand.variation * 0.5);
      dummy.updateMatrix();
      glints.current?.setMatrixAt(i, dummy.matrix);
    });
    for (const ref of [threads, crystals, drops, glints]) {
      if (!ref.current) continue;
      ref.current.instanceMatrix.needsUpdate = true;
      if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
      ref.current.computeBoundingSphere();
    }
  }, [strands, highlights]);
  return (
    <group name="outer-chandelier" position={[0, layout.outerY, 0]} scale={[layout.ringScale, 1, layout.ringScale]}>
      <mesh geometry={band} scale={[1, 1, THEATRE.ringDepth]} castShadow>
        <meshPhysicalMaterial color={THEATRE.gold} metalness={0.96} roughness={0.48} bumpMap={brushedMap} bumpScale={0.0015} anisotropy={0.35} envMap={environment} envMapIntensity={1.6} />
      </mesh>
      <mesh position={[0, -0.102, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, THEATRE.ringDepth, 1]}>
        <torusGeometry args={[THEATRE.outerRadius - 0.015, 0.01, 8, 144]} />
        <meshStandardMaterial color="#e2bc84" emissive="#c28c48" emissiveIntensity={0.9} metalness={0.85} roughness={0.28} />
      </mesh>
      {[0.22, 0.78, 1.22, 1.78].map(angle => (
        <mesh name="chandelier-suspension-cable" key={angle} position={[Math.cos(angle * Math.PI) * 4.65, 2.25, Math.sin(angle * Math.PI) * 4.65 * THEATRE.ringDepth]}>
          <cylinderGeometry args={[0.007, 0.007, 4.5, 5]} />
          <meshStandardMaterial color="#51412d" metalness={0.8} roughness={0.44} />
        </mesh>
      ))}
      <instancedMesh name="suspension-threads" ref={threads} args={[undefined, undefined, strands.length]}>
        <cylinderGeometry args={[0.0035, 0.0035, 1, 4]} />
        <meshStandardMaterial color="#493f32" metalness={0.35} roughness={0.82} envMapIntensity={0.15} />
      </instancedMesh>
      <instancedMesh name="static-crystal-rods" ref={crystals} args={[undefined, undefined, strands.length * 3]}>
        <cylinderGeometry args={[0.012, 0.018, 1, 5]} />
        <meshPhysicalMaterial color="#fff8ea" metalness={0} roughness={0.075} transmission={layout.compact ? 0 : 0.5} thickness={0.085} clearcoat={1} clearcoatRoughness={0.06} ior={1.52} reflectivity={1} envMap={environment} envMapIntensity={2.5} />
      </instancedMesh>
      <instancedMesh name="crystal-drops" ref={drops} args={[undefined, undefined, strands.length]}>
        <icosahedronGeometry args={[0.027, 0]} />
        <meshPhysicalMaterial color="#fff4df" metalness={0.04} roughness={0.075} clearcoat={1} envMap={environment} envMapIntensity={2.65} emissive="#b67a30" emissiveIntensity={0.055} />
      </instancedMesh>
      <instancedMesh name="static-crystal-highlights" ref={glints} args={[glintGeometry, undefined, highlights.length]}>
        <meshStandardMaterial color="#fff2d2" emissive="#ffdc9d" emissiveIntensity={0.95} />
      </instancedMesh>
      <CrystalLightField strands={strands} compact={layout.compact} lowPower={lowPower} />
    </group>
  );
}
