import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';

export interface BeamSpec {
  position: [number, number, number];
  target: [number, number, number];
  angle: number;
  color: string;
}

/** Static single-scattering approximation. Integrates a soft density field along
 * the view ray inside the real spotlight cone. No textures, sprites or animation. */
function LightVolume({ light, compact, strength }: { light: BeamSpec; compact: boolean; strength: number }) {
  const volume = useMemo(() => {
    const origin = new THREE.Vector3(...light.position);
    const target = new THREE.Vector3(...light.target);
    const direction = target.clone().sub(origin).normalize();
    const length = origin.distanceTo(target);
    const radius = Math.tan(light.angle) * length * 0.85;
    const geometry = new THREE.CylinderGeometry(0.035, radius, length, 32, 1, true);
    geometry.translate(0, -length / 2, 0);
    const quaternion = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), direction);
    const material = new THREE.ShaderMaterial({
      uniforms: {
        lightOrigin: { value: origin }, lightDirection: { value: direction },
        lightLength: { value: length }, lightRadius: { value: radius },
        lightColor: { value: new THREE.Color(light.color) }, strength: { value: strength },
      },
      vertexShader: `
        varying vec3 worldPoint;
        void main() {
          worldPoint = (modelMatrix * vec4(position, 1.)).xyz;
          gl_Position = projectionMatrix * viewMatrix * vec4(worldPoint, 1.);
        }
      `,
      fragmentShader: `
        uniform vec3 lightOrigin, lightDirection, lightColor;
        uniform float lightLength, lightRadius, strength;
        varying vec3 worldPoint;
        float noise(vec3 p) {
          return fract(sin(dot(p, vec3(12.9898,78.233,45.164))) * 43758.5453);
        }
        void main() {
          vec3 ray = normalize(worldPoint - cameraPosition);
          float stepSize = lightRadius * 2. / ${compact ? '8.' : '16.'};
          float density = 0.;
          for(int i = 0; i < ${compact ? '8' : '16'}; i++) {
            vec3 p = worldPoint + ray * (float(i) + .5) * stepSize;
            vec3 offset = p - lightOrigin;
            float axial = dot(offset, lightDirection);
            float t = axial / lightLength;
            if(t <= 0. || t >= 1.) continue;
            float radius = .035 + lightRadius * t;
            float radial = length(offset - lightDirection * axial) / radius;
            float softEdge = exp(-radial * radial * 5.5) * (1. - smoothstep(.65, 1., radial));
            float axialFade = smoothstep(0., .04, t) * (1. - smoothstep(.62, 1., t));
            float nameBand = smoothstep(-.8, .3, p.y) * (1. - smoothstep(5.7, 7., p.y));
            float quietCenter = mix(1., .08 + .92 * smoothstep(1.1, 2.8, abs(p.x)), nameBand);
            float air = .78 + .22 * sin(p.y * .7 + p.x * .8 + sin(p.z * .65));
            float grain = air * (.94 + noise(floor(p * 28.)) * .06);
            density += softEdge * axialFade * quietCenter * grain * stepSize / (1. + axial * axial * .025);
          }
          float alpha = min(.14, 1. - exp(-density * strength));
          // Low radiance in the linear HDR stage buffer; tone mapping happens
          // once on presentation. Keep haze subordinate to the HTML name.
          gl_FragColor = vec4(lightColor * vec3(.38, .28, .18), alpha);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
      transparent: true,
      depthWrite: false,
      side: THREE.FrontSide,
      blending: THREE.NormalBlending,
    });
    return { geometry, material, position: origin, quaternion };
  }, [light, compact, strength]);
  useEffect(() => () => { volume.geometry.dispose(); volume.material.dispose(); }, [volume]);
  return <mesh name="static-scattering-volume" geometry={volume.geometry} material={volume.material} position={volume.position} quaternion={volume.quaternion} renderOrder={2} />;
}

export function StageAtmosphere({ lights, compact }: { lights: BeamSpec[]; compact: boolean }) {
  return <group name="static-volumetric-atmosphere">
    {lights.map((light, i) => compact && i === 0 ? null : <LightVolume key={i} light={light} compact={compact} strength={i === 0 ? 0.24 : 0.36} />)}
  </group>;
}
