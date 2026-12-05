import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/** Original, authored control cage. Units match the existing stage, not a
 * measured theatre. No third-party mesh, textures, or cloth solver is used. */
export const CURTAIN_DESIGN = {
  version: 'layered-guide-loft-4', height: 14.89, thickness: .032,
  // Top to floor: height, outer edge, drawn leading edge, return of lower skirt,
  // base depth, forward roll, and available slack for the broad cloth folds.
  sections: [
    [1, -17.2, -6.0, 0, .15, 0, .24],
    [.82, -17.3, -6.35, 0, .2, .1, .58],
    [.58, -17.4, -7.4, 0, .4, .3, .72],
    [.36, -17.5, -9.55, 0, .6, .5, .62],
    [.18, -17.7, -11.25, 0, .8, .8, .36],
    [.055, -17.9, -13.9, 0, 1.15, 1, .48],
    [0, -18.0, -15.4, 0, 1.2, 1.1, .48],
  ],
  rearSections: [
    [1,-14.0,-9.0,0,-1.15,.1,.28],
    [.82,-14.0,-9.1,0,-1.1,.1,.42],
    [.58,-14.1,-9.35,0,-1,.12,.52],
    [.36,-14.1,-9.55,.1,-.9,.15,.48],
    [.18,-14.2,-9.6,.15,-.8,.2,.55],
    [.055,-14.45,-9.4,.25,-.65,.3,.68],
    [.012,-14.55,-9.18,.3,-.18,.45,.78],
    [0,-14.65,-8.95,.35,.15,.5,.8],
  ],
  // An independent gathered sheet between the restored front and rear.
  // Its leading edge stays inside the Phase 2A.2 opening, leaving a narrow
  // exposed rear return rather than replacing the established silhouette.
  middleSections: [
    [1,-14.4,-9.4,0,-.55,.18,.32],
    [.82,-14.5,-9.45,0,-.52,.2,.50],
    [.58,-14.6,-9.65,.05,-.50,.22,.60],
    [.36,-14.65,-9.75,.12,-.30,.30,.65],
    [.18,-14.7,-9.73,.16,0,.35,.63],
    [.055,-14.8,-9.54,.20,.35,.40,.70],
    [.012,-14.9,-9.35,.20,.75,.40,.80],
    [0,-15.0,-9.20,.25,.90,.40,.80],
  ],
  // Unequal fold widths/weights, following independently curved guide lines.
  folds: [
    [.065,.046,.48,-.027], [.215,.064,.75,.033],
    [.395,.079,.57,-.040], [.585,.067,.83,.026],
    [.785,.054,.52,-.020], [.945,.042,.38,.018],
  ],
} as const;

function smooth(t: number) { const x=THREE.MathUtils.clamp(t,0,1);return x*x*(3-2*x); }

/** New surface construction: cross-section splines define a three-dimensional
 * drawn-and-returning skirt, then curved ridge/valley fields displace along the
 * changing sheet normal. The sag between tension lines is catenary-shaped.
 * Unlike the retired plane deformation, the sheet turns through x/y/z, and its
 * lower edge returns behind the swept foreground panel and pools on the floor. */
export type CurtainLayer = 'front'|'middle'|'rear';

