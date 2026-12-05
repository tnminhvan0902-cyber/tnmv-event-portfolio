/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useMemo, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  computeCameraFraming,
  computeCircularTrussFixtures,
  createCurvedBackdropGeometry,
  createProsceniumDrapeGeometry,
  createStageFloorRoughnessTexture,
  createVelvetMicroTexture,
  createWingDrapeGeometry,
} from './stageGeometry.ts';

interface PointerState {
  x: number;
  y: number;
  isHovering: boolean;
}

interface StageSceneProps {
  pointerStateRef: React.RefObject<PointerState>;
  reducedMotion?: boolean;
  isSoftwareGl?: boolean;
}

/**
 * Paces frames on software WebGL (SwiftShader/llvmpipe) via WebGL2 fenceSync + 80ms cooldown
 * so CPU rendering never starves the browser main thread or blocks compositor snapshots.
 * Keeps identical scene geometry, materials, and lighting.
 */
function SoftwareGlPacer({ enabled }: { enabled: boolean }) {
  const { gl, invalidate } = useThree();
  const pendingRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const unmountedRef = useRef(false);

  useEffect(() => {
    unmountedRef.current = false;
    if (!enabled) return;
    invalidate();
    return () => {
      unmountedRef.current = true;
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, [enabled, invalidate]);

  useFrame(() => {
    if (!enabled || pendingRef.current || unmountedRef.current) return;
    pendingRef.current = true;

    const context = gl.getContext() as WebGL2RenderingContext | null;
    if (context && typeof context.fenceSync === 'function') {
      const sync = context.fenceSync(context.SYNC_GPU_COMMANDS_COMPLETE, 0);
      context.flush();
      const poll = () => {
        if (unmountedRef.current) {
          if (sync) context.deleteSync(sync);
          return;
        }
        const status = sync ? context.getSyncParameter(sync, context.SYNC_STATUS) : context.SIGNALED;
        if (status === context.UNSIGNALED) {
          timerRef.current = window.setTimeout(poll, 8);
        } else {
          if (sync) context.deleteSync(sync);
          timerRef.current = window.setTimeout(() => {
            pendingRef.current = false;
            if (!unmountedRef.current) invalidate();
          }, 90);
        }
      };
      timerRef.current = window.setTimeout(poll, 8);
    } else {
      timerRef.current = window.setTimeout(() => {
        pendingRef.current = false;
        if (!unmountedRef.current) invalidate();
      }, 90);
    }
  });

  return null;
}

const STAGE_CENTER_Z = -2.0;
const STAGE_DECK_Y = -1.08;
const TRUSS_Y = 3.15;
const TRUSS_RADIUS = 3.15;
const TRUSS_INNER_RADIUS = 2.88;
const TRUSS_HEIGHT = 0.30;

// Reusable scratch vectors (zero per-frame GC allocations)
const _targetCamPos = new THREE.Vector3();
const _targetLookAt = new THREE.Vector3();

/**
 * Generates a subtle procedural studio environment map via RoomEnvironment
 * so metallic truss chords, yokes, and champagne gold trims reflect light realistically.
 */
function StudioEnvironment() {
  const { gl, scene } = useThree();

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    pmrem.compileEquirectangularShader();
    const roomEnv = new RoomEnvironment();
    const renderTarget = pmrem.fromScene(roomEnv, 0.04);

    scene.environment = renderTarget.texture;
    scene.environmentIntensity = 0.36;

    roomEnv.dispose();
    pmrem.dispose();

    return () => {
      scene.environment = null;
      renderTarget.dispose();
    };
  }, [gl, scene]);

  return null;
}

/**
 * 3/4 Perspective Camera Controller:
 * Places the theatre stage cleanly on the right ~60% of the desktop Hero
 * while keeping the left typography zone completely unobstructed.
 */
