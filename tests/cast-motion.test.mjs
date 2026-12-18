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
import { techniqueSheets } from '../src/game/techniqueSheets.ts';

installCanvasStub();
const { createPlayerMotion } = await load('/src/scene/playerMotion.ts');
const { createParticleFx } = await load('/src/scene/particleFx.ts');
const entries = JSON.parse(execFileSync(process.execPath, ['scripts/audit-cast-poses.mjs','--json']));

test('arremessos básicos percorrem os quadros do lançador e liberam a corrida', t=>{
  t.mock.method(THREE.TextureLoader.prototype,'load',path=>new THREE.Texture({width:416,height:208,path}));
  for(const {id,name,style} of entries.filter(e=>e.pose==='acao')){
    const motion=createPlayerMotion(new THREE.Scene(),new THREE.Sprite(new THREE.SpriteMaterial()),id,false,1,true);
    for(const rear of [false,true]){
      motion.attack(true,false,false,'punch',false,rear,.4,style,name);
      const frames=new Set();
      for(let n=0;n<19;n++){
        motion.update(.02,0,1,1,false,rear,false,1,0,false,false,0,0);
        const view=motion.debug();
        assert.ok(view.atlas,id+' '+name);
        frames.add(view.frame);
      }
      // A quarta coluna da folha do Asuma pertence à ultimate.
      assert.deepEqual([...frames],id==='asuma'?[0,1,2]:[0,1,2,3],id+' '+name);
      motion.update(.05,0,1,1,true,rear,false,1,0,false,false,0,0);
      assert.equal(motion.state(),'walk');
    }
    motion.dispose();
  }
});

test('o gesto respeita a versão, quatro fases, as duas vistas e o espelho de cada técnica', t=>{
  t.mock.method(THREE.TextureLoader.prototype,'load',path=>new THREE.Texture({width:416,height:208,path}));
  const poses=entries.filter(e=>['individual','reaproveitada'].includes(e.pose));
  assert.equal(new Set(poses.filter(e=>e.pose==='individual').map(e=>e.path)).size,96);
  assert.equal(poses.length,173);
  for(const {id,name,path,style} of poses){
    const hero=HEROES.find(h=>h.id===id);
    const sheet=techniqueSheets(hero.family,formAt(id).level).get(name);
    assert.equal(sheet.path,path);
    const image=decodePng('public'+path);
    assert.deepEqual([image.width,image.height],[416,208],path);
    const sprite=new THREE.Sprite(new THREE.SpriteMaterial());
    const motion=createPlayerMotion(new THREE.Scene(),sprite,id,false,1,true);
    for(const rear of [false,true]) for(const left of [false,true]){
      motion.attack(false,left,false,'punch',false,rear,.4,style,name);
      const seen=new Set();
      for(let n=0;n<19;n++){
        motion.update(.02,0,1,1,false,rear,left,1,0,false,false,0,0);
        const view=motion.debug();
        const spin=name==='Kaiten';
        const dive=id==='kiba-shippuden' && view.frame===2;
        const back=spin ? [rear,!rear,!rear,rear][view.frame] : dive ? !rear : rear;
        assert.equal(sprite.material.map.repeat.y,dive ? -.5 : .5,path);
        const mirror=spin ? [left,left,!left,!left][view.frame] : left;
        assert.deepEqual([view.atlas,view.row,view.flip],[path,Number(back),mirror],id+' '+name);
        assert.equal(sprite.center.x,left?1-sheet.pivot:sheet.pivot);
        seen.add(view.frame);
      }
      assert.deepEqual([...seen],[0,1,2,3],path);
      for(const frame of seen) assert.ok(!cellShape(image,104*frame,104*Number(rear),104,104).empty,path);
      motion.update(.005,0,1,1,true,rear,left,1,0,false,false,0,0);
      assert.equal(motion.state(),'walk');
      assert.ok(sprite.material.map.repeat.y>0,path);
      motion.update(.04,0,1,1,true,rear,left,1,0,false,false,0,0);
    }
    motion.dispose();
  }
});

test('encadear a atração e a esfera preserva o nome de cada golpe',t=>{
  t.mock.method(THREE.TextureLoader.prototype,'load',path=>new THREE.Texture({width:416,height:208,path}));
  const first=entries.find(e=>e.path?.endsWith('/pain-1-tenin-v1.png'));
  const next=entries.find(e=>e.id===first.id && e.name==='Chibaku Tensei' && e.pose==='individual');
  const motion=createPlayerMotion(new THREE.Scene(),new THREE.Sprite(new THREE.SpriteMaterial()),first.id,false,1,true);
  const hit=e=>motion.attack(false,false,false,undefined,false,false,.4,e.style,e.name);
  const tick=()=>motion.update(.02,0,1,1,false,false,false,1,0,false,false,0,0);
  hit(first);
  tick();
  hit(next);
  tick();
  assert.equal(motion.debug().atlas,first.path);
  for(let i=0;i<19;i++) tick();
  assert.equal(motion.debug().atlas,next.path);
  motion.dispose();
});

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
  const shared=entries.filter(e=>['acao','individual','reaproveitada'].includes(e.pose));
  assert.equal(new Set(shared.map(e=>e.name)).size,101);
  assert.equal(shared.length,275);
  const remaining=shared.filter(e=>e.pose==='acao');
  assert.deepEqual(remaining.reduce((counts,{name})=>{
    counts[name]=(counts[name]??0)+1;
    return counts;
  },{}),{'Kunai Tática':55,'Shuriken':47});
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
