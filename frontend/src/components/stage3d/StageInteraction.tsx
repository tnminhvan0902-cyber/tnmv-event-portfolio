import {useEffect} from 'react';
import {useFrame, useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {living, finishOpening} from './livingStage.ts';

export function StageInteraction() {
  const {scene, camera, gl, invalidate} = useThree();
  useEffect(() => {
    scene.traverse(object => { if (object instanceof THREE.Light) object.layers.enableAll(); });
    const ray = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const hit = new THREE.Vector3();
    const curtainPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), .9);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const allowed = (event: PointerEvent) => living.home && !reduced.matches && !living.reduced && !living.pending && living.open === 1 && !!(event.target as Element)?.closest('#hero-3d-stage') && !(event.target as Element)?.closest('button,a,input,nav,[data-draggable-card]');
    const clear = () => {
      living.drag.target = 0;
      living.ringTarget = 0;
      living.pointer.x = 2;
      living.pointer.y = 2;
      invalidate();
    };
    const move = (event: PointerEvent) => {
      if (!allowed(event)) { clear(); return; }
      const rect = gl.domElement.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      living.pointer.x = x;
      living.pointer.y = 1 - y;
      const overRing = y >= 0 && y < .33 && x > .13 && x < .87;
      if (overRing && !living.ringTarget) living.burstAt = performance.now();
      living.ringTarget = overRing ? 1 : 0;
      const side = x < .20 || (y < .27 && x < .31) ? -1 : x > .80 || (y < .27 && x > .69) ? 1 : 0;
      living.drag.target = side ? .42 : 0;
      if (side) {
        // A plane projection avoids raycasting every triangle of the authored cloth on hover.
        pointer.set(x * 2 - 1, 1 - y * 2);
        ray.setFromCamera(pointer, camera);
        const curtains = scene.getObjectByName('oxblood-side-curtains');
        if (curtains && ray.ray.intersectPlane(curtainPlane, hit)) {
          curtains.worldToLocal(hit);
          const front = curtains.children.find(object => object.userData.side === (side < 0 ? 'left' : 'right') && object.userData.layer === 'front');
          living.drag.x = hit.x - (front?.position.x ?? 0);
          living.drag.y = hit.y;
          living.drag.side = side;
        }
      }
      invalidate();
    };
    const down = (event: PointerEvent) => {
      move(event);
      if (living.ringTarget) { living.burstAt = performance.now(); invalidate(); }
    };
    const up = (event: PointerEvent) => { if (event.pointerType === 'touch') clear(); };
    const visibility = () => { if (document.hidden) { clear(); finishOpening(); } };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', clear);
    window.addEventListener('pointerleave', clear);
    window.addEventListener('blur', clear);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      clear();
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', clear);
      window.removeEventListener('pointerleave', clear);
      window.removeEventListener('blur', clear);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, [scene, camera, gl, invalidate]);
  useFrame((_, delta) => {
    const active = living.home && !living.reduced;
    if (!active) { living.drag.target = 0; living.ringTarget = 0; }
    living.drag.amount = THREE.MathUtils.damp(living.drag.amount, active ? living.drag.target : 0, 4.5, Math.min(delta, .05));
    living.ring = THREE.MathUtils.damp(living.ring, active ? living.ringTarget : 0, 7, Math.min(delta, .05));
    if (living.drag.amount > .001 || living.ring > .001) invalidate();
  });
  return null;
}
