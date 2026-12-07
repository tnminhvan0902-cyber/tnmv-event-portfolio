/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {
  sampleOrganicFold,
  computeCameraFraming,
  createProsceniumDrapeGeometry,
  createWingDrapeGeometry,
  createCurvedBackdropGeometry,
  computeCircularTrussFixtures,
  createRingBandGeometry,
  createSideCurtainGeometry,
  computeCrystalStrands,
  createCurtainHemGeometry,
  createStageTierGeometry,
} from './stageGeometry.ts';
import { computeStageLayout } from './stageLayout.ts';
import { createCrystalLightGeometry } from './crystalMotion.ts';
import { sampleCurtainSurface } from './stageGeometry.ts';
import { stageCacheSignature } from './stageCacheSignature.ts';
import { createCurtainCloth, createCurtainLayers, CURTAIN_DESIGN } from '../../../art/curtains/authoring.ts';
import { bakeCurtainOcclusion } from '../../../art/curtains/bake-occlusion.ts';

function assertFiniteBuffer(geom: THREE.BufferGeometry, label: string) {
  const pos = geom.attributes.position;
  const norm = geom.attributes.normal;
  assert.ok(pos && pos.count > 0, `${label} has vertices`);
  assert.ok(norm && norm.count === pos.count, `${label} has matching normals`);

  for (let i = 0; i < pos.array.length; i++) {
    assert.ok(Number.isFinite(pos.array[i]), `${label} position[${i}] must be finite`);
  }
  for (let i = 0; i < norm.array.length; i++) {
    assert.ok(Number.isFinite(norm.array[i]), `${label} normal[${i}] must be finite`);
  }
  assert.ok(
    geom.boundingSphere && Number.isFinite(geom.boundingSphere.radius) && geom.boundingSphere.radius > 0,
    `${label} boundingSphere radius must be finite and > 0`
  );
}

test('sampleOrganicFold produces bounded, non-uniform organic fold values', () => {
  const samples: number[] = [];
  for (let i = 0; i <= 20; i++) {
    const val = sampleOrganicFold(i / 20, 4, 0.5);
    assert.ok(Number.isFinite(val));
    assert.ok(val >= -1.05 && val <= 1.05);
    samples.push(val);
  }
  // Verify non-uniformity (adjacent half-periods differ)
  assert.notEqual(Math.round(samples[2] * 1000), Math.round(samples[7] * 1000));
});

test('proscenium, wing, and curved backdrop geometries contain zero NaNs and valid bounding spheres', () => {
  const leftMain = createProsceniumDrapeGeometry({
    width: 4.2,
    height: 11.4,
    pleatCount: 4,
    pleatDepth: 0.24,
    side: 'left',
  });
  const rightMain = createProsceniumDrapeGeometry({
    width: 4.2,
    height: 11.4,
    pleatCount: 4,
    pleatDepth: 0.24,
    side: 'right',
  });
  const wing = createWingDrapeGeometry({
    width: 2.6,
    height: 11.2,
    pleatCount: 3,
    pleatDepth: 0.16,
  });
  const backdrop = createCurvedBackdropGeometry({
    radius: 7.4,
    height: 11.4,
    arcAngle: Math.PI * 0.78,
    pleatCount: 7,
    pleatDepth: 0.14,
  });

  assertFiniteBuffer(leftMain, 'leftMain');
  assertFiniteBuffer(rightMain, 'rightMain');
  assertFiniteBuffer(wing, 'wing');
  assertFiniteBuffer(backdrop, 'backdrop');
});

test('circular truss distributes 20 fixtures symmetrically around 360 degrees', () => {
  const fixtures = computeCircularTrussFixtures({
    trussRadius: 3.15,
    trussY: 3.1,
    stageCenterZ: -2.0,
    stageFloorY: -1.1,
    count: 20,
  });

  assert.equal(fixtures.length, 20);
  for (const f of fixtures) {
    const r = Math.hypot(f.x, f.z);
    assert.ok(Math.abs(r - 3.15) < 1e-5, 'Fixture lies on truss circle');
    for (const q of f.quaternion) {
      assert.ok(Number.isFinite(q), 'Quaternion component is finite');
    }
  }
});

