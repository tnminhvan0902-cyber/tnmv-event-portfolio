import * as THREE from 'three';
import {createCurtainLayers} from './authoring.ts';

/** Offline visibility toward the existing velvet grazing light. This is a
 * material contact-shadow approximation, not painted fold depth or a new light.
 * Keep topology-only gray QA independent from this optional shading attribute. */
export function bakeCurtainOcclusion(side:'left'|'right',layers:ReturnType<typeof createCurtainLayers>,compact:boolean){
  const coarse=createCurtainLayers(side,24,36,compact);
  const material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
  const occluders=Object.values(coarse).map(geometry=>{const mesh=new THREE.Mesh(geometry,material);mesh.updateMatrixWorld();return mesh;});
  const bounds=Object.values(layers).map(g=>g.boundingBox!);
  const minY=Math.min(...bounds.map(b=>b.min.y)),maxY=Math.max(...bounds.map(b=>b.max.y));
  const floor=compact?-2.77:-1.62,scaleY=(13.3-floor)/(maxY-minY);
  const light=new THREE.Vector3((side==='left'?-1:1)*(compact?6.8:8.3),(3.2-floor)/scaleY+minY,3.3);
  const ray=new THREE.Raycaster();ray.near=.075;
  const columns=24,rows=28,stats:any[]=[];
  for(const [layer,geometry] of Object.entries(layers)){
    const pos=geometry.attributes.position,normal=geometry.attributes.normal;
    const {columns:sourceColumns,rows:sourceRows}=geometry.userData;
    const gridCount=(sourceColumns+1)*(sourceRows+1);
    const samples:number[]=[];
    for(let y=0;y<=rows;y++)for(let x=0;x<=columns;x++){
      const i=Math.round(y/rows*sourceRows)*(sourceColumns+1)+Math.round(x/columns*sourceColumns);
      const origin=new THREE.Vector3().fromBufferAttribute(pos,i).addScaledVector(new THREE.Vector3().fromBufferAttribute(normal,i),.055);
      let visible=0;
      for(const offset of [-.18,.18]){
        const target=light.clone().add(new THREE.Vector3(offset,.12,0)),direction=target.sub(origin);
        ray.far=direction.length()-.08;ray.set(origin,direction.normalize());
        const hit=occluders.some(mesh=>ray.intersectObject(mesh,false).length>0);
        if(!hit)visible++;
      }
      samples.push(visible/2);
    }
    const sample=(u:number,v:number)=>{
      const x=u*columns,y=v*rows,a=Math.min(columns-1,Math.floor(x)),b=Math.min(rows-1,Math.floor(y)),fx=x-a,fy=y-b;
      return THREE.MathUtils.lerp(THREE.MathUtils.lerp(samples[b*(columns+1)+a],samples[b*(columns+1)+a+1],fx),THREE.MathUtils.lerp(samples[(b+1)*(columns+1)+a],samples[(b+1)*(columns+1)+a+1],fx),fy);
    };
    const values=new Float32Array(pos.count),seams=new Map<string,number>();
    const key=(i:number)=>[pos.getX(i),pos.getY(i),pos.getZ(i)].join('/');
    for(let i=0;i<Math.min(pos.count,2*gridCount);i++){
      const index=i%gridCount,u=(index%(sourceColumns+1))/sourceColumns,v=Math.floor(index/(sourceColumns+1))/sourceRows;
      values[i]=sample(u,v);seams.set(key(i),values[i]);
    }
    for(let i=2*gridCount;i<pos.count;i++)values[i]=seams.get(key(i))??1;
    geometry.setAttribute('_curtain_occlusion',new THREE.BufferAttribute(values,1));
    stats.push({layer,method:'two-ray visibility to existing grazing light, coarse occluder shells, bilinear 25x29 samples',samples:samples.length,min:Math.min(...samples),max:Math.max(...samples),mean:samples.reduce((n,v)=>n+v,0)/samples.length});
  }
  Object.values(coarse).forEach(g=>g.dispose());material.dispose();
  return stats;
}
