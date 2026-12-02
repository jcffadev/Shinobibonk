import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { load } from './helpers/load.mjs';

const { ACADEMY, HEROES } = await load('/src/game/heroes.ts');
const { REVIEWED_JUTSU, sizeReviewedJutsu } = await load('/src/scene/reviewedJutsuFx.ts');
const { cachedTechniqueVisual, animateTechniqueVisual } = await load('/src/scene/techniqueEffects.ts');

test('os 13 jutsus auditados usam malhas animadas de acordo com o alcance e a forma real', () => {
  assert.equal(Object.keys(REVIEWED_JUTSU).length, 13);
  const catalog = [...ACADEMY, ...HEROES.flatMap(hero => hero.techniques)];
  const signatures = new Set();
  const vector = new THREE.Vector3(1,0,0);
  for (const [name, motion] of Object.entries(REVIEWED_JUTSU)) {
    const t = catalog.find(technique => technique.name === name);
    assert.ok(t, name);
    const model = cachedTechniqueVisual(t), sibling = cachedTechniqueVisual(t);
    assert.equal(model.userData.reviewedMotion, motion);
    assert.ok(model.children.length >= 5);
    assert.ok(model.children.every(part => part.isMesh));
    const snapshot = object => object.children.map(part => [...part.position, ...part.quaternion, ...part.scale]);
    const initial = snapshot(model);
    const otherInitial = snapshot(sibling);
    signatures.add(JSON.stringify(model.children.map(part => [part.position.toArray(), part.geometry.type, part.material.color.getHex()])));
    assert.ok(sizeReviewedJutsu(model, 8, 1.6, .5));
    if (['wall','lightning'].includes(motion)) assert.deepEqual([model.scale.x, model.scale.z],[.5,8]);
    if (motion === 'strike') assert.deepEqual([model.scale.x, model.scale.z],[1.6,1.6]);
    if (motion === 'fan') assert.deepEqual([model.scale.x, model.scale.z],[8,8]);
    animateTechniqueVisual(model, .24, vector);
    assert.equal(model.rotation.y, Math.PI/2);
    assert.notDeepEqual(snapshot(model), initial, name);
    assert.deepEqual(snapshot(sibling), otherInitial, name + ' conjurações independentes');
    assert.ok(snapshot(model).flat().every(Number.isFinite));
  }
  assert.equal(signatures.size, 13);
  const canvas = readFileSync('src/scene/GameCanvas.tsx','utf8');
  const preview = readFileSync('src/ui/TechniquePreview.tsx','utf8');
  assert.match(canvas, /sizeReviewedJutsu\(object,range,radius,half\)/);
  assert.match(canvas, /sizeReviewedJutsu\(object,range,radius,radius\)/);
  assert.match(preview, /sizeReviewedJutsu\(effect,/);
});