test('approved center composition stays on axis at desktop and portrait viewports', () => {
  for (const aspect of [1440 / 836, 768 / 960, 390 / 780, 320 / 748]) {
    const framing = computeCameraFraming(aspect);
    assert.equal(framing.position[0], 0);
    assert.equal(framing.lookAt[0], 0);
    assert.ok(framing.position[2] > framing.lookAt[2]);
    const layout = computeStageLayout(aspect);
    assert.ok(layout.outerY > layout.innerY && layout.innerY > layout.floorY);
    assert.ok(layout.stageScale > 0 && layout.stageScale <= 1);
  }
});

test('solid chandelier band and shaped side curtains have valid renderable geometry', () => {
  for (const geometry of [createRingBandGeometry(5.15, 0.12, 0.15), createSideCurtainGeometry('left'), createSideCurtainGeometry('right'), createCurtainHemGeometry('left'), createCurtainHemGeometry('right'), createStageTierGeometry(6.19, 0.29)]) {
    assertFiniteBuffer(geometry, 'Phase 1 geometry');
    geometry.dispose();
  }
});

test('static crystal strands leave a short front-center opening above the name', () => {
  const strands = computeCrystalStrands(196);
  assert.equal(strands.length, 196);
  assert.deepEqual(strands, computeCrystalStrands(196), 'Deterministic across mount/reload');
  for (const strand of strands) {
    assert.ok(Number.isFinite(strand.x) && Number.isFinite(strand.z));
    assert.ok(strand.length > 0 && strand.length < 2.5);
    if (strand.z > 0 && Math.abs(strand.x) < 5.15 * 0.65) assert.ok(strand.length < 0.66);
  }
});

test('GPU crystal lights keep stable bounded paths and reduce mobile density', () => {
  const strands = computeCrystalStrands(176);
  const desktop = createCrystalLightGeometry(strands, false);
  const mobile = createCrystalLightGeometry(strands, true);
  const repeat = createCrystalLightGeometry(strands, false);
  assert.deepEqual(desktop.attributes.position.array, repeat.attributes.position.array);
  assert.ok(mobile.attributes.position.count < desktop.attributes.position.count);
  const paths = desktop.attributes.lightPath;
  const counts = [0, 0, 0, 0];
  for (let i = 0; i < paths.count; i++) {
    const kind = paths.getY(i);
    counts[kind]++;
    assert.ok(paths.getX(i) >= 0 && paths.getX(i) < (kind === 3 ? 5.4 : 4));
    assert.ok(paths.getZ(i) >= 0 && paths.getZ(i) < 1);
    assert.ok(paths.getW(i) > 0 && paths.getW(i) < .3);
    assert.ok(desktop.attributes.travelWindow.getX(i) > 0 && desktop.attributes.travelWindow.getX(i) < 1);
  }
  assert.ok(counts[0] > counts[1] * 5, 'Many facets, sparse falling lights');
  assert.equal(counts[2], 12, 'Only a few suspended particles');
  assert.equal(counts[3], 168, 'Desktop cascade uses a fixed pool');
  const mobilePaths = mobile.attributes.lightPath;
  let mobileCascade = 0;
  for (let index = 0; index < mobilePaths.count; index++) {
    if (mobilePaths.getY(index) === 3) mobileCascade++;
  }
  assert.equal(mobileCascade, 64, 'Compact cascade stays within its smaller pool');
  for (const geometry of [desktop, mobile, repeat]) geometry.dispose();
});

