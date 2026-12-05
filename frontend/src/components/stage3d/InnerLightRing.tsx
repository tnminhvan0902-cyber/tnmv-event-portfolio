import React, { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { createRingBandGeometry } from './stageGeometry.ts';
import { StageLayout, THEATRE } from './stageLayout.ts';

export function InnerLightRing({ layout, environment }: { layout: StageLayout; environment: THREE.Texture | null }) {
  const bodies = useRef<THREE.InstancedMesh>(null);
  const lenses = useRef<THREE.InstancedMesh>(null);
  const yokes = useRef<THREE.InstancedMesh>(null);
  const band = useMemo(() => createRingBandGeometry(THEATRE.innerRadius, 0.085, 0.11), []);
  const count = 12;
  useEffect(() => () => band.dispose(), [band]);
  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    const up = new THREE.Vector3(0, 1, 0);
    const direction = new THREE.Vector3();
    const position = new THREE.Vector3();
    for (let i = 0; i < count; i++) {
      const theta = (i / count) * Math.PI * 2;
      const x = Math.cos(theta) * (THEATRE.innerRadius - 0.1);
      const z = Math.sin(theta) * (THEATRE.innerRadius - 0.1) * THEATRE.ringDepth;
      position.set(x, -0.19, z);
      direction.set(-x * 0.2, -1, -z * 0.2).normalize();
      dummy.quaternion.setFromUnitVectors(up, direction);
      dummy.position.copy(position);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      bodies.current?.setMatrixAt(i, dummy.matrix);
      dummy.position.copy(position).addScaledVector(direction, 0.13);
      dummy.updateMatrix();
      lenses.current?.setMatrixAt(i, dummy.matrix);
      for (let side = 0; side < 2; side++) {
        dummy.quaternion.identity();
        dummy.position.set(x + (side ? 0.105 : -0.105), -0.09, z);
        dummy.updateMatrix();
        yokes.current?.setMatrixAt(i * 2 + side, dummy.matrix);
      }
    }
    for (const ref of [bodies, lenses, yokes]) {
      if (!ref.current) continue;
      ref.current.instanceMatrix.needsUpdate = true;
      ref.current.computeBoundingSphere();
    }
  }, []);
  return (
    <group name="inner-suspended-light-ring" position={[0, layout.innerY, 0]} scale={[layout.ringScale, 1, layout.ringScale]}>
      <mesh geometry={band} scale={[1, 1, THEATRE.ringDepth]} castShadow>
        <meshStandardMaterial color="#70563a" metalness={0.91} roughness={0.36} envMap={environment} envMapIntensity={1.2} />
      </mesh>
      <mesh position={[0, -0.066, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, THEATRE.ringDepth, 1]}>
        <torusGeometry args={[THEATRE.innerRadius - 0.01, 0.009, 8, 112]} />
        <meshStandardMaterial color="#cba576" emissive="#ae7b3e" emissiveIntensity={0.5} metalness={0.85} roughness={0.33} />
      </mesh>
      <instancedMesh name="fixture-housings" ref={bodies} args={[undefined, undefined, count]} castShadow>
        <cylinderGeometry args={[0.1, 0.085, 0.25, 12]} />
        <meshStandardMaterial color="#1d1913" metalness={0.76} roughness={0.4} />
      </instancedMesh>
      <instancedMesh name="fixture-lenses" ref={lenses} args={[undefined, undefined, count]}>
        <cylinderGeometry args={[0.075, 0.075, 0.014, 12]} />
        <meshStandardMaterial color="#e5cba2" emissive="#f0bf79" emissiveIntensity={1.5} roughness={0.23} />
      </instancedMesh>
      <instancedMesh name="fixture-yokes" ref={yokes} args={[undefined, undefined, count * 2]}>
        <boxGeometry args={[0.018, 0.18, 0.028]} />
        <meshStandardMaterial color="#55442f" metalness={0.85} roughness={0.35} />
      </instancedMesh>
      {[0, 2.094, 4.189].map(theta => (
        <mesh key={theta} position={[Math.cos(theta) * THEATRE.innerRadius, (layout.outerY - layout.innerY) / 2, Math.sin(theta) * THEATRE.innerRadius * THEATRE.ringDepth]}>
          <cylinderGeometry args={[0.005, 0.005, layout.outerY - layout.innerY, 4]} />
          <meshStandardMaterial color="#6e593b" metalness={0.8} roughness={0.4} />
        </mesh>
      ))}
    </group>
  );
}
