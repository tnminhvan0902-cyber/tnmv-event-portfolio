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
  const fewerParticles = compact || lowPower;
  const geometry = useMemo(() => createCrystalLightGeometry(strands, fewerParticles), [strands, fewerParticles]);
  const layer = useMemo(() => { const value = new THREE.Layers(); value.set(1); return value; }, []);
  const material = useMemo(() => new THREE.ShaderMaterial({
    uniforms: {
      introAge: {value: 10}, cascadeDuration: {value: compact || lowPower ? 4.6 : 6.2}, burstAge: {value: 10}, lightTime: { value: 0 }, motion: { value: 0 }, animate: { value: 0 }, pixelRatio: { value: 1 },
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
      varying float opacity, facet, rank, cascade;
      varying vec2 screenPoint;
      void main() {
        float seed = lightPath.z;
        float phase = lightTime * lightPath.w + seed;
        float progress = clamp(fract(phase) / travelWindow, 0., 1.);
        vec3 p = position;
        float brightness;
        facet = lightPath.y < .5 ? 1. : 0.;
        cascade = step(2.5, lightPath.y);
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
        if(cascade > .5) {
          float intensity=max(ringResponse,1.-smoothstep(1.6,cascadeDuration,burstAge));
          float fall=fract(max(0.,burstAge)*(.36+seed*.22)+seed*.38);
          p=position;
          p.x+=sin(seed*52.+fall*3.8)*(.06+fall*.43);
          p.y-=lightPath.x*(.38*fall+.62*fall*fall);
          p.z+=sin(seed*39.+fall*2.)*.13;
          view=modelViewMatrix*vec4(p,1.);
          brightness=smoothstep(0.,.055,fall)*(1.-smoothstep(.79,1.,fall));
          brightness*=intensity*motion*(1.45+pow(.5+.5*sin(lightTime*6.+seed*80.),7.)*2.1);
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
        gl_PointSize = clamp((1.+facet*(ringResponse*.32+sweep*.45)+cascade*.62)*lightStyle.x * (27. / -view.z) * pixelRatio, 3. * pixelRatio, 14. * pixelRatio);
      }
    `,
    fragmentShader: `
      uniform vec4 quietRects[4];
      varying float opacity, facet, rank, cascade;
      varying vec2 screenPoint;
      void main() {
        if (opacity < .008) discard;
        vec2 q = gl_PointCoord - .5;
        q.y -= cascade*.11;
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
        float trail = cascade * exp(-abs(q.x)*31.) * smoothstep(-.49,-.05,q.y) * (1.-smoothstep(-.1,.01,q.y));
        float a = min(1., core + shoulder + halo + star + trail*.85) * opacity * quiet;
        if (a < .008) discard;
        // HDR champagne: a warm-white core and a restrained local halo.
        gl_FragColor = vec4(mix(vec3(1.1,.61,.20), vec3(2.4,1.95,1.2), core), a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
    transparent: true, depthTest: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }), [compact, lowPower]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => material.dispose(), [material]);
  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      const active = !reduced.matches && !document.hidden && !lowPower;
      setRunning(active);
      material.uniforms.animate.value = active ? 1 : 0;
      invalidate();
    };
    reduced.addEventListener('change', update);
    document.addEventListener('visibilitychange', update);
    update();
    return () => { reduced.removeEventListener('change', update); document.removeEventListener('visibilitychange', update); };
  }, [lowPower, material, invalidate]);
  useEffect(() => {
    const update = () => {
      const canvas = gl.domElement.getBoundingClientRect();
      if (!canvas.width || !canvas.height) return;
      const panel = document.querySelector('.home-story-panel:not([aria-hidden="true"])');
      const selectors = panel
        ? ['h1,h2', '.home-eyebrow', '.home-intro-line,.home-skill-list,.home-album-copy', '.home-intro-actions']
        : ['.home-theatre__name', '.home-theatre__role', '.home-theatre__intro', '.home-theatre__actions'];
      selectors.forEach((selector, index) => {
        const element = (panel ?? document).querySelector(selector);
        const box = material.uniforms.quietRects.value[index];
        if (!element) { box.set(-2, -2, -1, -1); return; }
        const rect = element.getBoundingClientRect();
        const pad = 12;
        box.set((rect.left - canvas.left - pad) / canvas.width,
          1 - (rect.bottom - canvas.top + pad) / canvas.height,
          (rect.right - canvas.left + pad) / canvas.width,
          1 - (rect.top - canvas.top - pad) / canvas.height);
      });
      material.uniforms.pixelRatio.value = gl.getPixelRatio();
      invalidate();
    };
    const observer = new ResizeObserver(update);
    const content = document.getElementById('hero-3d-stage');
    if (content) observer.observe(content);
    window.addEventListener('stage-content-change', update);
    document.fonts.ready.then(update);
    update();
    return () => { observer.disconnect(); window.removeEventListener('stage-content-change', update); };
  }, [gl, size, dpr, material, invalidate]);
  useFrame((_, delta) => {
    material.uniforms.introAge.value=living.revealAt<0?10:(performance.now()-living.revealAt)/1000;
    const burstAge = (performance.now() - living.burstAt) / 1000;
    const canMove = living.home && !living.reduced && !document.hidden;
    // Software rendering only animates for a bounded interaction, not at idle.
    const moving = canMove && (running || burstAge < material.uniforms.cascadeDuration.value);
    material.uniforms.burstAge.value = canMove ? burstAge : 10;
    material.uniforms.motion.value = moving ? 1 : 0;
    material.uniforms.openingLight.value=living.light;
    material.uniforms.ringResponse.value=living.ring;
    material.uniforms.interactionPoint.value.lerp(pointerTarget.set(living.pointer.x,living.pointer.y),1-Math.exp(-8*Math.min(delta,.05)));
    if (!moving) return;
    elapsed.current += Math.min(delta, .05);
    material.uniforms.lightTime.value = elapsed.current;
    invalidate();
  });
  return <points name="living-crystal-light-field" layers={layer} geometry={geometry} material={material} frustumCulled={false} renderOrder={3} userData={{ compact, shaderAnimated: true }} />;
}