test('velvet settles above the floor with curved folds and a matching hem', () => {
  for (const side of ['left','right'] as const) {
    const floor = -6.39;
    const bottom = Array.from({length:41},(_,i)=>sampleCurtainSurface(i/40,0,side,floor));
    assert.ok(bottom.every(p=>p.y>=floor && p.y<floor+.2), 'Hem settles on the floor, never below it');
    assert.ok(Math.max(...bottom.map(p=>p.z))-Math.min(...bottom.map(p=>p.z))>.5, 'Cloth gathers at the foot');
    const mid = sampleCurtainSurface(.5,.5,side,floor);
    const top = sampleCurtainSurface(.5,1,side,floor);
    assert.ok(Math.abs(mid.z-top.z)>.05, 'Fold centerline curves vertically');
    const cloth=createSideCurtainGeometry(side,floor),hem=createCurtainHemGeometry(side,floor);
    assertFiniteBuffer(cloth,'velvet');assertFiniteBuffer(hem,'hem');cloth.dispose();hem.dispose();
  }
});

test('stage cache invalidates PBR values and shader uniforms while ignoring particle time', () => {
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(30,1,.1,90);
  const material=new THREE.MeshPhysicalMaterial({roughness:.7});
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(),material);scene.add(mesh);
  const shader=new THREE.ShaderMaterial({uniforms:{strength:{value:.2}}});
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(),shader));
  const particles=new THREE.Points(new THREE.BufferGeometry(),new THREE.ShaderMaterial({uniforms:{time:{value:0}}}));particles.layers.set(1);scene.add(particles);
  const key=()=>stageCacheSignature(scene,camera,1440,900,true,1);
  const initial=key();material.roughness=.9;assert.notEqual(key(),initial);
  const rough=key();shader.uniforms.strength.value=.5;assert.notEqual(key(),rough);
  const still=key();particles.material.uniforms.time.value=100;assert.equal(key(),still);
  mesh.rotation.z=.1;assert.notEqual(key(),still);
  mesh.geometry.dispose();material.dispose();shader.dispose();particles.geometry.dispose();particles.material.dispose();
});

test('authored curtain shells have usable UVs, unit normals, finite topology and floor clearance', () => {
  for(const side of ['left','right'] as const){
    const geometry=createCurtainCloth(side);
    assertFiniteBuffer(geometry,'authored cloth');
    const pos=geometry.attributes.position,uv=geometry.attributes.uv,normal=geometry.attributes.normal;
    assert.ok(!geometry.attributes.color,'Depth is not painted into vertex stripes');
    assert.ok(pos.count<65535,'Fits uncompressed Uint16 GLB index budget');
    assert.ok(geometry.index!.count/3<40000,'Bounded static geometry');
    assert.ok(geometry.boundingBox!.min.y>=0,'Solid thickness does not pass through ground');
    assert.ok(geometry.boundingBox!.max.z-geometry.boundingBox!.min.z>2,'Sheet turns in 3D, not just a flat outline');
    for(let i=0;i<pos.count;i++){
      const length=Math.hypot(normal.getX(i),normal.getY(i),normal.getZ(i));
      assert.ok(Math.abs(length-1)<.001,'Unit vertex normal');
      assert.ok(uv.getX(i)>=0&&uv.getX(i)<=1&&uv.getY(i)>=0&&uv.getY(i)<=1,'UV inside authoring atlas');
    }
    // UV seams duplicate vertices; weld by exact exported Float32 position to
    // verify every physical shell edge has two incident triangles.
    const welded=new Map<string,number>(),ids:number[]=[];
    for(let i=0;i<pos.count;i++){const key=[pos.getX(i),pos.getY(i),pos.getZ(i)].join('/');if(!welded.has(key))welded.set(key,welded.size);ids.push(welded.get(key)!)}
    const edges=new Map<string,number>();
    for(let i=0;i<geometry.index!.count;i+=3){const tri=[0,1,2].map(k=>ids[geometry.index!.getX(i+k)]);assert.equal(new Set(tri).size,3,'No collapsed triangle');for(let k=0;k<3;k++){const a=tri[k],b=tri[(k+1)%3],key=a<b?a+'/'+b:b+'/'+a;edges.set(key,(edges.get(key)||0)+1)}}
    assert.ok([...edges.values()].every(count=>count===2),'Closed cloth thickness, including sewn boundary');
    geometry.dispose();
  }
});

