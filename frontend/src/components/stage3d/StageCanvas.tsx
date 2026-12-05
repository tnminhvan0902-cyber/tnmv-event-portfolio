import {readiness} from './readiness.ts';
/** @license SPDX-License-Identifier: Apache-2.0 */
import React, { useEffect, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { StageScene } from './StageScene.tsx';
import {finishOpening} from './livingStage.ts';

function StageFallback() {
  return <div data-testid="stage-fallback" className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 50% 90%, #28150c 0%, #0c0705 38%, #050303 72%)' }} />;
}

class StageErrorBoundary extends React.Component<{ children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { readiness.fail(); }
  render() { return this.state.failed ? <StageFallback /> : this.props.children; }
}

function CanvasLifecycle({ onContextChange }: { onContextChange: (lost: boolean) => void }) {
  const { gl, scene, invalidate } = useThree();
  useEffect(() => {
    const canvas = gl.domElement;
    const lost = (event: Event) => {
      event.preventDefault();
      // An interrupted intro must never keep the independent HTML hidden.
      readiness.fail();finishOpening();
      // Release renderer registrations while the old context is lost. Otherwise
      // Three's old dispose listeners survive restoration and try to delete
      // obsolete GPU handles when the user later leaves Home. CPU data stays
      // intact and is uploaded again by the restored renderer.
      const geometries = new Set<THREE.BufferGeometry>();
      const materials = new Set<THREE.Material>();
      const textures = new Set<THREE.Texture>();
      scene.traverse(object => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Points) {
          geometries.add(object.geometry);
          (Array.isArray(object.material) ? object.material : [object.material]).forEach(material => materials.add(material));
        }
      });
      materials.forEach(material => {
        Object.values(material).forEach(value => { if (value instanceof THREE.Texture) textures.add(value); });
        material.dispose();
      });
      geometries.forEach(geometry => geometry.dispose());
      textures.forEach(texture => texture.dispose());
      onContextChange(true);
    };
    const restored = () => { gl.shadowMap.needsUpdate = true; onContextChange(false); invalidate(); };
    canvas.addEventListener('webglcontextlost', lost);
    canvas.addEventListener('webglcontextrestored', restored);
    return () => {
      canvas.removeEventListener('webglcontextlost', lost);
      canvas.removeEventListener('webglcontextrestored', restored);
    };
  }, [gl, scene, invalidate, onContextChange]);
  return null;
}

export function StageCanvas({ heroElementId = 'hero-3d-stage', className = '', active=true, cue='home' }: { heroElementId?: string; className?: string; active?:boolean; cue?:string }) {
  const [capability, setCapability] = useState<{ supported: boolean; software: boolean } | null>(null);
  const [reducedEffects,setReducedEffects] = useState(false);
  useEffect(()=>{const reduce=()=>setReducedEffects(true);window.addEventListener('stage-effects-reduced',reduce);return()=>window.removeEventListener('stage-effects-reduced',reduce);},[]);
  const [contextLost, setContextLost] = useState(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2');
    if (!gl) { setCapability({ supported: false, software: false });readiness.fail();finishOpening(); return; }
    const extension = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = String(gl.getParameter(extension ? extension.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    setCapability({ supported: true, software: /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(renderer) });
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  }, []);

  useEffect(() => {
    if (!active) { setVisible(false); return; }
    setVisible(true);
    const element = document.getElementById(heroElementId);
    if (!element) {setVisible(true);return;}
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: '60px' });
    observer.observe(element);
    return () => observer.disconnect();
  }, [heroElementId, active]);

  return (
    <div data-testid="stage-3d-container" data-context-lost={contextLost} className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden="true">
      {!capability?.supported || reducedEffects ? <StageFallback /> : <StageErrorBoundary>
        <div className="absolute inset-0" style={{ visibility: contextLost ? 'hidden' : 'visible' }}>
          <Canvas
            frameloop={visible && active ? 'demand' : 'never'}
            shadows={capability.software ? false : { type: THREE.PCFShadowMap }}
            camera={{ position: [0, 2, 24], fov: 30, near: 0.1, far: 90 }}
            gl={{ antialias: !capability.software, alpha: false, powerPreference: 'default', toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1 }}
            dpr={capability.software ? 1 : [1, 1.5]}
            onCreated={({ gl }) => {
              gl.outputColorSpace = THREE.SRGBColorSpace;
              // Stage, fixtures and camera are static. Particle animation does
              // not cast shadows, so reuse the real maps between frames.
              gl.shadowMap.autoUpdate = false;
              gl.shadowMap.needsUpdate = true;
            }}
          >
            <CanvasLifecycle onContextChange={setContextLost} />
            <StageScene isSoftwareGl={capability.software} cue={cue} />
          </Canvas>
        </div>
      </StageErrorBoundary>}
      {contextLost && <StageFallback />}
      <div className="absolute inset-x-0 bottom-0 h-12" style={{ background: 'linear-gradient(to top, #050303, transparent)' }} />
    </div>
  );
}
