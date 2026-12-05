/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { StageScene } from './StageScene.tsx';

interface StageCanvasProps {
  heroElementId?: string;
  className?: string;
}

function detectSoftwareWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const probeCanvas = document.createElement('canvas');
    const gl =
      (probeCanvas.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (probeCanvas.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) return false;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

export const StageCanvas: React.FC<StageCanvasProps> = ({
  heroElementId = 'hero-3d-stage',
  className = '',
}) => {
  const [webglSupported, setWebglSupported] = useState<boolean>(true);
  const [contextLost, setContextLost] = useState<boolean>(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const isSoftwareGl = useMemo(() => detectSoftwareWebGL(), []);

  // Mutable pointer ref: avoids triggering costly React DOM re-renders on mousemove
  const pointerState = useRef<{ x: number; y: number; isHovering: boolean }>({
    x: 0,
    y: 0,
    isHovering: false,
  });

  // Check WebGL availability & reduced-motion preference
  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const gl = (
        canvas.getContext('webgl2') ||
        canvas.getContext('webgl') ||
        canvas.getContext('experimental-webgl')
      ) as WebGLRenderingContext | null;
      if (!gl) {
        setWebglSupported(false);
      } else {
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      }
    } catch {
      setWebglSupported(false);
    }

    if (typeof window !== 'undefined' && window.matchMedia) {
      const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      setReducedMotion(motionQuery.matches);

      const handleChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
      motionQuery.addEventListener('change', handleChange);
      return () => motionQuery.removeEventListener('change', handleChange);
    }
  }, []);

  // Set up global/hero pointer listeners for smooth 3D parallax tracking
  useEffect(() => {
    const heroEl = document.getElementById(heroElementId);
    if (!heroEl) return;

    const handlePointerMove = (e: PointerEvent) => {
      const rect = heroEl.getBoundingClientRect();
      if (
        e.clientY >= rect.top - 50 &&
        e.clientY <= rect.bottom + 50 &&
        e.clientX >= rect.left &&
        e.clientX <= rect.right
      ) {
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
        pointerState.current = {
          x: Math.max(-1, Math.min(1, nx)),
          y: Math.max(-1, Math.min(1, ny)),
          isHovering: true,
        };
      } else {
        pointerState.current.isHovering = false;
      }
    };

    const handlePointerLeave = () => {
      pointerState.current = {
        x: 0,
        y: 0,
        isHovering: false,
      };
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    heroEl.addEventListener('pointerleave', handlePointerLeave);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      heroEl.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, [heroElementId]);

  if (!webglSupported || contextLost) {
    // Graceful architectural fallback if WebGL is unavailable or lost
    return (
      <div
        className={`pointer-events-none absolute inset-0 bg-[#111317] ${className}`}
        aria-hidden="true"
      >
        <div
          className="absolute inset-0 opacity-45"
          style={{
            background:
              'radial-gradient(ellipse at 65% 42%, rgba(182, 155, 120, 0.22) 0%, rgba(62, 20, 34, 0.35) 38%, #111317 78%)',
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#111317]/60 to-[#111317]" />
      </div>
    );
  }

  return (
    <div
      data-testid="stage-3d-container"
      className={`pointer-events-none absolute inset-0 overflow-hidden bg-[#111317] ${className}`}
      aria-hidden="true"
    >
      <Canvas
        frameloop={isSoftwareGl ? 'demand' : 'always'}
        shadows={!isSoftwareGl ? { type: THREE.PCFSoftShadowMap } : false}
        camera={{
          position: [-3.7, 2.2, 12.1],
          fov: 40,
          near: 0.1,
          far: 50,
        }}
        gl={{
          antialias: !isSoftwareGl,
          alpha: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
        }}
        dpr={isSoftwareGl ? 1 : [1, 2]}
        onCreated={({ gl }) => {
          const canvasEl = gl.domElement;
          canvasEl.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            setContextLost(true);
          });
          canvasEl.addEventListener('webglcontextrestored', () => {
            setContextLost(false);
          });
        }}
      >
        <StageScene
          pointerStateRef={pointerState}
          reducedMotion={reducedMotion}
          isSoftwareGl={isSoftwareGl}
        />
      </Canvas>

      {/* Seamless Multi-Stop Atmospheric Scrims (Zero rectangular boundaries) */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(17,19,23,0.96) 0%, rgba(17,19,23,0.86) 24%, rgba(17,19,23,0.42) 42%, rgba(17,19,23,0.0) 60%, rgba(17,19,23,0.45) 100%)',
        }}
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#111317] via-[#111317]/70 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#111317]/50 to-transparent" />
    </div>
  );
};
