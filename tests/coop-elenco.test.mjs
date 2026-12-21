// 21/12/2026 — usuário: "veja porque não é possível selecionar todos os personagens que temos disponiveis para jogar no modo
// cooperativo... Deveria ele entender o que tem disponivel na conta... Só ta dando para escolher os 3 iniciais."
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { COOP_STATS } from '../server/coopHeroes.mjs';
import { createBattle, applyControls, tickBattle, starter } from '../server/coopBattle.mjs';
import { coopModule, COOP_TUNED } from '../scripts/gen-coop-heroes.mjs';
import { SEASON_ROSTER } from '../src/game/season.ts';

test('ficha do cooperativo para todo o elenco da temporada, em dia com os dados do jogo', () => {
  assert.equal(fs.readFileSync('server/coopHeroes.mjs', 'utf8').replace(/\r\n/g, '\n'), coopModule(), 'rode node scripts/gen-coop-heroes.mjs');
  assert.deepEqual(Object.keys(COOP_STATS).sort(), Object.keys(SEASON_ROSTER).sort());
  for (const [id, s] of Object.entries(COOP_STATS)) {
    assert.ok(starter(id), id);
    for (const k of ['hp', 'damage', 'range', 'cooldown', 'speed']) assert.ok(Number.isFinite(s[k]) && s[k] > 0, id + ' ' + k);
    assert.ok(s.cooldown >= .55 && s.cooldown <= .85 && s.range >= 3.8 && s.range <= 7, id + ' dentro das faixas');
  }
  for (const [id, s] of Object.entries(COOP_TUNED)) for (const k of Object.keys(s)) assert.equal(COOP_STATS[id][k], s[k], id + ' mantém a calibragem');
  assert.equal(starter('madara'), false, 'fora da temporada não entra');
  assert.equal(starter(undefined), false);
});

test('equipe só com personagens fora da Academia vence as três hordas', () => {
  const aim = (p, world) => {
    const near = world.enemies.map(e => ({ e, d: Math.hypot(p.x - e.x, p.z - e.z) })).sort((a, b) => a.d - b.d)[0];
    if (!near) return { x: -p.x, z: -p.z };
    const { e, d } = near, direction = d < 3.25 ? -1 : d > 4 ? 1 : 0;
    return { x: direction * (e.x - p.x) / Math.max(1, d), z: direction * (e.z - p.z) / Math.max(1, d), ultimate: d < 4.75, dash: d < 1.5 };
  };
  const state = createBattle(['hinata', 'kakashi', 'dosu'].map((hero, id) => ({ hero, id, name: hero })), () => .5);
  for (let frame = 0; frame < 2400 && state.phase === 'playing'; frame++) { for (const p of state.players) applyControls(state, p.id, aim(p, state)); tickBattle(state); }
  assert.equal(state.phase, 'victory');
});

test('a tela do cooperativo lista o que a conta pode jogar', () => {
  const page = fs.readFileSync('src/ui/CoopPage.tsx', 'utf8'), coop = fs.readFileSync('src/game/coop.ts', 'utf8');
  assert.ok(page.includes('const available=coopHeroes(isHeroPlayable).sort((a,b)=>teamOrder(a)-teamOrder(b));'), 'jogáveis da conta, por time');
  assert.ok(page.includes('{available.map(id=>'));
  assert.ok(coop.includes('Object.keys(SEASON_ROSTER).filter(id=>HERO_BY_ID[id]&&playable(id))'));
  assert.ok(!coop.includes("COOP_HEROES=['naruto','sasuke-academia','sakura-academia']"), 'sem a lista fixa de 3');
});
