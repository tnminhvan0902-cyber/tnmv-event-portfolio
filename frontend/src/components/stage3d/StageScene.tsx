import {readiness} from './readiness.ts';
/** @license SPDX-License-Identifier: Apache-2.0 */
import React, { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { computeCameraFraming } from './stageGeometry.ts';
import { computeStageLayout, THEATRE } from './stageLayout.ts';
import { OuterChandelier } from './OuterChandelier.tsx';
import { InnerLightRing } from './InnerLightRing.tsx';
import { StagePlatform } from './StagePlatform.tsx';
import { SideCurtains } from './SideCurtains.tsx';
import { StageLighting } from './StageLighting.tsx';
import { StageRenderer } from './StageRenderer.tsx';
import {RouteCueController} from './RouteCueController.tsx';
import {StageInteraction} from './StageInteraction.tsx';

interface StageSceneProps {
  isSoftwareGl?: boolean;
  cue?:string;
}

function StudioEnvironment({ onReady, lowPower }: { onReady: (texture: THREE.Texture) => void; lowPower: boolean }) {
  const { gl, scene, invalidate } = useThree();
  useEffect(() => {
    let current: THREE.WebGLRenderTarget | null = null;
    const rebuild = () => {
    const generator = new THREE.PMREMGenerator(gl);
    const room = new THREE.Scene();
    room.background = new THREE.Color('#080604');
    const cards: THREE.Mesh[] = [];
    const card = (w: number, h: number, position: [number, number, number], color: [number, number, number]) => {
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(...color), side: THREE.DoubleSide }));
      mesh.position.set(...position);
      mesh.lookAt(0, 2, 0);
      room.add(mesh);
      cards.push(mesh);
    };
    card(3, 0.55, [2.2, 8, 5], [2.2, 1.15, 0.42]);
    card(0.7, 5, [-6, 3, 4], [1.4, 0.78, 0.3]);
    card(0.6, 4, [7, 4, -2], [1.2, 0.7, 0.28]);
    card(5, 0.4, [0, 0.5, 7], [1.2, 0.83, 0.46]);
    const environment = generator.fromScene(room, 0.05, 0.1, 100, { size: lowPower ? 64 : 256 });
    current?.dispose();
    current = environment;
    scene.environment = environment.texture;
    scene.environmentIntensity = 0.1;
    onReady(environment.texture);
    readiness.mark('environment');
    cards.forEach(mesh => { mesh.geometry.dispose(); (mesh.material as THREE.Material).dispose(); });
    generator.dispose();
    invalidate();
    };
    // A lost context has already released its native GPU handles. Do not delete
    // those handles after restoration, when a new context owns the renderer.
    const lost = () => { current = null; };
    rebuild();
    gl.domElement.addEventListener('webglcontextlost', lost);
    gl.domElement.addEventListener('webglcontextrestored', rebuild);
    return () => {
      gl.domElement.removeEventListener('webglcontextlost', lost);
      gl.domElement.removeEventListener('webglcontextrestored', rebuild);
      scene.environment = null;
      current?.dispose();
    };
  }, [gl, scene, invalidate, onReady, lowPower]);
  return null;
}

function CameraController() {
  const { camera, size, invalidate } = useThree();
  const framing = useMemo(() => computeCameraFraming(size.width / Math.max(1, size.height)), [size.width, size.height]);
  useLayoutEffect(() => {
    camera.position.set(...framing.position);
    camera.lookAt(...framing.lookAt);
    if (camera instanceof THREE.PerspectiveCamera) { camera.fov = framing.fov; camera.updateProjectionMatrix(); }
    invalidate();
  }, [camera, framing, invalidate]);
  return null;
}

export function StageScene({ isSoftwareGl = false,cue="home" }: StageSceneProps) {
  const size = useThree(state => state.size);
  const [environment, setEnvironment] = useState<THREE.Texture | null>(null);
  const layout = useMemo(() => computeStageLayout(size.width / Math.max(size.height, 1)), [size.width, size.height]);
  return <>
    <color attach="background" args={[THEATRE.black]} />
    <fog attach="fog" args={[THEATRE.black, 29, 66]} />
    <StudioEnvironment onReady={setEnvironment} lowPower={isSoftwareGl} />
    <CameraController />
    <StageRenderer animateAtmosphere={!isSoftwareGl} />
    <RouteCueController cue={cue} />
    <StageInteraction />
    <StageLighting layout={layout} lowPower={isSoftwareGl} />
    <OuterChandelier layout={layout} environment={environment} lowPower={isSoftwareGl} />
    <InnerLightRing layout={layout} environment={environment} />
    <StagePlatform layout={layout} environment={environment} />
    <SideCurtains layout={layout} />
  </>;
}
