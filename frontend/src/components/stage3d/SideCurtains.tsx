import {readiness} from './readiness.ts';
import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useLoader,useFrame } from '@react-three/fiber';
import {living} from './livingStage.ts';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { StageLayout } from './stageLayout.ts';
import { CURTAIN_ASSETS } from './curtainAsset.ts';

function velvetContactShader(shader:Parameters<THREE.MeshPhysicalMaterial['onBeforeCompile']>[0]){
  shader.vertexShader='attribute float _curtain_occlusion; varying float vCurtainContact;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvCurtainContact = _curtain_occlusion;');
  shader.fragmentShader='varying float vCurtainContact;\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <aomap_fragment>',`#include <aomap_fragment>
    float curtainVisibility = clamp(vCurtainContact, 0.0, 1.0);
    reflectedLight.directDiffuse *= mix(0.60, 1.0, curtainVisibility);
    reflectedLight.indirectDiffuse *= mix(0.60, 1.0, curtainVisibility);
    reflectedLight.directSpecular *= mix(0.75, 1.0, curtainVisibility);
  `);
}
const velvetContactProgram=()=> 'curtain-baked-contact-v1';

export function SideCurtains({ layout }: { layout: StageLayout }) {
  const uniforms=useMemo(()=>({clothTime:{value:0},opening:{value:1},houseLight:{value:1},dragPoint:{value:new THREE.Vector3()},dragAmount:{value:0}}),[]);
  useFrame(({clock})=>{uniforms.clothTime.value=clock.elapsedTime;uniforms.opening.value=living.open;uniforms.houseLight.value=living.light;uniforms.dragPoint.value.set(living.drag.x,living.drag.y,living.drag.side);uniforms.dragAmount.value=living.drag.amount;});
  const dynamicLayer=useMemo(()=>{const l=new THREE.Layers();l.set(2);return l;},[]);
  const asset = layout.compact ? CURTAIN_ASSETS.compact : CURTAIN_ASSETS.desktop;
  const gltf = useLoader(GLTFLoader, asset.url);
  const resources = useMemo(() => {
    const geometry = (name: string) => {
      const mesh = gltf.scene.getObjectByName(name);
      if (!(mesh instanceof THREE.Mesh)) throw new Error('Missing authored curtain mesh: '+name);
      // Give this mounted scene its own GPU lifecycle; the loader's CPU asset
      // stays reusable across navigation and context recovery.
      return mesh.geometry.clone();
    };
    const panels=(['left','right'] as const).flatMap(side=>(['front','middle','rear'] as const).map(layer=>({
      side,layer,geometry:geometry('Curtain_'+(side==='left'?'Left':'Right')+(layer==='front'?'':'_'+layer)),
    })));
    return { panels };
  }, [gltf]);
  useEffect(() => () => { resources.panels.forEach(panel=>panel.geometry.dispose()); }, [resources]);
  useEffect(()=>{readiness.mark('curtains');},[resources]);
  const floor = layout.floorY - .62;
  const heightScale = (13.3-floor)/(asset.maxY-asset.minY);
  return (
    <group name="oxblood-side-curtains" position={[0,floor-asset.minY*heightScale,-.9]} scale={[layout.curtainScale,heightScale,1]} userData={{ asset:asset.url,model:'authored-cloth-local-deformation' }}>
      {resources.panels.map(({side,layer,geometry}) => {
        const sign = side === 'left' ? -1 : 1;
        return <mesh key={side+layer} layers={dynamicLayer} name={`velvet-${side}${layer==='front'?'':'-'+layer}`} userData={{layer,side}} geometry={geometry} position={[sign*(layout.compact?1.5:0),0,0]} receiveShadow frustumCulled={false}>
          <meshPhysicalMaterial onBeforeCompile={shader=>{
            velvetContactShader(shader);Object.assign(shader.uniforms,uniforms);
            shader.vertexShader=`uniform float opening,dragAmount,clothTime;uniform vec3 dragPoint;\nvec3 clothPose(vec3 p){float h=clamp(p.y/14.9,0.,1.);float closed=1.-opening;p.x-=${sign.toFixed(1)}*closed*max(0.,10.-abs(p.x))*1.18;p.z+=closed*.45*sin(p.y*.8+p.x*2.3);if(opening>.001&&opening<.999){p.z+=sin(opening*3.14159)*.12*sin(p.y*1.8+p.x*3.2-clothTime*2.2);}p.y-=closed*.25*sin(h*3.14159);p.y-=opening*.14*sin(h*3.14159);if(dragAmount>.001){float w=exp(-dot(p.xy-dragPoint.xy,p.xy-dragPoint.xy)/14.);float sideMatch=step(.5,dragPoint.z*${sign.toFixed(1)});float freeCloth=pow(1.-h,.65);float ripple=sin(p.y*1.55+p.x*.45-clothTime*2.1);p.z+=w*dragAmount*sideMatch*(.65+ripple*.30)*freeCloth;p.x+=w*dragAmount*sideMatch*.35*freeCloth;p.y-=w*dragAmount*sideMatch*.12*freeCloth;}return p;}\n`+shader.vertexShader;
            shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed=clothPose(transformed);');
            shader.vertexShader=shader.vertexShader.replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
              vec3 clothTangent=normalize(cross(objectNormal,abs(objectNormal.y)>.9?vec3(1.,0.,0.):vec3(0.,1.,0.)));
              vec3 clothBitangent=cross(objectNormal,clothTangent);
              vec3 clothOrigin=clothPose(position);
              objectNormal=normalize(cross(clothPose(position+clothTangent*.01)-clothOrigin,clothPose(position+clothBitangent*.01)-clothOrigin));
            `);
            shader.fragmentShader=shader.fragmentShader.replace('float curtainVisibility = clamp(vCurtainContact, 0.0, 1.0);','float curtainVisibility = mix(1.0,clamp(vCurtainContact, 0.0, 1.0),opening);');
            shader.fragmentShader='uniform float opening,houseLight;\n'+shader.fragmentShader;
            shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>','outgoingLight *= mix(.001,1.,houseLight);\n#include <opaque_fragment>');
          }} customProgramCacheKey={()=>velvetContactProgram()+side+'-silk-velvet-hover-v2'} color={layer==='rear'?'#2b040b':layer==='middle'?'#35050d':'#39050e'} roughness={0.89} specularIntensity={0.22} metalness={0} sheen={layer==='front'?.78:layer==='middle'?.65:.5} sheenRoughness={0.96} sheenColor="#9b3447" envMapIntensity={0.1} side={THREE.DoubleSide} />
        </mesh>;
      })}
    </group>
  );
}
