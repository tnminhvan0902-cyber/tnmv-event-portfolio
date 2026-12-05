import {useEffect} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {living,finishOpening} from './livingStage.ts';
export function StageInteraction(){
 const {scene,camera,gl,invalidate}=useThree();
 useEffect(()=>{
  scene.traverse(o=>{if(o instanceof THREE.Light)o.layers.enableAll();});
  const ray=new THREE.Raycaster();ray.layers.set(2);let dragging=false,lastX=0,pointerId=-1;
  const allowed=(e:PointerEvent)=>living.home&&!living.reduced&&!living.pending&&!(e.target as Element)?.closest('button,a,input,nav');
  const move=(e:PointerEvent)=>{
   if(!allowed(e)){living.ringTarget=0;living.pointer.x=2;living.pointer.y=2;return;}const r=gl.domElement.getBoundingClientRect();const x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
   living.pointer.x=x;living.pointer.y=1-y;
   living.ringTarget=y>.08&&y<.29&&x>.12&&x<.88?1:0;
   if(dragging){living.drag.target=THREE.MathUtils.clamp((e.clientX-lastX)/r.width*8,-.8,.8);invalidate();}
  };
  const down=(e:PointerEvent)=>{
   move(e);if(!allowed(e))return;
   const r=gl.domElement.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),camera);
   const curtains=scene.getObjectByName('oxblood-side-curtains');if(!curtains)return;
   const hit=ray.intersectObjects(curtains.children,false)[0];if(!hit)return;
   const point=hit.object.worldToLocal(hit.point.clone());living.drag.x=point.x;living.drag.y=point.y;living.drag.side=hit.object.userData.side==='left'?-1:1;
   dragging=true;lastX=e.clientX;pointerId=e.pointerId;invalidate();
  };
  const end=()=>{dragging=false;pointerId=-1;living.drag.target=0;living.ringTarget=0;living.pointer.x=2;living.pointer.y=2;invalidate();};
  const cancel=()=>{end();if(document.hidden)finishOpening();};
  const up=(e:PointerEvent)=>{if(pointerId===e.pointerId||e.pointerType==='touch')end();};
  const touchMove=(e:TouchEvent)=>{if(dragging&&e.cancelable)e.preventDefault();};
  window.addEventListener('touchmove',touchMove,{passive:false});window.addEventListener('pointermove',move);window.addEventListener('pointerdown',down);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',end);window.addEventListener('blur',end);document.addEventListener('visibilitychange',cancel);
  return()=>{end();window.removeEventListener('touchmove',touchMove);window.removeEventListener('pointermove',move);window.removeEventListener('pointerdown',down);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',end);window.removeEventListener('blur',end);document.removeEventListener('visibilitychange',cancel);};
 },[scene,camera,gl,invalidate]);
 useFrame((_,dt)=>{living.drag.amount=THREE.MathUtils.damp(living.drag.amount,living.home&&!living.reduced?living.drag.target:0,9,Math.min(dt,.05));living.ring=THREE.MathUtils.damp(living.ring,living.home&&!living.reduced?living.ringTarget:0,5,Math.min(dt,.05));if(Math.abs(living.drag.amount)>.001||living.ring>.001)invalidate();});
 return null;
}
