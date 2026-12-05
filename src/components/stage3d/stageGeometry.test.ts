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
} from './stageGeometry.ts';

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

test('desktop 3/4 camera framing positions stage on the right half of the Hero', () => {
  const desktop = computeCameraFraming(1440 / 900);
  // Camera stands to the left of lookAt and stage (X=0), creating a gentle 3/4 angle
  // while projecting world X=0 cleanly to the right of screen center.
  assert.ok(desktop.position[0] < desktop.lookAt[0], 'Camera angled slightly from front-left');
  assert.ok(desktop.lookAt[0] < 0, 'LookAt shifted left so world X=0 stage sits on the right');
});
