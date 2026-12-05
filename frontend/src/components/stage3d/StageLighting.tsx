import React, { useLayoutEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { StageLayout, THEATRE } from './stageLayout.ts';
import { BeamSpec, StageAtmosphere } from './StageAtmosphere.tsx';

export function StageLighting({ layout, lowPower }: { layout: StageLayout; lowPower: boolean }) {
  const invalidate = useThree(state => state.invalidate);
  const gl = useThree(state => state.gl);
  const lights = useMemo(() => {
    const fixture = (angle: number): [number, number, number] => [Math.cos(angle) * (THEATRE.innerRadius - 0.1) * layout.ringScale, layout.innerY - 0.32, Math.sin(angle) * (THEATRE.innerRadius - 0.1) * THEATRE.ringDepth * layout.ringScale];
    const spread = (angle: number) => Math.atan(Math.tan(angle) * layout.stageScale);
    return [
      { name: 'champagne-key', position: fixture(Math.PI / 2), target: [0, layout.floorY + 0.02, -0.9], angle: spread(0.29), color: '#ffdda7', intensity: 520 },
      { name: 'left-tungsten-fill', position: fixture(7 * Math.PI / 6), target: [-4 * layout.stageScale, layout.floorY + 0.02, -0.5], angle: spread(0.36), color: '#efc188', intensity: 145 },
      { name: 'right-tungsten-fill', position: fixture(11 * Math.PI / 6), target: [4 * layout.stageScale, layout.floorY + 0.02, -0.5], angle: spread(0.36), color: '#efc188', intensity: 145 },
      { name: 'side-contact-fill', position: [-6 * layout.stageScale, 4.2, -6 * layout.stageScale], target: [0, layout.floorY - 0.62, 0], angle: 0.7, color: '#f2c995', intensity: 120 },
    ] as (BeamSpec & { name: string; intensity: number })[];
  }, [layout]);
  const targets = useMemo(() => lights.map(light => { const target = new THREE.Object3D(); target.position.set(...light.target); return target; }), [lights]);
  useLayoutEffect(() => { targets.forEach(target => target.updateMatrixWorld(true)); gl.shadowMap.needsUpdate = true; invalidate(); }, [targets, gl, invalidate]);
  return <group name="functional-lighting">
    {targets.map((target, i) => <primitive key={i} object={target} />)}
    {lights.map((light, i) => <spotLight key={light.name} name={light.name} position={light.position} target={targets[i]} color={light.color} intensity={light.intensity} angle={light.angle} penumbra={0.9} distance={32} decay={2} castShadow={!lowPower && (i === 0 || i === 3)} shadow-mapSize-width={i === 0 ? 1024 : 768} shadow-mapSize-height={i === 0 ? 1024 : 768} shadow-bias={-0.00025} shadow-normalBias={0.04} shadow-radius={4} shadow-camera-near={0.5} shadow-camera-far={32} />)}
    <pointLight name="chandelier-metal-highlight" position={[0, layout.outerY + 0.7, 4.8]} color="#ffd69a" intensity={1.7} distance={15} decay={2} />
    <pointLight name="crystal-facet-accent" position={[-2.8 * layout.ringScale, layout.outerY - 0.4, 0.4]} color="#ffe4b8" intensity={10} distance={7} decay={2} />
    <pointLight name="left-velvet-graze" position={[-8.3 * layout.curtainScale, 3.2, 2.4]} color="#ffd0a1" intensity={65} distance={11} decay={2} />
    <pointLight name="right-velvet-graze" position={[8.3 * layout.curtainScale, 3.2, 2.4]} color="#ffd0a1" intensity={65} distance={11} decay={2} />
    <pointLight name="oxblood-deck-rim" position={[0, layout.floorY + 0.85, -2.8 * layout.stageScale]} color="#d34d31" intensity={1.2} distance={7} decay={2} />
    <pointLight name="front-metal-accent" position={[1, layout.floorY + 1.2, 8]} color="#cba06c" intensity={28} distance={16} decay={2} />
    <hemisphereLight args={['#b18a60', '#0d0404', 0.025]} />
    {!lowPower && <StageAtmosphere lights={lights.slice(0, 3)} compact={layout.compact} />}
  </group>;
}
