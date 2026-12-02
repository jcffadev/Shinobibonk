import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { createPeinRikudoFx, RIKUDO_ART, RIKUDO_SUMMONS } from '../src/scene/peinRikudoFx.ts';
import { PEIN_RIKUDO, RIKUDO_PATHS } from '../src/game/peinRikudo.ts';

test('cada Caminho tem um corpo, uma pose de ação e efeito com dissipação', t => {
  for (const [path, columns, rows] of [[RIKUDO_ART,6,2],[RIKUDO_SUMMONS,2,1]]) {
    const png=readFileSync('public'+path);
    assert.equal(png.toString('ascii',1,4),'PNG');
    assert.equal(png.readUInt32BE(16)/columns,png.readUInt32BE(20)/rows);
    assert.equal(png[25],6,'atlas RGBA');
  }
  t.mock.method(THREE.TextureLoader.prototype,'load',()=>new THREE.Texture({width:32,height:32}));
  const scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera();
  const fx=createPeinRikudoFx(scene,()=>.2);
  const source=new THREE.Vector3(), aim=new THREE.Vector3(1,0,0);
  fx.start(source,aim);
  fx.update(.18,source,camera,false);
  const actors=fx.root.children.filter(object=>object.isSprite);
  assert.equal(actors.length,6);
  const columns=actors.map(actor=>{const {offset,repeat}=actor.material.map;return Math.round(offset.x*6)-Number(repeat.x<0);});
  assert.deepEqual(columns,[0,1,2,3,4,5]);
  assert.ok(actors.every(actor=>actor.material.map.offset.y===.5 && actor.visible));
  for (const path of Object.keys(RIKUDO_PATHS)) fx.cast(path,source,3);
  fx.update(.02,source,camera,false);
  assert.ok(actors.every(actor=>actor.material.map.offset.y===0));
  assert.equal(fx.root.children.filter(object=>object.name.endsWith('-efeito')).length,6);
  fx.update(1,source,camera,true);
  assert.equal(fx.root.visible,false);
  assert.equal(fx.root.children.filter(object=>object.name.endsWith('-efeito')).length,0);
  fx.update(PEIN_RIKUDO.duration,source,camera,false);
  assert.equal(fx.root.visible,false);
  fx.dispose();
  assert.equal(scene.children.length,0);
});