function CameraController({
  pointerStateRef,
  reducedMotion = false,
}: {
  pointerStateRef: React.RefObject<PointerState>;
  reducedMotion?: boolean;
}) {
  const { size, camera } = useThree();
  const currentLookAt = useRef(new THREE.Vector3(-2.5, 0.82, STAGE_CENTER_Z));

  const framing = useMemo(() => {
    const aspect = size.width / Math.max(1, size.height);
    return computeCameraFraming(aspect);
  }, [size.width, size.height]);

  useEffect(() => {
    if (camera instanceof THREE.PerspectiveCamera && camera.fov !== framing.fov) {
      camera.fov = framing.fov;
      camera.updateProjectionMatrix();
    }
  }, [camera, framing.fov]);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const [baseX, baseY, baseZ] = framing.position;
    const [lookX, lookY, lookZ] = framing.lookAt;

    if (reducedMotion) {
      _targetCamPos.set(baseX, baseY, baseZ);
      _targetLookAt.set(lookX, lookY, lookZ);
    } else {
      const ptr = pointerStateRef.current || { x: 0, y: 0, isHovering: false };
      if (ptr.isHovering) {
        _targetCamPos.set(
          baseX + ptr.x * 1.25,
          baseY + ptr.y * 0.42,
          baseZ - Math.abs(ptr.x) * 0.25
        );
        _targetLookAt.set(
          lookX + ptr.x * 0.28,
          lookY + ptr.y * 0.14,
          lookZ
        );
      } else {
        const idleX = Math.sin(t * 0.22) * 0.12;
        const idleY = Math.cos(t * 0.16) * 0.035;
        _targetCamPos.set(baseX + idleX, baseY + idleY, baseZ);
        _targetLookAt.set(lookX + idleX * 0.18, lookY, lookZ);
      }
    }

    const dampSpeed = 3.0;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCamPos.x, dampSpeed, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCamPos.y, dampSpeed, delta);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCamPos.z, dampSpeed, delta);

    currentLookAt.current.x = THREE.MathUtils.damp(currentLookAt.current.x, _targetLookAt.x, dampSpeed, delta);
    currentLookAt.current.y = THREE.MathUtils.damp(currentLookAt.current.y, _targetLookAt.y, dampSpeed, delta);
    currentLookAt.current.z = THREE.MathUtils.damp(currentLookAt.current.z, _targetLookAt.z, dampSpeed, delta);

    camera.lookAt(currentLookAt.current);
  });

  return null;
}

/**
 * 360° Circular Lighting Truss with Instanced Structural Bracing & 20 Composite Fixtures.
 * Uses warm champagne/tungsten illumination and subtle atmospheric beam shafts.
 */
