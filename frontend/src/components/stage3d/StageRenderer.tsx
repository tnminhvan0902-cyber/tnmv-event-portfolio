import {readiness} from './readiness.ts';
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { stageCacheSignature } from './stageCacheSignature.ts';
import {readNavigationCue} from './navigationTransition.ts';
import {tickOpening,living,openingCue} from './livingStage.ts';

/** Cache this static, real 3D stage on the GPU. Copy color AND depth before
 * drawing the living crystal layer, so glints still occlude behind the rings.
 * Lighting/camera/resize/context changes rebuild the cache from scene geometry. */
export function StageRenderer({ animateAtmosphere = true }: { animateAtmosphere?: boolean }) {
  const { gl, scene, camera, size,invalidate } = useThree();
  const cache = useMemo(() => {
    const target = new THREE.WebGLRenderTarget(1, 1, {
      type: THREE.HalfFloatType,
      depthTexture: new THREE.DepthTexture(1, 1),
      // Antialias the static geometry once, rather than on every living frame.
      samples: 2,
    });
    const material = new THREE.ShaderMaterial({
      uniforms: { stageColor: { value: target.texture }, stageDepth: { value: target.depthTexture },cueSweep:{value:0},cueFocus:{value:0},openingLight:{value:1}, theatreTime:{value:0}, chapterLight:{value:0}, openingBeam:{value:0}, openingFocus:{value:0}, openingSpot:{value:new THREE.Vector2(.5,.5)}, openingTarget:{value:new THREE.Vector2(.5,.5)}, screenAspect:{value:1} },
      vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
      fragmentShader: `
        uniform sampler2D stageColor, stageDepth;
        uniform float cueSweep;
        uniform float cueFocus,openingLight;
        uniform float theatreTime,chapterLight;
        uniform float openingBeam,openingFocus,screenAspect;
        uniform vec2 openingSpot,openingTarget;
        varying vec2 vUv;
        void main(){
          gl_FragColor=texture2D(stageColor,vUv);
          float beamWidth=mix(0.30,0.08,smoothstep(0.08,0.76,vUv.y));
          float focus=exp(-pow((vUv.x-(0.5+cueFocus*cueSweep*(1.0-vUv.y)))/mix(0.48,beamWidth,cueSweep),2.0));
          float upper=smoothstep(0.54,0.86,vUv.y);
          gl_FragColor.rgb*=mix(1.0,0.58+focus*0.65+upper*0.13,cueSweep);
          gl_FragColor.rgb+=vec3(0.045,0.025,0.009)*focus*(1.0-upper)*cueSweep;
          // Two soft follow spots occupy the side air beneath the chandelier.
          // This presentation pass leaves the cached geometry and shadow maps stable.
          float fall=max(0.,.77-vUv.y);
          float sway=sin(theatreTime*.23)*.035*fall;
          float width=.008+fall*.095;
          float leftBeam=exp(-pow((vUv.x-(.34-fall*.10+sway))/width,2.));
          float rightBeam=exp(-pow((vUv.x-(.66+fall*.10+sway))/width,2.));
          float cone=smoothstep(.08,.23,vUv.y)*(1.-smoothstep(.72,.79,vUv.y));
          float quiet=smoothstep(.08,.25,abs(vUv.x-.5));
          float breath=.88+.12*sin(theatreTime*.55);
          vec3 warmth=mix(vec3(.11,.055,.017),vec3(.085,.065,.036),clamp(chapterLight,0.,1.));
          warmth=mix(warmth,vec3(.13,.063,.019),max(0.,chapterLight-1.));
          gl_FragColor.rgb+=warmth*(leftBeam+rightBeam)*cone*quiet*breath;
          gl_FragColor.rgb*=mix(.001,1.,openingLight);
          // A pair of follow spots search the dark stage, then meet at the HTML name.
          vec2 target=mix(openingSpot,openingTarget,openingFocus);
          vec2 second=mix(vec2(1.-openingSpot.x,.88-openingSpot.y),openingTarget,openingFocus);
          float travel=clamp((.88-vUv.y)/max(.18,.88-target.y),0.,1.5);
          float travel2=clamp((.88-vUv.y)/max(.18,.88-second.y),0.,1.5);
          float searchWidth=.003+travel*.037;
          float coneA=exp(-pow((vUv.x-mix(.26,target.x,travel))/searchWidth,2.));
          float coneB=exp(-pow((vUv.x-mix(.74,second.x,travel2))/(.003+travel2*.037),2.));
          float beamFade=smoothstep(.12,.26,vUv.y)*(1.-smoothstep(.80,.91,vUv.y));
          vec2 distance=(vUv-target)*vec2(screenAspect,1.);
          float pool=exp(-dot(distance,distance)*58.);
          gl_FragColor.rgb+=vec3(.22,.16,.08)*((coneA+coneB*.8)*beamFade*.65+pool*.6)*openingBeam;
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
    const chapter = () => {
      const title=document.querySelector('.home-story-intro h1')?.getBoundingClientRect();
      const viewport=gl.domElement.getBoundingClientRect();
      if(title && viewport.width && viewport.height) cache.material.uniforms.openingTarget.value.set((title.left+title.width/2-viewport.left)/viewport.width,1-(title.top+title.height/2-viewport.top)/viewport.height);
      invalidate();
    };
    window.addEventListener('portfolio-hero-chapter', chapter);
    window.addEventListener('stage-opening-start', chapter);
    window.addEventListener('stage-opening-end', chapter);
    const lost = () => {
      cache.signature = '';
      // Clear registrations while old native handles are already invalid.
      cache.target.dispose(); cache.geometry.dispose(); cache.material.dispose();
    };
    const restored = () => { cache.signature = ''; };
    gl.domElement.addEventListener('webglcontextlost', lost);
    gl.domElement.addEventListener('webglcontextrestored', restored);
    return () => {
      window.removeEventListener('portfolio-hero-chapter', chapter);
      window.removeEventListener('stage-opening-start', chapter);
      window.removeEventListener('stage-opening-end', chapter);
      gl.domElement.removeEventListener('webglcontextlost', lost);
      gl.domElement.removeEventListener('webglcontextrestored', restored);
      cache.target.dispose(); cache.geometry.dispose(); cache.material.dispose();
    };
  }, [gl, cache, invalidate]);
  // Advance the opening before the curtain material reads its pose at priority 0.
  useFrame(() => { if (living.pending) tickOpening(); }, -1);
  useFrame((_, delta) => {
    if (gl.getContext().isContextLost()) return;
    const ratio = gl.getPixelRatio();
    const width = Math.round(size.width * ratio), height = Math.round(size.height * ratio);
    const signature = stageCacheSignature(scene,camera,width,height,gl.shadowMap.enabled,gl.toneMappingExposure);
    const cue=readNavigationCue();
    const opening=openingCue(living.opening);
    cache.material.uniforms.openingLight.value=living.light;
    cache.material.uniforms.openingBeam.value=living.pending?opening.beam:0;
    cache.material.uniforms.openingFocus.value=opening.focus;
    cache.material.uniforms.openingSpot.value.set(opening.spotX,opening.spotY);
    cache.material.uniforms.screenAspect.value=size.width/Math.max(1,size.height);
    if(living.home&&!living.reduced){
      cache.material.uniforms.chapterLight.value=animateAtmosphere?THREE.MathUtils.damp(cache.material.uniforms.chapterLight.value,living.chapter,4,Math.min(delta,.05)):living.chapter;
      if(animateAtmosphere){
        cache.material.uniforms.theatreTime.value+=Math.min(delta,.05);
        invalidate();
      }
    }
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
