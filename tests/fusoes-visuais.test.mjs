import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { FUSION_RECIPES } from '../src/game/techniqueMerge.ts';
import { FUSION_VISUALS, animateFusionVisual, createFusionVisual } from '../src/scene/fusionVisual.ts';

test('todas as receitas de fusão têm geometria própria com animação e direção', () => {
  assert.deepEqual(Object.keys(FUSION_VISUALS).sort(), FUSION_RECIPES.map(recipe => recipe.name).sort());
  const shapes=new Set();
  for (const recipe of FUSION_RECIPES) {
    const t={...recipe,name:'Fusão · '+recipe.name};
    const model=createFusionVisual(t);
    assert.ok(model?.children.length>=3,recipe.name);
    const signature=model.children.map(part=>{
      const p=part.geometry.attributes.position;
      return [p.count,part.position.toArray(),part.material.color.toArray()];
    });
    shapes.add(JSON.stringify(signature));
    const snapshot=()=>model.children.map(part=>[part.position.toArray(),part.scale.toArray()]);
    animateFusionVisual(model,.04,new THREE.Vector3(1,0,0));
    const preparation=snapshot();
    animateFusionVisual(model,.17,new THREE.Vector3(1,0,0));
    assert.equal(model.rotation.y,Math.PI/2);
    assert.notDeepEqual(preparation,snapshot(),recipe.name);
    assert.ok(snapshot().flat(2).every(Number.isFinite),recipe.name);
  }
  assert.equal(shapes.size,FUSION_RECIPES.length);
  assert.equal(createFusionVisual({name:'Rasengan'}),undefined);
});