function CircularLightingTruss({
  intensityRef,
}: {
  intensityRef: React.MutableRefObject<number>;
}) {
  const tiesRef = useRef<THREE.InstancedMesh>(null);
  const strutsRef = useRef<THREE.InstancedMesh>(null);

  const fixtures = useMemo(
    () =>
      computeCircularTrussFixtures({
        trussRadius: TRUSS_RADIUS,
        trussY: TRUSS_Y,
        stageCenterZ: STAGE_CENTER_Z,
        stageFloorY: STAGE_DECK_Y,
        count: 20,
      }),
    []
  );

  // Instanced horizontal tie members (24 outer-to-inner pairs = 48 instances, 1 draw call)
  useEffect(() => {
    const mesh = tiesRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const midR = (TRUSS_RADIUS + TRUSS_INNER_RADIUS) / 2;
    let idx = 0;

    for (let i = 0; i < 24; i++) {
      const angle = (i / 24) * Math.PI * 2;
      const x = Math.cos(angle) * midR;
      const z = Math.sin(angle) * midR;

      dummy.position.set(x, TRUSS_HEIGHT / 2, z);
      dummy.rotation.set(0, -angle, 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx++, dummy.matrix);

      dummy.position.set(x, -TRUSS_HEIGHT / 2, z);
      dummy.rotation.set(0, -angle, 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx++, dummy.matrix);
    }

    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, []);

  // Instanced diagonal lacing struts (36 outer + 36 inner = 72 instances, 1 draw call)
  useEffect(() => {
    const mesh = strutsRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const strutCount = 36;
    let idx = 0;

    for (let i = 0; i < strutCount; i++) {
      const a1 = (i / strutCount) * Math.PI * 2;
      const a2 = ((i + 1) / strutCount) * Math.PI * 2;
      const midA = (a1 + a2) / 2;
      const tilt = i % 2 === 0 ? 0.36 : -0.36;

      dummy.position.set(Math.cos(midA) * TRUSS_RADIUS, 0, Math.sin(midA) * TRUSS_RADIUS);
      dummy.rotation.set(0, -midA, tilt);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx++, dummy.matrix);

      dummy.position.set(
        Math.cos(midA) * TRUSS_INNER_RADIUS,
        0,
        Math.sin(midA) * TRUSS_INNER_RADIUS
      );
      dummy.rotation.set(0, -midA, -tilt);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx++, dummy.matrix);
    }

    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, []);

  // Shared geometries & materials for the 20 composite fixtures
  const shared = useMemo(() => {
    const clampGeom = new THREE.BoxGeometry(0.08, 0.08, 0.09);
    const yokeArmGeom = new THREE.BoxGeometry(0.022, 0.16, 0.028);
    const yokeBaseGeom = new THREE.BoxGeometry(0.24, 0.024, 0.032);
    const housingGeom = new THREE.CylinderGeometry(0.095, 0.135, 0.32, 16);
    const rearCapGeom = new THREE.CylinderGeometry(0.075, 0.095, 0.06, 14);
    const bezelGeom = new THREE.TorusGeometry(0.132, 0.014, 10, 20);
    const lensGeom = new THREE.CircleGeometry(0.118, 18);
    const beamGeom = new THREE.CylinderGeometry(0.11, 1.15, 4.9, 24, 1, true);

    const metalDarkMat = new THREE.MeshStandardMaterial({
      color: '#22262E',
      metalness: 0.78,
      roughness: 0.38,
    });
    const housingMat = new THREE.MeshStandardMaterial({
      color: '#191C22',
      metalness: 0.72,
      roughness: 0.44,
    });
    const brassBezelMat = new THREE.MeshStandardMaterial({
      color: '#B69B78',
      metalness: 0.88,
      roughness: 0.24,
    });
    const lensMat = new THREE.MeshStandardMaterial({
      color: '#FFE6C4',
      emissive: '#F2C98A',
      emissiveIntensity: 0.85,
      roughness: 0.15,
    });

    const beamMat = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color('#F2DEC0') },
        uIntensity: { value: 0.0 },
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vViewDir;

        void main() {
          vUv = uv;
          vNormal = normalize(normalMatrix * normal);
          vec4 worldPos = modelMatrix * vec4(position, 1.0);
          vViewDir = normalize(cameraPosition - worldPos.xyz);
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uIntensity;
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vViewDir;

        void main() {
          float fresnel = pow(abs(dot(vNormal, vViewDir)), 1.75);
          float axialFade = smoothstep(0.0, 0.32, vUv.y) * smoothstep(1.0, 0.56, vUv.y);
          float alpha = uIntensity * fresnel * axialFade;
          gl_FragColor = vec4(uColor, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });

    return {
      clampGeom,
      yokeArmGeom,
      yokeBaseGeom,
      housingGeom,
      rearCapGeom,
      bezelGeom,
      lensGeom,
      beamGeom,
      metalDarkMat,
      housingMat,
      brassBezelMat,
      lensMat,
      beamMat,
    };
  }, []);

  useEffect(() => {
    return () => {
      shared.clampGeom.dispose();
      shared.yokeArmGeom.dispose();
      shared.yokeBaseGeom.dispose();
      shared.housingGeom.dispose();
      shared.rearCapGeom.dispose();
      shared.bezelGeom.dispose();
      shared.lensGeom.dispose();
      shared.beamGeom.dispose();
      shared.metalDarkMat.dispose();
      shared.housingMat.dispose();
      shared.brassBezelMat.dispose();
      shared.lensMat.dispose();
      shared.beamMat.dispose();
    };
  }, [shared]);

  useFrame(() => {
    shared.beamMat.uniforms.uIntensity.value = 0.062 * intensityRef.current;
  });

  return (
    <group position={[0, TRUSS_Y, STAGE_CENTER_Z]}>
      {/* Warm architectural key highlight so metallic truss reads cleanly */}
      <pointLight position={[-1.8, 0.6, 2.8]} color="#F2DEC0" intensity={2.2} distance={9.0} />

      {/* 4 Structural Box-Truss Chords */}
      <mesh position={[0, TRUSS_HEIGHT / 2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[TRUSS_RADIUS, 0.036, 14, 96]} />
        <meshStandardMaterial color="#6D7484" metalness={0.86} roughness={0.24} />
      </mesh>
      <mesh position={[0, -TRUSS_HEIGHT / 2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[TRUSS_RADIUS, 0.036, 14, 96]} />
        <meshStandardMaterial color="#6D7484" metalness={0.86} roughness={0.24} />
      </mesh>
      <mesh position={[0, TRUSS_HEIGHT / 2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[TRUSS_INNER_RADIUS, 0.03, 14, 96]} />
        <meshStandardMaterial color="#5C6372" metalness={0.86} roughness={0.26} />
      </mesh>
      <mesh position={[0, -TRUSS_HEIGHT / 2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[TRUSS_INNER_RADIUS, 0.03, 14, 96]} />
        <meshStandardMaterial color="#5C6372" metalness={0.86} roughness={0.26} />
      </mesh>

      {/* Instanced Horizontal Ties (48 instances -> 1 draw call) */}
      <instancedMesh ref={tiesRef} args={[undefined, undefined, 48]}>
        <boxGeometry args={[TRUSS_RADIUS - TRUSS_INNER_RADIUS, 0.022, 0.022]} />
        <meshStandardMaterial color="#525866" metalness={0.85} roughness={0.28} />
      </instancedMesh>

      {/* Instanced Diagonal Lacing Struts (72 instances -> 1 draw call) */}
      <instancedMesh ref={strutsRef} args={[undefined, undefined, 72]}>
        <cylinderGeometry args={[0.014, 0.014, TRUSS_HEIGHT * 1.24, 8]} />
        <meshStandardMaterial color="#4B515E" metalness={0.85} roughness={0.28} />
      </instancedMesh>

      {/* 4 Suspension Rigging Cables up to Fly Loft */}
      {[0.25, 0.75, 1.25, 1.75].map((factor, idx) => {
        const angle = factor * Math.PI;
        const x = Math.cos(angle) * TRUSS_RADIUS;
        const z = Math.sin(angle) * TRUSS_RADIUS;
        return (
          <mesh key={`cable-${idx}`} position={[x, 2.4, z]}>
            <cylinderGeometry args={[0.009, 0.009, 4.8, 8]} />
            <meshStandardMaterial color="#676D7A" metalness={0.9} roughness={0.22} />
          </mesh>
        );
      })}

      {/* 20 Composite Spotlight Fixtures */}
      {fixtures.map((f) => (
        <group key={`fixture-${f.index}`} position={[f.x, -TRUSS_HEIGHT / 2, f.z]}>
          {/* Truss Clamp */}
          <mesh position={[0, -0.02, 0]} geometry={shared.clampGeom} material={shared.metalDarkMat} />

          {/* Fixture Pivot & Yoke */}
          <group position={[0, -0.08, 0]} quaternion={f.quaternion}>
            {/* Yoke Crossbar & Side Arms */}
            <mesh position={[0, 0.09, 0]} geometry={shared.yokeBaseGeom} material={shared.metalDarkMat} />
            <mesh position={[-0.11, 0.02, 0]} geometry={shared.yokeArmGeom} material={shared.metalDarkMat} />
            <mesh position={[0.11, 0.02, 0]} geometry={shared.yokeArmGeom} material={shared.metalDarkMat} />

            {/* Lamp Housing */}
            <mesh
              position={[0, 0, -0.14]}
              rotation={[Math.PI / 2, 0, 0]}
              geometry={shared.housingGeom}
              material={shared.housingMat}
            />
            {/* Rear Cooling Cap */}
            <mesh
              position={[0, 0, 0.04]}
              rotation={[Math.PI / 2, 0, 0]}
              geometry={shared.rearCapGeom}
              material={shared.metalDarkMat}
            />
            {/* Champagne Gold Lens Bezel */}
            <mesh
              position={[0, 0, -0.305]}
              geometry={shared.bezelGeom}
              material={shared.brassBezelMat}
            />
            {/* Warm Recessed Tungsten Lens */}
            <mesh
              position={[0, 0, -0.302]}
              rotation={[0, Math.PI, 0]}
              geometry={shared.lensGeom}
              material={shared.lensMat}
            />
            {/* Delicate Volumetric Warm Champagne Beam */}
            <mesh
              position={[0, 0, -2.75]}
              rotation={[Math.PI / 2, 0, 0]}
              geometry={shared.beamGeom}
              material={shared.beamMat}
            />
          </group>
        </group>
      ))}
    </group>
  );
}

/**
 * Refined Architectural Circular Stage Floor:
 * - Reduced unnecessary concentric rings (2 purposeful tiers + empty center)
 * - Deep muted burgundy stage deck with controlled satin roughness & procedural micro-grain
 * - Thin, non-neon brushed champagne gold edge bezel & subtle inlay
 * - Grounded on wide dark auditorium floor with soft radial contact shadow
 */
function StageFloor() {
  const floorRoughnessMap = useMemo(() => createStageFloorRoughnessTexture(), []);

  useEffect(() => {
    return () => {
      floorRoughnessMap?.dispose();
    };
  }, [floorRoughnessMap]);

  return (
    <group position={[0, STAGE_DECK_Y, STAGE_CENTER_Z]}>
      {/* Continuous Auditorium Floor Plane blending smoothly into background fog */}
      <mesh receiveShadow position={[0, -0.36, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[24, 64]} />
        <meshStandardMaterial color="#101216" roughness={0.92} metalness={0.04} />
      </mesh>

      {/* Soft Contact Shadow Grounding Halo */}
      <mesh position={[0, -0.352, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.5, 4.75, 64]} />
        <meshBasicMaterial color="#07080A" transparent opacity={0.55} depthWrite={false} />
      </mesh>

      {/* Lower Outer Architectural Apron Step (Radius 3.85) */}
      <mesh receiveShadow position={[0, -0.26, 0]}>
        <cylinderGeometry args={[3.85, 3.96, 0.18, 72]} />
        <meshStandardMaterial color="#151419" roughness={0.72} metalness={0.12} />
      </mesh>

      {/* Subtle Dark Riser Recess Shadow */}
      <mesh position={[0, -0.15, 0]}>
        <cylinderGeometry args={[3.42, 3.42, 0.06, 72]} />
        <meshStandardMaterial color="#0D0C10" roughness={0.85} metalness={0.05} />
      </mesh>

      {/* Main Raised Circular Stage Deck (Radius 3.48, Thick Architectural Slab) */}
      <mesh receiveShadow position={[0, -0.05, 0]}>
        <cylinderGeometry args={[3.48, 3.52, 0.16, 72]} />
        <meshStandardMaterial
          color="#28121B"
          roughness={0.58}
          roughnessMap={floorRoughnessMap}
          bumpMap={floorRoughnessMap}
          bumpScale={0.004}
          metalness={0.12}
        />
      </mesh>

      {/* Thin Brushed Champagne Gold Perimeter Trim (No LED Neon Glow) */}
      <mesh position={[0, 0.032, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[3.47, 0.017, 12, 96]} />
        <meshStandardMaterial color="#B69B78" roughness={0.3} metalness={0.86} />
      </mesh>

      {/* Quiet Hairline Inner Champagne Inlay Ring (Empty Center Stage) */}
      <mesh position={[0, 0.032, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.18, 2.205, 72]} />
        <meshStandardMaterial
          color="#9A805E"
          roughness={0.38}
          metalness={0.78}
          polygonOffset
          polygonOffsetFactor={-1}
          polygonOffsetUnits={-1}
        />
      </mesh>
    </group>
  );
}

/**
 * Restrained Warm Champagne Floor Spotlight Pool:
 * Softly illuminates the empty stage center without neon pink saturation.
 */
function FloorLightPool({
  intensityRef,
}: {
  intensityRef: React.MutableRefObject<number>;
}) {
  const poolRef = useRef<THREE.Mesh>(null);

  const uniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color('#F2DEC0') },
      uOpacity: { value: 0.0 },
    }),
    []
  );

  useFrame(() => {
    if (poolRef.current) {
      const mat = poolRef.current.material as THREE.ShaderMaterial;
      mat.uniforms.uOpacity.value = 0.28 * intensityRef.current;
    }
  });

  return (
    <mesh
      ref={poolRef}
      position={[0, STAGE_DECK_Y + 0.036, STAGE_CENTER_Z]}
      rotation={[-Math.PI / 2, 0, 0]}
    >
      <planeGeometry args={[5.2, 5.2]} />
      <shaderMaterial
        uniforms={uniforms}
        vertexShader={`
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `}
        fragmentShader={`
          uniform vec3 uColor;
          uniform float uOpacity;
          varying vec2 vUv;

          void main() {
            float dist = length(vUv - vec2(0.5));
            float radial = smoothstep(0.5, 0.0, dist);
            float alpha = uOpacity * pow(radial, 2.2);
            gl_FragColor = vec4(uColor, alpha);
          }
        `}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}

/**
 * 240° Contemporary Luxury Event Theatre Architecture & Three-Layered Velvet Drapery:
 * - Curved rear architectural gallery soffits & acoustic wall surround (never blocking front)
 * - Layer 1: Sweeping Main Proscenium Velvet Curtains (no vertical brass poles)
 * - Layer 2: Stepped Side Wings at staggered Z depths (Z = -2.0, -4.0, -6.0)
 * - Layer 3: Curved Rear Cyclorama Velvet Backdrop with soft chiaroscuro folds
 */
function Theatre240Architecture() {
  const velvetTex = useMemo(() => createVelvetMicroTexture(), []);

  const mainLeftGeom = useMemo(
    () =>
      createProsceniumDrapeGeometry({
        width: 4.4,
        height: 13.0,
        pleatCount: 4,
        pleatDepth: 0.25,
        side: 'left',
      }),
    []
  );
  const mainRightGeom = useMemo(
    () =>
      createProsceniumDrapeGeometry({
        width: 4.4,
        height: 13.0,
        pleatCount: 4,
        pleatDepth: 0.25,
        side: 'right',
      }),
    []
  );
  const wingGeom = useMemo(
    () =>
      createWingDrapeGeometry({
        width: 2.6,
        height: 12.6,
        pleatCount: 3,
        pleatDepth: 0.17,
      }),
    []
  );
  const rearBackdropGeom = useMemo(
    () =>
      createCurvedBackdropGeometry({
        radius: 7.4,
        height: 12.8,
        arcAngle: Math.PI * 0.78,
        pleatCount: 7,
        pleatDepth: 0.16,
      }),
    []
  );

  useEffect(() => {
    return () => {
      velvetTex?.dispose();
      mainLeftGeom.dispose();
      mainRightGeom.dispose();
      wingGeom.dispose();
      rearBackdropGeom.dispose();
    };
  }, [velvetTex, mainLeftGeom, mainRightGeom, wingGeom, rearBackdropGeom]);

  return (
    <group position={[0, 0, STAGE_CENTER_Z]}>
      {/* Dedicated Curtain Grazing Lights: Warm Champagne & Soft Amber-Burgundy Wash */}
      <pointLight position={[-4.2, 3.0, 1.0]} color="#F2DEC0" intensity={2.4} distance={9.0} />
      <pointLight position={[4.2, 3.0, 1.0]} color="#F2DEC0" intensity={2.6} distance={9.0} />
      <pointLight position={[0, 2.2, -6.2]} color="#B86B5E" intensity={3.2} distance={10.5} />

      {/* 240° Rear Auditorium Curved Architectural Gallery Wall & Soffits (Strictly Rear -Z) */}
      {/* Note: Cylinder open-ended arc spans behind the stage from -X around -Z to +X */}
      <mesh receiveShadow position={[0, 2.6, -0.4]} rotation={[0, Math.PI * 0.35, 0]}>
        <cylinderGeometry args={[9.4, 9.4, 10.5, 64, 1, true, 0, Math.PI * 1.3]} />
        <meshStandardMaterial
          color="#13151B"
          roughness={0.86}
          metalness={0.05}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Rear Curved Balcony Gallery Ledge (theta 0.08*PI .. 0.92*PI maps to -Z after -PI/2 X-rot) */}
      <mesh receiveShadow position={[0, 0.25, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[6.5, 7.2, 64, 1, Math.PI * 0.08, Math.PI * 0.84]} />
        <meshStandardMaterial color="#171920" roughness={0.76} metalness={0.08} />
      </mesh>
      <mesh position={[0, 0.265, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[6.48, 6.515, 64, 1, Math.PI * 0.08, Math.PI * 0.84]} />
        <meshStandardMaterial color="#9A805E" roughness={0.34} metalness={0.82} />
      </mesh>

      <mesh receiveShadow position={[0, 1.55, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[7.6, 8.3, 64, 1, Math.PI * 0.08, Math.PI * 0.84]} />
        <meshStandardMaterial color="#14161C" roughness={0.8} metalness={0.06} />
      </mesh>
      <mesh position={[0, 1.565, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[7.58, 7.615, 64, 1, Math.PI * 0.08, Math.PI * 0.84]} />
        <meshStandardMaterial color="#8F7656" roughness={0.36} metalness={0.8} />
      </mesh>

      {/* Layer 1: Main Open Proscenium Velvet Curtains (Grounded below floor horizon) */}
      <mesh
        geometry={mainLeftGeom}
        position={[-5.75, 3.2, 0.1]}
        rotation={[0, 0.28, 0]}
        receiveShadow
      >
        <meshPhysicalMaterial
          color="#461626"
          emissive="#18060D"
          emissiveIntensity={0.22}
          roughness={0.88}
          roughnessMap={velvetTex}
          bumpMap={velvetTex}
          bumpScale={0.008}
          metalness={0.02}
          sheen={0.85}
          sheenRoughness={0.68}
          sheenColor="#853549"
          side={THREE.DoubleSide}
        />
      </mesh>

      <mesh
        geometry={mainRightGeom}
        position={[5.35, 3.2, 0.1]}
        rotation={[0, -0.28, 0]}
        receiveShadow
      >
        <meshPhysicalMaterial
          color="#461626"
          emissive="#18060D"
          emissiveIntensity={0.22}
          roughness={0.88}
          roughnessMap={velvetTex}
          bumpMap={velvetTex}
          bumpScale={0.008}
          metalness={0.02}
          sheen={0.85}
          sheenRoughness={0.68}
          sheenColor="#853549"
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Layer 2: Stepped Side Wings (3 Staggered Depth Layers per Side) */}
      {[
        { x: 4.55, z: -2.0, rot: 0.30, color: '#3B1220', sheen: '#742B3E' },
        { x: 5.30, z: -4.0, rot: 0.40, color: '#300E1A', sheen: '#632234' },
        { x: 6.05, z: -6.0, rot: 0.48, color: '#260B14', sheen: '#521A2A' },
      ].map((w, idx) => (
        <React.Fragment key={`wings-${idx}`}>
          <mesh
            geometry={wingGeom}
            position={[-w.x, 3.1, w.z]}
            rotation={[0, w.rot, 0]}
            receiveShadow
          >
            <meshPhysicalMaterial
              color={w.color}
              emissive="#14050B"
              emissiveIntensity={0.18}
              roughness={0.9}
              roughnessMap={velvetTex}
              metalness={0.02}
              sheen={0.78}
              sheenRoughness={0.72}
              sheenColor={w.sheen}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh
            geometry={wingGeom}
            position={[w.x, 3.1, w.z]}
            rotation={[0, -w.rot, 0]}
            receiveShadow
          >
            <meshPhysicalMaterial
              color={w.color}
              emissive="#14050B"
              emissiveIntensity={0.18}
              roughness={0.9}
              roughnessMap={velvetTex}
              metalness={0.02}
              sheen={0.78}
              sheenRoughness={0.72}
              sheenColor={w.sheen}
              side={THREE.DoubleSide}
            />
          </mesh>
        </React.Fragment>
      ))}

      {/* Layer 3: Curved Rear Cyclorama Velvet Backdrop */}
      <mesh geometry={rearBackdropGeom} position={[0, 3.2, -1.5]} receiveShadow>
        <meshPhysicalMaterial
          color="#3E1322"
          emissive="#1C0710"
          emissiveIntensity={0.28}
          roughness={0.9}
          roughnessMap={velvetTex}
          bumpMap={velvetTex}
          bumpScale={0.008}
          metalness={0.02}
          sheen={0.84}
          sheenRoughness={0.68}
          sheenColor="#7A2D42"
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

/**
 * Balanced Warm Champagne & Cool Charcoal Stage Lighting Rig
 * - 1 Shadow-casting Key SpotLight (warm champagne #F5E2C4)
 * - Soft secondary tungsten fill spotlights
 * - Subtle rear architectural rim light
 * - Smooth 2s warm-up fade on mount
 */
function StageLighting({
  masterIntensityRef,
}: {
  masterIntensityRef: React.MutableRefObject<number>;
}) {
  const keySpot = useRef<THREE.SpotLight>(null);
  const fillSpotL = useRef<THREE.SpotLight>(null);
  const rimLight = useRef<THREE.DirectionalLight>(null);
  const targetRef = useRef<THREE.Object3D>(null);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    if (masterIntensityRef.current < 1.0) {
      masterIntensityRef.current = THREE.MathUtils.damp(
        masterIntensityRef.current,
        1.0,
        2.4,
        dt
      );
      if (1.0 - masterIntensityRef.current < 0.003) {
        masterIntensityRef.current = 1.0;
      }
    }

    const f = masterIntensityRef.current;
    if (keySpot.current) keySpot.current.intensity = 6.8 * f;
    if (fillSpotL.current) fillSpotL.current.intensity = 3.2 * f;
    if (rimLight.current) rimLight.current.intensity = 1.6 * f;
  });

  return (
    <group>
      <object3D ref={targetRef} position={[0, STAGE_DECK_Y, STAGE_CENTER_Z]} />

      {targetRef.current && (
        <>
          {/* Primary Warm Champagne Key SpotLight (Casts Soft Shadow) */}
          <spotLight
            ref={keySpot}
            position={[2.4, 4.2, 0.8]}
            target={targetRef.current}
            color="#F5E2C4"
            intensity={0}
            angle={Math.PI / 4.8}
            penumbra={0.85}
            decay={1.4}
            distance={16}
            castShadow
            shadow-mapSize-width={1024}
            shadow-mapSize-height={1024}
            shadow-bias={-0.0003}
            shadow-camera-near={1}
            shadow-camera-far={16}
          />

          {/* Soft Front-Left Tungsten Fill Spot */}
          <spotLight
            ref={fillSpotL}
            position={[-2.6, 3.8, 0.5]}
            target={targetRef.current}
            color="#EBD3B0"
            intensity={0}
            angle={Math.PI / 4.4}
            penumbra={0.92}
            decay={1.4}
            distance={15}
          />
        </>
      )}

      {/* Subtle Burgundy-Amber Architectural Rim Light */}
      <directionalLight
        ref={rimLight}
        position={[-2.5, 4.5, -8.5]}
        color="#84384B"
        intensity={0}
      />

      {/* Cool-Slate / Warm-Umber Hemisphere Fill */}
      <hemisphereLight args={['#2E3342', '#121015', 0.78]} />
    </group>
  );
}

/**
 * Root 3D Scene Assembly for Phase 2B.7 (Contemporary Luxury Event Theatre)
 */
export const StageScene: React.FC<StageSceneProps> = ({
  pointerStateRef,
  reducedMotion = false,
  isSoftwareGl = false,
}) => {
  const masterIntensity = useRef<number>(0.65);

  return (
    <>
      <color attach="background" args={['#111317']} />
      <fog attach="fog" args={['#111317', 13, 30]} />

      <SoftwareGlPacer enabled={isSoftwareGl} />
      <StudioEnvironment />
      <CameraController pointerStateRef={pointerStateRef} reducedMotion={reducedMotion} />
      <StageLighting masterIntensityRef={masterIntensity} />

      <CircularLightingTruss intensityRef={masterIntensity} />
      <StageFloor />
      <FloorLightPool intensityRef={masterIntensity} />
      <Theatre240Architecture />
    </>
  );
};
