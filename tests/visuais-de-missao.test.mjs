import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BIJUU, altarBijuu, JUUBI_EVENT_ART } from '../src/game/bijuu.ts';
import { SEXY_JUTSU, techniqueCloneCount } from '../src/game/cloneTechniques.ts';
import { canCharm, isCharmed } from '../src/game/statusRules.ts';
import { calculateStats } from '../src/game/progression.ts';
import { POWERLEVEL_ATTRIBUTES, applyPowerlevel, readPowerlevel, rollPowerlevel } from '../src/game/powerlevel.ts';

test('círculos usam as nove Bijū e repetem a escolha da mesma missão e zona', () => {
  const zone = (seed, zone) => Array.from({length:8},(_,i)=>altarBijuu(seed,zone,i).id);
  assert.deepEqual(zone(432,1),zone(432,1));
  assert.notDeepEqual(zone(432,1),zone(432,2));
  const seen=new Set(Array.from({length:50},(_,i)=>zone(i,1)).flat());
  assert.deepEqual([...seen].sort(), BIJUU.map(b=>b.id).sort());
  assert.ok(!seen.has(JUUBI_EVENT_ART.id));
  const art=readFileSync('public'+JUUBI_EVENT_ART.sheet);
  assert.equal(art.readUInt32BE(16)/JUUBI_EVENT_ART.columns,art.readUInt32BE(20)/JUUBI_EVENT_ART.rows);
});

test('dano de clone pode encantar e a quantidade aplica bônus inteiro mais chance fracionária', () => {
  assert.equal(techniqueCloneCount(1,0,()=>0),1);
  assert.equal(techniqueCloneCount(3,1.6,()=>.5),5);
  assert.equal(techniqueCloneCount(3,1.6,()=>.9),4);
  assert.equal(techniqueCloneCount(99,0),12);
  assert.ok(canCharm({megaElite:true}));
  assert.ok(!canCharm({bijuu:true})&&!canCharm({totem:true}));
  assert.ok(isCharmed({control:'Encantar',controlTime:.01}));
  assert.ok(!isCharmed({control:'Encantar',controlTime:0}));
  const art=readFileSync('public'+SEXY_JUTSU.runSheet);
  assert.equal(art.readUInt32BE(16),2*art.readUInt32BE(20));
  assert.equal(readFileSync('public'+SEXY_JUTSU.icon).toString('ascii',1,4),'PNG');
});

test('treino após esgotar as ofertas exclui movimento e preserva as outras fontes', () => {
  const stats=calculateStats('naruto',22,{},{},0,{Agilidade:2});
  assert.ok(!('moveSpeed' in POWERLEVEL_ATTRIBUTES));
  const attrs=new Set(Array.from({length:100},(_,i)=>rollPowerlevel(stats,()=>i/100)));
  assert.ok(attrs.has('damage')&&!attrs.has('moveSpeed'));
  const saved=readPowerlevel({moveSpeed:27,damage:4});
  assert.deepEqual(saved,{damage:4});
  const trained=applyPowerlevel(stats,saved);
  assert.equal(trained.moveSpeed,stats.moveSpeed);
  assert.ok(trained.damage>stats.damage);
});
