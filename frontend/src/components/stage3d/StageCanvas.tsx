import { readiness } from "./readiness.ts";
/** @license SPDX-License-Identifier: Apache-2.0 */
import React, { useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { StageScene } from "./StageScene.tsx";
import { finishOpening } from "./livingStage.ts";
import { StagePoster, StageErrorBoundary } from "./StagePoster.tsx";

function CanvasLifecycle({
  onContextChange,
  onReady,
  running,
}: {
  onContextChange: (lost: boolean) => void;
  onReady: (ready: boolean) => void;
  running: boolean;
}) {
  const { gl, scene, invalidate } = useThree();
  const rendered = useRef(false);
  // StageRenderer draws at priority 1. Reveal the Canvas only after that frame.
  useFrame(() => {
    if (!rendered.current && !gl.getContext().isContextLost()) {
      rendered.current = true;
      onReady(true);
    }
  }, 2);
  useEffect(() => {
    if (running) invalidate();
  }, [running, invalidate]);
  useEffect(() => {
    const canvas = gl.domElement;
    const lost = (event: Event) => {
      event.preventDefault();
      rendered.current = false;
      onReady(false);
      // An interrupted intro must never keep the independent HTML hidden.
      readiness.fail();
      finishOpening();
      // Release renderer registrations while the old context is lost. Otherwise
      // Three's old dispose listeners survive restoration and try to delete
      // obsolete GPU handles when the user later leaves Home. CPU data stays
      // intact and is uploaded again by the restored renderer.
      const geometries = new Set<THREE.BufferGeometry>();
      const materials = new Set<THREE.Material>();
      const textures = new Set<THREE.Texture>();
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Points) {
          geometries.add(object.geometry);
          (Array.isArray(object.material)
            ? object.material
            : [object.material]
          ).forEach((material) => materials.add(material));
        }
      });
      materials.forEach((material) => {
        Object.values(material).forEach((value) => {
          if (value instanceof THREE.Texture) textures.add(value);
        });
        material.dispose();
      });
      geometries.forEach((geometry) => geometry.dispose());
      textures.forEach((texture) => texture.dispose());
      onContextChange(true);
    };
    const restored = () => {
      gl.shadowMap.needsUpdate = true;
      onContextChange(false);
      invalidate();
    };
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", restored);
    return () => {
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", restored);
    };
  }, [gl, scene, invalidate, onContextChange, onReady]);
  return null;
}

export function StageCanvas({
  heroElementId = "hero-3d-stage",
  className = "",
  active = true,
  paused = false,
  cue = "home",
}: {
  heroElementId?: string;
  className?: string;
  active?: boolean;
  paused?: boolean;
  cue?: string;
}) {
  const [capability, setCapability] = useState<{
    supported: boolean;
    software: boolean;
  } | null>(null);
  const [reducedEffects, setReducedEffects] = useState(false);
  useEffect(() => {
    const reduce = () => setReducedEffects(true);
    window.addEventListener("stage-effects-reduced", reduce);
    return () => window.removeEventListener("stage-effects-reduced", reduce);
  }, []);
  const [contextLost, setContextLost] = useState(false);
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(true);
  const [documentVisible, setDocumentVisible] = useState(
    () => !document.hidden,
  );
  const running = visible && active && documentVisible && !paused;

  useEffect(() => {
    const update = () => setDocumentVisible(!document.hidden);
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);

  useEffect(() => {
    const probe = document.createElement("canvas");
    const gl = probe.getContext("webgl2");
    if (!gl) {
      setCapability({ supported: false, software: false });
      readiness.fail();
      finishOpening();
      return;
    }
    const extension = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = String(
      gl.getParameter(
        extension ? extension.UNMASKED_RENDERER_WEBGL : gl.RENDERER,
      ),
    );
    setCapability({
      supported: true,
      software: /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(
        renderer,
      ),
    });
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  }, []);

  useEffect(() => {
    if (!active) {
      setVisible(false);
      return;
    }
    setVisible(true);
    const element = document.getElementById(heroElementId);
    if (!element) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { rootMargin: "60px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [heroElementId, active]);

  return (
    <div
      data-testid="stage-3d-container"
      data-context-lost={contextLost}
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      aria-hidden="true"
    >
      <StagePoster />
      {capability?.supported && !reducedEffects && (
        <StageErrorBoundary>
          <div
            className="absolute inset-0"
            style={{ visibility: contextLost || !ready ? "hidden" : "visible" }}
          >
            <Canvas
              frameloop={running ? "demand" : "never"}
              shadows={
                capability.software ? false : { type: THREE.PCFShadowMap }
              }
              camera={{ position: [0, 2, 24], fov: 30, near: 0.1, far: 90 }}
              gl={{
                antialias: !capability.software,
                alpha: false,
                powerPreference: "default",
                toneMapping: THREE.ACESFilmicToneMapping,
                toneMappingExposure: 1,
              }}
              dpr={capability.software ? 1 : [1, 1.5]}
              onCreated={({ gl }) => {
                gl.outputColorSpace = THREE.SRGBColorSpace;
                // Stage, fixtures and camera are static. Particle animation does
                // not cast shadows, so reuse the real maps between frames.
                gl.shadowMap.autoUpdate = false;
                gl.shadowMap.needsUpdate = true;
              }}
            >
              <CanvasLifecycle
                onContextChange={setContextLost}
                onReady={setReady}
                running={running}
              />
              <StageScene isSoftwareGl={capability.software} cue={cue} />
            </Canvas>
          </div>
        </StageErrorBoundary>
      )}
      <div
        className="absolute inset-x-0 bottom-0 h-12"
        style={{ background: "linear-gradient(to top, #050303, transparent)" }}
      />
    </div>
  );
}
