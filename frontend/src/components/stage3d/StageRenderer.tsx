import {readiness} from './readiness.ts';
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { stageCacheSignature } from './stageCacheSignature.ts';
import {readNavigationCue} from './navigationTransition.ts';
import {tickOpening,living} from './livingStage.ts';

/** Cache this static, real 3D stage on the GPU. Copy color AND depth before
 * drawing the living crystal layer, so glints still occlude behind the rings.
 * Lighting/camera/resize/context changes rebuild the cache from scene geometry. */
export function StageRenderer() {
  const { gl, scene, camera, size,invalidate } = useThree();
  const cache = useMemo(() => {
    const target = new THREE.WebGLRenderTarget(1, 1, {
      type: THREE.HalfFloatType,
      depthTexture: new THREE.DepthTexture(1, 1),
      // Antialias the static geometry once, rather than on every living frame.
      samples: 2,
    });
    const material = new THREE.ShaderMaterial({
      uniforms: { stageColor: { value: target.texture }, stageDepth: { value: target.depthTexture },cueSweep:{value:0},cueFocus:{value:0},openingLight:{value:1} },
      vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
      fragmentShader: `
        uniform sampler2D stageColor, stageDepth;
        uniform float cueSweep;
        uniform float cueFocus,openingLight;
        varying vec2 vUv;
        void main(){
          gl_FragColor=texture2D(stageColor,vUv);
          float beamWidth=mix(0.30,0.08,smoothstep(0.08,0.76,vUv.y));
          float focus=exp(-pow((vUv.x-(0.5+cueFocus*cueSweep*(1.0-vUv.y)))/mix(0.48,beamWidth,cueSweep),2.0));
          float upper=smoothstep(0.54,0.86,vUv.y);
          gl_FragColor.rgb*=mix(1.0,0.58+focus*0.65+upper*0.13,cueSweep);
          gl_FragColor.rgb+=vec3(0.045,0.025,0.009)*focus*(1.0-upper)*cueSweep;
          gl_FragColor.rgb*=mix(.055,1.,openingLight);
          gl_FragDepth=texture2D(stageDepth,vUv).r;
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
      depthTest: true, depthWrite: true, depthFunc: THREE.AlwaysDepth,
    });
    // Oversized single triangle, no seam along a fullscreen quad diagonal.
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute([0,0,2,0,0,2],2));
    const presentation = new THREE.Scene();
    presentation.add(new THREE.Mesh(geometry, material));
    return { target, material, geometry, presentation, camera: new THREE.Camera(), signature: '', builds: 0 };
  }, []);
  useEffect(() => {
    const lost = () => {
      cache.signature = '';
      // Clear registrations while old native handles are already invalid.
      cache.target.dispose(); cache.geometry.dispose(); cache.material.dispose();
    };
    const restored = () => { cache.signature = ''; };
    gl.domElement.addEventListener('webglcontextlost', lost);
    gl.domElement.addEventListener('webglcontextrestored', restored);
    return () => {
      gl.domElement.removeEventListener('webglcontextlost', lost);
      gl.domElement.removeEventListener('webglcontextrestored', restored);
      cache.target.dispose(); cache.geometry.dispose(); cache.material.dispose();
    };
  }, [gl, cache]);
  useFrame(() => {
    if (gl.getContext().isContextLost()) return;
    const ratio = gl.getPixelRatio();
    const width = Math.round(size.width * ratio), height = Math.round(size.height * ratio);
    const signature = stageCacheSignature(scene,camera,width,height,gl.shadowMap.enabled,gl.toneMappingExposure);
    const cue=readNavigationCue();
    cache.material.uniforms.openingLight.value=tickOpening();
    cache.material.uniforms.cueFocus.value=scene.userData.routeCue==='about'?-.28:scene.userData.routeCue==='contact'?.02:.24;
    const eased=cue.progress*cue.progress*(3-2*cue.progress);
    cache.material.uniforms.cueSweep.value=cue.active?(cue.direction===1?eased:1-eased):0;
    if(cue.active||living.pending)invalidate();
    const layers = camera.layers.mask;
    const background = scene.background;
    const autoClear = gl.autoClear;
    if (signature !== cache.signature) {
      gl.shadowMap.needsUpdate = true;
      cache.target.setSize(width, height);
      gl.setRenderTarget(cache.target);
      gl.autoClear = true;
      camera.layers.set(0);
      gl.render(scene, camera);
      cache.signature = signature;
      cache.builds++;
    }
    gl.setRenderTarget(null);
    gl.autoClear = false;
    gl.clear();
    gl.render(cache.presentation, cache.camera);
    camera.layers.set(2);
    scene.background=null;
    gl.render(scene,camera);
    camera.layers.set(1);
    scene.background = null;
    gl.render(scene, camera);
    scene.background = background;
    camera.layers.mask = layers;
    gl.autoClear = autoClear;
    if(cache.builds>0 && readiness.read().reached.includes('environment')) readiness.mark('frame');
    scene.userData.stageCache = { builds: cache.builds, width, height, colorAndDepth: true,transition:cue.active };
  }, 1);
  return null;
}