function createPanel(side: 'left'|'right', columns:number, rows:number, layer:CurtainLayer, compact:boolean) {
  const mirror=side==='left'?1:-1;
  const asymmetry=side==='left'?-.025:.04;
  const rear=layer==='rear',middle=layer==='middle';
  const sections=middle?CURTAIN_DESIGN.middleSections:rear?CURTAIN_DESIGN.rearSections:CURTAIN_DESIGN.sections;
  const folds:readonly (readonly number[])[]=middle?[
    [.055,.040,.46,.018],[.188,.046,.67,-.028],[.337,.052,.54,.036],
    [.508,.044,.73,-.023],[.665,.039,.48,.031],[.811,.052,.65,-.025],[.958,.032,.34,.012],
  ]:rear?[[.10,.09,.45,.015],[.36,.10,.62,-.02],[.65,.10,.5,.02],[.90,.07,.42,-.01]]:CURTAIN_DESIGN.folds;
  const curve=(column: number)=>new THREE.CatmullRomCurve3(sections.map(section=>{
    const [level,outer,inner,returning,depth,roll]=section;
    const arch=4*column*(1-column);
    return new THREE.Vector3(
      outer+(inner-outer)*column+returning*arch + asymmetry*arch*(1-level),
      Math.max(.045,CURTAIN_DESIGN.height*level),
      depth+roll*column*column,
    );
  }),false,'centripetal');
  const reference=Array.from({length:columns+1},(_,i)=>curve(i/columns));
  const slackCurve=new THREE.CatmullRomCurve3(sections.map(([level,,,,,,slack])=>new THREE.Vector3(0,level,slack)),false,'centripetal');
  const grid: THREE.Vector3[]=[];
  const count=(columns+1)*(rows+1);
  const gaussian=(value:number,width:number)=>Math.exp(-value*value/(width*width));
  const positions=new Float32Array(count*3),uvs=new Float32Array(count*2);
  for(let row=0;row<=rows;row++){
    const t=row/rows;
    const slack=slackCurve.getPoint(t).z;
    const centers=folds.map(([center,,,bend])=>center+bend*4*t*(1-t)+asymmetry*t*(1-t));
    for(let column=0;column<=columns;column++){
      const u=column/columns;
      const base=reference[column].getPoint(t);
      const prev=reference[Math.max(0,column-1)].getPoint(t),next=reference[Math.min(columns,column+1)].getPoint(t);
      const across=next.clone().sub(prev);across.y=0;across.normalize();
      const normal=new THREE.Vector3(-across.z,0,across.x);
      let fold=0;
      folds.forEach(([,width,height],i)=>{
        const center=centers[i];
        const spread=middle?Math.max(1.1/columns,width*(.82+.45*smooth(t/.7))):width*(.82+.45*smooth(t/.7));
        fold+=height*gaussian(u-center,spread);
        if(i<centers.length-1){const valley=(center+centers[i+1])*.5;fold-=height*.58*gaussian(u-valley,spread*.76);}
      });
      // Broad compression near the gathered side, then slack returns in the hem.
      const compression=THREE.MathUtils.lerp(1,.72,gaussian(t-.74,.12));
      base.addScaledVector(normal,(fold-.18)*slack*compression);
      // Interior-only fold enrichment: retain the restored leading boundary
      // and control cage. Unequal short folds bend independently, with a
      // different phase on each side; no repeating sine-strip silhouette.
      const envelope=Math.sin(Math.PI*u)**2;
      const phase=side==='left'?.37:1.12;
      let detail=0;
      for(const [i,center] of [.285,.475,.697,.865].entries()){
        const line=center+.020*Math.sin(t*(3.1+i*.7)+i+phase)*Math.sin(Math.PI*t);
        const width=Math.max(1.25/columns,[.027,.021,.032,.019][i]*(.85+.3*smooth(t)));
        const height=[.14,.09,.18,.11][i]*(.55+.45*Math.sin(t*3.7+i*1.3+phase)**2);
        detail+=height*(gaussian(u-line,width)-.50*gaussian(u-line-width*1.6,width*.8));
      }
      if(!rear){
        const level=base.y/CURTAIN_DESIGN.height;
        const gather=level-(.16+.06*(1-u)+.025*Math.sin(u*5+phase));
        const compressionFold=(gaussian(gather,.026)-.45*gaussian(gather+.045,.025))*.065;
        base.addScaledVector(normal,envelope*(detail*slack+compressionFold*gaussian(u-.73,.25)));
        base.y-=envelope*.045*gaussian(gather,.07);
      }else base.addScaledVector(normal,envelope*detail*.30*slack);
      let span=0;
      for(let i=0;i<centers.length-1;i++)if(u>=centers[i]&&u<=centers[i+1]){
        const q=(u-centers[i])/(centers[i+1]-centers[i]);
        span=(Math.cosh(2.8*(q-.5))-Math.cosh(1.4))/(Math.cosh(1.4)-1);
        break;
      }
      base.y+=span*.36*4*t*(1-t)*(.55+u*.45);
      // A gathered, rounded skirt: excess fabric rests above the floor instead
      // of terminating in a straight cut or disappearing below a floor plane.
      const hem=smooth((t-.91)/.09);
      const lobe=Math.max(0,fold);
      base.y+=hem*(.025+lobe*.13)+gaussian(t-.974,.021)*(.04+lobe*.14);
      // Local, smooth compression at the foot; endpoints and the Phase 2A.2
      // opening are unchanged. No long floor train or serrated cut edge.
      base.y+=envelope*gaussian(t-.968,.026)*(.025+.035*Math.sin(u*17.4+phase)**2);
      base.addScaledVector(normal,envelope*hem*.055*Math.sin(u*15.7+phase));
      base.y=Math.max(.035,base.y);
      if(compact)base.x-=1.5*(1-smooth(t/.5));
      base.x*=mirror;
      base.z+=side==='right'?.08*u*(1-t):0;
      grid.push(base);
      const index=row*(columns+1)+column;
      positions.set(base.toArray(),index*3);
      uvs.set([u*.46,1-t],index*2);
    }
  }
  const frontIndices:number[]=[];
  for(let row=0;row<rows;row++)for(let column=0;column<columns;column++){
    const a=row*(columns+1)+column,b=a+1,c=a+columns+1,d=c+1;
    if(side==='left')frontIndices.push(a,c,b,b,c,d);else frontIndices.push(a,b,c,b,d,c);
  }
  const surface=new THREE.BufferGeometry();
  surface.setAttribute('position',new THREE.BufferAttribute(positions,3));surface.setIndex(frontIndices);surface.computeVertexNormals();
  const normals=surface.attributes.normal;
  const shellPositions:number[]=[],shellUvs:number[]=[],indices:number[]=[...frontIndices];
  for(let layer=0;layer<2;layer++)for(let i=0;i<count;i++){
    const p=grid[i].clone().addScaledVector(new THREE.Vector3().fromBufferAttribute(normals,i),(layer===0?1:-1)*CURTAIN_DESIGN.thickness/2);
    shellPositions.push(...p.toArray());
    shellUvs.push(layer===0?uvs[i*2]:.5+.46-uvs[i*2],uvs[i*2+1]);
  }
  for(let i=0;i<frontIndices.length;i+=3)indices.push(frontIndices[i]+count,frontIndices[i+2]+count,frontIndices[i+1]+count);
  let boundary:number[]=[];
  for(let u=columns;u>=0;u--)boundary.push(u);
  for(let v=1;v<=rows;v++)boundary.push(v*(columns+1));
  for(let u=1;u<=columns;u++)boundary.push(rows*(columns+1)+u);
  for(let v=rows-1;v>0;v--)boundary.push(v*(columns+1)+columns);
  if(side==='right')boundary=boundary.reverse();
  for(let e=0;e<boundary.length;e++){
    const a=boundary[e],b=boundary[(e+1)%boundary.length];
    const offset=shellPositions.length/3;
    for(const index of [b,a,a+count,b+count])shellPositions.push(...shellPositions.slice(index*3,index*3+3));
    const v0=e/boundary.length,v1=(e+1)/boundary.length;
    shellUvs.push(.97,v1,.97,v0,1,v0,1,v1);
    indices.push(offset,offset+1,offset+2,offset,offset+2,offset+3);
  }
  surface.dispose();
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(shellPositions,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(shellUvs,2));geometry.setIndex(indices);geometry.computeVertexNormals();geometry.computeBoundingBox();geometry.computeBoundingSphere();
  geometry.userData={method:'curved-loft/catenary/gathered-solid-shell',side,layer,columns,rows,thickness:CURTAIN_DESIGN.thickness};
  return geometry;
}

/** The Phase 2A.2 front and rear cages remain intact. An independently shaped
 * middle gathered sheet sits between them; each physical shell exports alone. */
export function createCurtainLayers(side:'left'|'right',columns=56,rows=96,compact=false){
  return {
    front:createPanel(side,columns,rows,'front',compact),
    middle:createPanel(side,compact?24:32,compact?32:44,'middle',compact),
    rear:createPanel(side,Math.max(24,Math.round(columns*.58)),Math.round(rows*.8),'rear',compact),
  };
}

export function createCurtainCloth(side:'left'|'right',columns=56,rows=96,compact=false){
  const layers=createCurtainLayers(side,columns,rows,compact);
  const geometry=mergeGeometries(Object.values(layers));Object.values(layers).forEach(g=>g.dispose());
  geometry.computeBoundingBox();geometry.computeBoundingSphere();
  geometry.userData={method:'three-layer-curved-loft/catenary/solid-cloth',side,columns,rows,compact,thickness:CURTAIN_DESIGN.thickness};
  return geometry;
}
