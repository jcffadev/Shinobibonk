import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import * as THREE from 'three';
import { installCanvasStub, load } from './helpers/load.mjs';
import { decodePng, cellShape } from '../scripts/audit-walk-sheets.mjs';
import { HEROES } from '../src/game/heroes.ts';
import { formAt } from '../src/game/evolution.ts';
import { playerUltimateGesture } from '../src/game/directionalArt.ts';
import { castFrameAt, ultimateCenter } from '../src/game/castMotion.ts';

installCanvasStub();
const { createPlayerMotion } = await load('/src/scene/playerMotion.ts');
const { createParticleFx } = await load('/src/scene/particleFx.ts');
const entries = JSON.parse(execFileSync(process.execPath, ['scripts/audit-cast-poses.mjs','--json']));

test('nove Ultimates mostram quatro fases de cada lado, voltam à corrida e preservam o pivô', t => {
  t.mock.method(THREE.TextureLoader.prototype,'load',path=>new THREE.Texture({width:416,height:208,path}));
  const specials = entries.filter(e=>e.pose==='ultimate');
  assert.equal(new Set(specials.map(e=>e.path)).size,9);
  assert.ok(!entries.some(e=>e.special && e.pose==='acao'));
  for(const {id,path,name} of specials){
    const {family}=HEROES.find(h=>h.id===id);
    const level=formAt(id).level;
    const image=decodePng('public'+path);
    assert.deepEqual([image.width,image.height],[416,208]);
    const sprite=new THREE.Sprite(new THREE.SpriteMaterial());
    const motion=createPlayerMotion(new THREE.Scene(),sprite,id,false,1,true);
    for(const rear of [false,true]) for(const left of [false,true]){
      motion.attack(false,left,true,undefined,playerUltimateGesture(family,level,name),rear,.4);
      for(let frame=0;frame<4;frame++){
        motion.update(frame ? .1 : .05,0,1,1,false,rear,left,1,0,false,false,0,0);
        const view=motion.debug();
        assert.deepEqual([view.atlas,view.frame,view.row,view.flip],[path,frame,Number(rear),left],id);
        assert.ok(!cellShape(image,104*frame,104*Number(rear),104,104).empty,id);
        const center=ultimateCenter(family,level);
        assert.equal(sprite.center.x,left?1-center:center);
      }
      motion.update(.01,0,1,1,true,rear,left,1,0,false,false,0,0);
      assert.equal(motion.state(),'walk');
      assert.equal(sprite.center.x,.5);
    }
    motion.dispose();
  }
});

test('as 275 ações de kit têm ritmo, partículas limitadas e respeitam o modo sem efeitos',()=>{
  const shared=entries.filter(e=>e.pose==='acao');
  assert.equal(shared.length,275);
  const fx=createParticleFx(new THREE.Scene(),()=>0);
  const origin=new THREE.Vector3(0,1,0),dir=new THREE.Vector3(1,0,0);
  for(const {id,name,style} of shared){
    assert.ok(style,id+' '+name);
    const technique=HEROES.find(h=>h.id===id).techniques.find(t=>t.name===name);
    const phases=Array.from({length:100},(_,i)=>castFrameAt(i/100,style));
    assert.deepEqual([...new Set(phases)],[0,1,2,3]);
    fx.setHidden(false);
    const before=fx.stats().emitted;
    fx.gesture(style,technique,origin,dir,.12);
    const after=fx.stats().emitted;
    assert.ok(after>before && after-before<=7,name);
    fx.setHidden(true);
    fx.gesture(style,technique,origin,dir,0);
    assert.equal(fx.stats().emitted,after);
  }
  fx.dispose();
});
