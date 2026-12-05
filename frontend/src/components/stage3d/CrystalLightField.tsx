import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { createCrystalLightGeometry } from './crystalMotion.ts';
import { computeCrystalStrands } from './stageGeometry.ts';
import {living} from './livingStage.ts';

/** One bounded point batch: facet glints, descending light, sparse suspended dust. */
export function CrystalLightField({ strands, compact, lowPower }: {
  strands: ReturnType<typeof computeCrystalStrands>; compact: boolean; lowPower: boolean;
}) {
  const { gl, size, invalidate } = useThree();
  const dpr = useThree(state => state.viewport.dpr);
  const elapsed = useRef(0);
  const pointerTarget = useMemo(() => new THREE.Vector2(), []);
  const [running, setRunning] = useState(false);
  const geometry = useMemo(() => createCrystalLightGeometry(strands, compact), [strands, compact]);
  const layer = useMemo(() => { const value = new THREE.Layers(); value.set(1); return value; }, []);
  const material = useMemo(() => new THREE.ShaderMaterial({
    uniforms: {
      introAge: {value: 10}, cascadeDuration: {value: compact ? 2.8 : 4.2}, burstAge: {value: 10}, lightTime: { value: 0 }, motion: { value: 0 }, animate: { value: 0 }, pixelRatio: { value: 1 },
      quietRect: { value: new THREE.Vector4(0, 0, 0, 0) },
      openingLight:{value:1},ringResponse:{value:0},interactionPoint:{value:new THREE.Vector2(2,2)},
      quietRects: { value: Array.from({length:4},()=>new THREE.Vector4(0,0,0,0)) },
    },
    vertexShader: `
      attribute vec4 lightPath;
      attribute vec3 lightStyle;
      attribute float travelWindow;
      uniform float lightTime, motion, animate, pixelRatio, burstAge, introAge, cascadeDuration;
      uniform float openingLight,ringResponse;uniform vec2 interactionPoint;
      varying float opacity, facet, rank;
      varying vec2 screenPoint;
      void main() {
        float seed = lightPath.z;
        float phase = lightTime * lightPath.w + seed;
        float progress = clamp(fract(phase) / travelWindow, 0., 1.);
        vec3 p = position;
        float brightness;
        facet = lightPath.y < .5 ? 1. : 0.;
        rank = lightStyle.z;
        if (facet > .5) {
          float wave = .5 + .5 * sin(lightTime * (.55 + seed * 1.1) + seed * 67.);
          float modulation = .5 + .5 * sin(lightTime * .37 + seed * 123.);
          float pulse = pow(wave, 5.) * (.45 + .55 * modulation);
          float bed = rank > .91 ? .45 : rank > .68 ? .16 : .045;
          brightness = bed + pulse * (rank > .91 ? 1.5 : rank > .68 ? 1.1 : .45);
          brightness = mix(bed + .45 * pulse, brightness, animate);
        } else {
          p.y -= progress * lightPath.x;
          float drift = lightPath.y > 1.5 ? .11 : .012;
          p.x += sin(progress * 5. + seed * 39.) * drift;
          p.z += sin(progress * 3.7 + seed * 17.) * drift;
          brightness = smoothstep(0., .07, progress) * (1. - smoothstep(.80, 1., progress));
          brightness *= .8 + .2 * sin(lightTime * 1.2 + seed * 81.);
          brightness *= motion;
        }
        // Put the glint on the camera-facing crystal surface, not inside its
        // cached opaque depth. Large architectural occluders still hide it.
        p.z += mix(.015, .045, facet);
        vec4 view = modelViewMatrix * vec4(p, 1.);
        vec4 screen=projectionMatrix*view;vec2 uv=screen.xy/screen.w*.5+.5;
        float nearPointer=exp(-dot(uv-interactionPoint,uv-interactionPoint)*110.);
        view.x+=sin(seed*37.+lightTime)*nearPointer*.08*motion;
        brightness+=nearPointer*1.1*animate;
        brightness+=facet*ringResponse*(.65+nearPointer*1.2);
        brightness+=ringResponse*pow(max(0.,cos(atan(p.z,p.x)-lightTime*2.1)),32.)*1.5;
        if(lightPath.y > 2.5) {
          float intensity=max(ringResponse,1.-smoothstep(.7,cascadeDuration,burstAge));
          float fall=fract(lightTime*(.18+seed*.08)+seed);
          p=position;
          p.x+=sin(seed*52.+fall*3.8)*(.06+fall*.28);
          p.y-=lightPath.x*fall+.28*fall*fall;
          p.z+=sin(seed*39.+fall*2.)*.13;
          view=modelViewMatrix*vec4(p,1.);
          brightness=smoothstep(0.,.06,fall)*(1.-smoothstep(.72,1.,fall));
          brightness*=intensity*motion*(1.2+pow(.5+.5*sin(lightTime*5.+seed*80.),7.)*1.7);
        }
        float angle=mod(atan(position.z,position.x)+6.283185,6.283185);
        float sweepAngle=clamp(introAge/2.6,0.,1.)*6.283185;
        float angularDistance=abs(mod(angle-sweepAngle+3.141593,6.283185)-3.141593);
        float sweep=exp(-angularDistance*angularDistance*9.)*step(0.,introAge)*(1.-step(2.6,introAge))*animate;
        brightness+=facet*sweep*3.4;
        brightness*=smoothstep(.15,.85,openingLight);
        // A different grazing response per crystal, without moving the camera.
        float grazing = .55 + .45 * abs(sin(seed * 35. + normalize(-view.xyz).x * 2.));
        opacity = min(1., brightness * lightStyle.y * grazing * 1.8);
        vec4 clip = projectionMatrix * view;
        screenPoint = clip.xy / clip.w * .5 + .5;
        gl_Position = clip;
        gl_PointSize = clamp((1.+facet*(ringResponse*.32+sweep*.45))*lightStyle.x * (27. / -view.z) * pixelRatio, 3. * pixelRatio, 14. * pixelRatio);
      }
    `,
    fragmentShader: `
      uniform vec4 quietRects[4];
      varying float opacity, facet, rank;
      varying vec2 screenPoint;
      void main() {
        vec2 q = gl_PointCoord - .5;
        float r = length(q) * 2.;
        if (r > 1.) discard;
        float halo = exp(-r * r * 5.) * .17;
        float core = exp(-r * r * 30.);
        float shoulder = exp(-r * r * 12.) * .45;
        float ray = exp(-abs(q.x) * 50.) * exp(-abs(q.y) * 7.);
        ray += exp(-abs(q.y) * 50.) * exp(-abs(q.x) * 7.);
        float quiet = 1.;
        for(int i=0;i<4;i++) {
          vec4 box = quietRects[i];
          float edge = max(max(box.x - screenPoint.x, screenPoint.x - box.z), max(box.y - screenPoint.y, screenPoint.y - box.w));
          quiet *= smoothstep(0., .012, edge);
        }
        float star = ray * max(facet,step(.90,rank)*.45) * mix(.08, 1., smoothstep(.68, .98, rank));
        float a = min(1., core + shoulder + halo + star) * opacity * quiet;
        if (a < .008) discard;
        // HDR champagne: a warm-white core and a restrained local halo.
        gl_FragColor = vec4(mix(vec3(1.1,.61,.20), vec3(2.4,1.95,1.2), core), a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
    transparent: true, depthTest: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }), [compact]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => material.dispose(), [material]);
  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      const active = !reduced.matches && !document.hidden && !lowPower;
      setRunning(active);
      material.uniforms.motion.value = active ? 1 : 0;
      material.uniforms.animate.value = active ? 1 : 0;
      invalidate();
    };
    reduced.addEventListener('change', update);
    document.addEventListener('visibilitychange', update);
    update();
    return () => { reduced.removeEventListener('change', update); document.removeEventListener('visibilitychange', update); };
  }, [lowPower, material, invalidate]);
  useEffect(() => {
    const content = document.querySelector('.home-theatre__content');
    const update = () => {
      const text = document.querySelector('.home-theatre__content')?.getBoundingClientRect();
      const canvas = gl.domElement.getBoundingClientRect();
      if (text?.width && canvas.width && canvas.height) {
        const pad = 16;
        material.uniforms.quietRect.value.set((text.left - canvas.left - pad) / canvas.width, 1 - (text.bottom - canvas.top + pad) / canvas.height, (text.right - canvas.left + pad) / canvas.width, 1 - (text.top - canvas.top - pad) / canvas.height);
        const bounds = (nodes: Element[], glyphs = false) => {
          const rects = nodes.map(node => {
            if (!glyphs) return node.getBoundingClientRect();
            const range = document.createRange();range.selectNodeContents(node);
            return range.getBoundingClientRect();
          });
          return {left:Math.min(...rects.map(r=>r.left)),right:Math.max(...rects.map(r=>r.right)),top:Math.min(...rects.map(r=>r.top)),bottom:Math.max(...rects.map(r=>r.bottom))};
        };
        // Mask real text/controls, leaving safe lateral air for descending light.
        // A single full-width content box used to hide every falling side light.
        const name = [...document.querySelectorAll('.home-theatre__name > *')];
        const role = [...document.querySelectorAll('.home-theatre__role > span:nth-child(2)')];
        const intro = [...document.querySelectorAll('.home-theatre__intro')];
        const buttons = [...document.querySelectorAll('.home-theatre__actions button')];
        [bounds(name,true),bounds(role,true),bounds(intro),bounds(buttons)].forEach((rect,i)=>{
          material.uniforms.quietRects.value[i].set((rect.left-canvas.left-pad)/canvas.width,1-(rect.bottom-canvas.top+pad)/canvas.height,(rect.right-canvas.left+pad)/canvas.width,1-(rect.top-canvas.top-pad)/canvas.height);
        });
      }
      material.uniforms.pixelRatio.value = gl.getPixelRatio();
      invalidate();
    };
    const observer = new ResizeObserver(update);
    if (content) observer.observe(content);
    window.addEventListener('stage-content-change', update);
    document.fonts.ready.then(update);
    update();
    return () => { observer.disconnect(); window.removeEventListener('stage-content-change', update); };
  }, [gl, size, dpr, material, invalidate]);
  useFrame((_, delta) => {
    material.uniforms.introAge.value=living.revealAt<0?10:(performance.now()-living.revealAt)/1000;
    material.uniforms.burstAge.value=living.reduced?10:(performance.now()-living.burstAt)/1000;
    material.uniforms.openingLight.value=living.open;
    material.uniforms.ringResponse.value=living.ring;
    material.uniforms.interactionPoint.value.lerp(pointerTarget.set(living.pointer.x,living.pointer.y),1-Math.exp(-8*Math.min(delta,.05)));
    if (!running) return;
    elapsed.current += Math.min(delta, .05);
    material.uniforms.lightTime.value = elapsed.current;
    invalidate();
  });
  return <points name="living-crystal-light-field" layers={layer} geometry={geometry} material={material} frustumCulled={false} renderOrder={3} userData={{ compact, shaderAnimated: true }} />;
}
