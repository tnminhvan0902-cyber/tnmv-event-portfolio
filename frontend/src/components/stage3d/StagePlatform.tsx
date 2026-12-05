import React, { useEffect, useMemo } from 'react';
import type { Texture } from 'three';
import { createSatinRoughnessTexture, createStageTierGeometry } from './stageGeometry.ts';
import { StageLayout } from './stageLayout.ts';

export function StagePlatform({ layout, environment }: { layout: StageLayout; environment: Texture | null }) {
  const roughness = useMemo(() => createSatinRoughnessTexture(), []);
  const tiers = useMemo(() => [createStageTierGeometry(6.9, 0.28), createStageTierGeometry(6.19, 0.29)], []);
  useEffect(() => () => roughness?.dispose(), [roughness]);
  useEffect(() => () => tiers.forEach(geometry => geometry.dispose()), [tiers]);
  return (
    <group name="stage-platform">
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, layout.floorY - 0.62, 0]} receiveShadow>
        <planeGeometry args={[150, 100]} />
        <meshStandardMaterial color="#100906" metalness={0.48} roughness={0.5} roughnessMap={roughness} bumpMap={roughness} bumpScale={0.002} envMap={environment} envMapIntensity={0.32} />
      </mesh>
      <mesh name="platform-contact-occlusion" position={[0, layout.floorY - 0.614, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[layout.stageScale, layout.stageScale, 1]}>
        <planeGeometry args={[18, 13]} />
        <shaderMaterial transparent depthWrite={false} polygonOffset polygonOffsetFactor={-1} uniforms={{ opacity: { value: 0.56 } }} vertexShader={`varying vec2 vUv; void main(){vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`} fragmentShader={`uniform float opacity; varying vec2 vUv; void main(){ vec2 p=(vUv-.5)*2.; p.y*=1.18; float r=length(p); float shadow=exp(-pow((r-.73)/.115,2.)); gl_FragColor=vec4(0.,0.,0.,shadow*opacity); }`} />
      </mesh>
      <group position={[0, layout.floorY, 0]} scale={[layout.stageScale, 1, layout.stageScale * 0.64]}>
        <mesh position={[0, -0.45, 0]} geometry={tiers[0]} castShadow receiveShadow>
          <meshStandardMaterial color="#21140d" metalness={0.8} roughness={0.36} roughnessMap={roughness} envMap={environment} envMapIntensity={0.8} />
        </mesh>
        <mesh position={[0, -0.302, 0]} receiveShadow>
          <cylinderGeometry args={[6.82, 6.82, 0.012, 128]} />
          <meshStandardMaterial color="#34070e" metalness={0.12} roughness={0.67} roughnessMap={roughness} envMapIntensity={0.35} />
        </mesh>
        <mesh position={[0, -0.15, 0]} geometry={tiers[1]} castShadow receiveShadow>
          <meshPhysicalMaterial color="#805c35" metalness={0.92} roughness={0.34} roughnessMap={roughness} anisotropy={0.6} envMap={environment} envMapIntensity={0.8} />
        </mesh>
        <mesh name="upper-stage-deck" position={[0, 0.002, 0]} receiveShadow>
          <cylinderGeometry args={[6.12, 6.12, 0.012, 128]} />
          <meshPhysicalMaterial color="#510711" roughness={0.78} metalness={0.04} bumpMap={roughness} bumpScale={0.005} clearcoat={0.24} clearcoatRoughness={0.55} envMapIntensity={0.3} />
        </mesh>
        {[{ radius: 6.14, y: 0.008 }, { radius: 6.84, y: -0.296 }].map(edge => (
          <mesh key={edge.radius} position={[0, edge.y, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <torusGeometry args={[edge.radius, 0.013, 8, 144]} />
            <meshStandardMaterial color="#d5af76" metalness={0.92} roughness={0.22} envMap={environment} envMapIntensity={0.6} emissive="#6d3c14" emissiveIntensity={0.05} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