test('baked curtain LOD keeps height and uses less geometry; cache detects replacement', () => {
  const desktop=createCurtainCloth('left'),mobile=createCurtainCloth('left',36,64,true);
  assert.ok(mobile.index!.count<desktop.index!.count*.6);
  assert.ok(Math.abs(desktop.boundingBox!.max.y-CURTAIN_DESIGN.height)<.02);
  assert.ok(Math.abs(mobile.boundingBox!.max.y-desktop.boundingBox!.max.y)<.02);
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(),material=new THREE.MeshStandardMaterial();
  const mesh=new THREE.Mesh(desktop,material);scene.add(mesh);
  const before=stageCacheSignature(scene,camera,1440,900,true,1);mesh.geometry=mobile;
  assert.notEqual(stageCacheSignature(scene,camera,1440,900,true,1),before,'Loaded asset/geometry UUID invalidates existing stage cache');
  desktop.dispose();mobile.dispose();material.dispose();
});

test('layered curtains retain the approved Phase 2A.2 front cage and separate the lower cloth shells', () => {
  // Approved composition invariant: a future refinement must not substitute
  // Phase 2A.3's narrow, almost vertical control cage.
  assert.deepEqual(CURTAIN_DESIGN.sections,[
    [1,-17.2,-6,0,.15,0,.24],[.82,-17.3,-6.35,0,.2,.1,.58],
    [.58,-17.4,-7.4,0,.4,.3,.72],[.36,-17.5,-9.55,0,.6,.5,.62],
    [.18,-17.7,-11.25,0,.8,.8,.36],[.055,-17.9,-13.9,0,1.15,1,.48],
    [0,-18,-15.4,0,1.2,1.1,.48],
  ]);
  const left=createCurtainLayers('left'),right=createCurtainLayers('right');
  for(const layers of [left,right]){
    assert.deepEqual(Object.keys(layers),['front','middle','rear']);
    for(const geometry of Object.values(layers))assertFiniteBuffer(geometry,'independent cloth layer');
    for(const u of [.2,.5,.8]){
      const atHem=(geometry:THREE.BufferGeometry)=>geometry.attributes.position.getZ(geometry.userData.rows*(geometry.userData.columns+1)+Math.round(u*geometry.userData.columns));
      assert.ok(atHem(layers.middle)-atHem(layers.rear)>.25,'Middle hem stays in front of rear hem instead of intersecting it');
    }
  }
  const a=left.middle.attributes.position,b=right.middle.attributes.position;
  assert.ok(Array.from({length:a.count},(_,i)=>Math.abs(a.getZ(i)-b.getZ(i))).some(delta=>delta>.025),'Independent side phases avoid identical mirrored folds');
  for(const geometry of [...Object.values(left),...Object.values(right)])geometry.dispose();
});

test('offline contact visibility stays bounded without changing cloth positions', () => {
  const layers=createCurtainLayers('left',16,20,true);
  const before=Object.values(layers).map(g=>new Float32Array(g.attributes.position.array));
  bakeCurtainOcclusion('left',layers,true);
  for(const [i,geometry] of Object.values(layers).entries()){
    assert.deepEqual(geometry.attributes.position.array,before[i],'Baked visibility never substitutes for shape');
    const visibility=geometry.attributes._curtain_occlusion;
    assert.equal(visibility.count,geometry.attributes.position.count);
    for(const value of visibility.array)assert.ok(Number.isFinite(value)&&value>=0&&value<=1);
    assert.ok([...visibility.array].some(v=>v<.8),'Real ray occlusion exists');
    assert.ok([...visibility.array].some(v=>v>.8),'Unoccluded cloth remains visible');
    geometry.dispose();
  }
});
