import {useLayoutEffect} from 'react';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {LIGHTING_PRESETS} from './lightingPresets.ts';
import {computeStageLayout} from './stageLayout.ts';
/** Discrete updates only: no per-frame light tween or route completion gate. */
export function RouteCueController({cue}:{cue:string}){
 const {scene,invalidate,size}=useThree();
 useLayoutEffect(()=>{
  const light=scene.getObjectByName('champagne-key');
  // Route-specific presentation cues share physical lighting and shadow maps.
  // Moving the real lights every frame would invalidate the static stage.
  if(light instanceof THREE.SpotLight){light.intensity=LIGHTING_PRESETS.home.key;light.angle=Math.atan(Math.tan(.29)*computeStageLayout(size.width/size.height).stageScale);scene.userData.routeCue=cue;invalidate();}
 },[cue,scene,invalidate,size.width,size.height]);return null;
}
