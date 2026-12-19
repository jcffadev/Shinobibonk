// Rodada 97: Treinamento do Hagoromo — chaves, raridade, hordas, ferramentas do Sábio, troca e ligação na partida (sem navegador).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  HAGOROMO, HAGOROMO_WAVES, SAGE_TOOLS, TOOL_BY_ID, addHagoromoKills, chooseTool, createHagoromo, hagoromoRecharges, nextHagoromoStage,
  rollHagoromoRarity, rollToolOffers, toolBonuses, waveSpots, HAGOROMO_DOUBLE, rollHagoromoLoot, strengthenHagoromoBoss,
} from '../src/game/hagoromoTraining.ts';

const seeded = (seed = 1) => () => (seed = seed * 48271 % 2147483647) / 2147483647;

test('1 chave a cada 500 abates, até 3; abates do evento e sem recarga não contam', () => {
  const s = createHagoromo();
  addHagoromoKills(s, 499, { inEvent: false, recharge: true }); assert.equal(s.keys, 0);
  addHagoromoKills(s, 1, { inEvent: false, recharge: true }); assert.equal(s.keys, 1);
  addHagoromoKills(s, 400, { inEvent: true, recharge: true }); assert.equal(s.progress, 0, 'hordas do evento não recarregam');
  addHagoromoKills(s, 400, { inEvent: false, recharge: false }); assert.equal(s.progress, 0, 'sem recarga depois do chefe');
  addHagoromoKills(s, 5000, { inEvent: false, recharge: true }); assert.equal(s.keys, HAGOROMO.maxKeys, 'acumula até 3');
  assert.equal(hagoromoRecharges('classico', true), false); assert.equal(hagoromoRecharges('classico', false), true);
  assert.equal(hagoromoRecharges('sobrevivencia', true), true, 'na Sobrevivência sempre recarrega');
});

test('raridades e hordas pedidas pelo usuário', () => {
  assert.deepEqual(Object.fromEntries(Object.entries(HAGOROMO_WAVES).map(([r, w]) => [r, [w.waves, w.perWave]])),
    { Comum: [3, 50], Incomum: [4, 100], Raro: [5, 150], 'Épico': [6, 200], 'Lendário': [7, 400] });
  const rng = seeded(7), seen = new Set();
  for (let i = 0; i < 2000; i++) seen.add(rollHagoromoRarity(rng));
  assert.equal(seen.size, 5, 'todas as raridades podem sair');
  const spots = waveSpots(10, 10, 50, seeded(3));
  assert.equal(spots.length, 50);
  for (const p of spots) { const d = Math.hypot(p.x - 10, p.z - 10); assert.ok(d >= HAGOROMO.waveRing[0] - 1e-9 && d <= HAGOROMO.waveRing[1] + 1e-9, 'horda em volta do jogador'); }
});

test('em cada raridade, a próxima horda e o chefe só vêm depois do último inimigo', () => {
  for (const [rarity, { waves }] of Object.entries(HAGOROMO_WAVES)) {
    for(let wave=0;wave<waves;wave++) assert.equal(nextHagoromoStage(rarity, wave, false, false), 'wave');
    assert.equal(nextHagoromoStage(rarity, waves, true, false), 'wait');
    assert.equal(nextHagoromoStage(rarity, waves, false, false), 'boss');
    assert.equal(nextHagoromoStage(rarity, waves, true, true), 'wait');
    assert.equal(nextHagoromoStage(rarity, waves, false, true), 'reward');
  }
});

test('ferramentas do Sábio: 9 com subefeito (2·2·2·2·1) + 5 de atributo por raridade (26/11/2026)', () => {
  // "Criar mais recompensas do Hagoromo, pelo menos mais 5 itens de cada raridade".
  assert.equal(SAGE_TOOLS.length, 34);
  const special = SAGE_TOOLS.filter(t => t.effect !== 'passive'), passive = SAGE_TOOLS.filter(t => t.effect === 'passive');
  const count = (list, r) => list.filter(t => t.rarity === r).length, rarities = ['Comum', 'Incomum', 'Raro', 'Épico', 'Lendário'];
  assert.deepEqual(rarities.map(r => count(special, r)), [2, 2, 2, 2, 1]);
  assert.deepEqual(rarities.map(r => count(passive, r)), [5, 5, 5, 5, 5]);
  for (const t of SAGE_TOOLS) { assert.ok(Object.keys(t.bonus).length && t.stat && t.detail && t.effect && t.icon, t.name); }
  assert.equal(new Set(SAGE_TOOLS.map(t => t.id)).size, 34, 'ids únicos');
  assert.equal(new Set(SAGE_TOOLS.map(t => t.name)).size, 34, 'nomes únicos');
  assert.equal(new Set(special.map(t => t.effect)).size, 9, 'subefeitos diferentes');
  assert.deepEqual(toolBonuses(['benihisago', 'shichiseiken']), { gold: .15, exp: .1, damage: .25 });
});

test('recompensa: 3 opções que o jogador não tem; máximo 3 com troca ("Manter?")', () => {
  const offers = rollToolOffers(['amuleto', 'espada'], 'Raro', seeded(5));
  assert.equal(offers.length, 3); assert.ok(offers.every(t => !['amuleto', 'espada'].includes(t.id)));
  assert.equal(new Set(offers.map(t => t.id)).size, 3);
  assert.deepEqual(chooseTool([], 'kohaku'), ['kohaku'], 'com menos de 3, entra');
  const full = ['amuleto', 'espada', 'kohaku'];
  assert.deepEqual(chooseTool(full, 'shichiseiken'), full, 'com 3 e sem escolher qual sai, a nova é dispensada');
  assert.deepEqual(chooseTool(full, 'shichiseiken', 'shichiseiken'), full, 'clicar na nova dispensa');
  assert.deepEqual(chooseTool(full, 'shichiseiken', 'espada'), ['amuleto', 'shichiseiken', 'kohaku'], 'clicar numa que já tem troca');
  assert.equal(rollToolOffers(SAGE_TOOLS.map(t => t.id), 'Comum').length, 0, 'com todas, nada a oferecer');
});

test('a partida liga o evento: tecla C, clareira, hordas, Mega Elite, recompensa, recarga e HUD', () => {
  const canvas = fs.readFileSync(new URL('../src/scene/GameCanvas.tsx', import.meta.url), 'utf8');
  const main = fs.readFileSync(new URL('../src/main.tsx', import.meta.url), 'utf8');
  const settings = fs.readFileSync(new URL('../src/game/settings.ts', import.meta.url), 'utf8');
  for (const wired of [
    "if(key==='c')activateHagoromo();",
    "addHagoromoKills(hagoromo, 1, { inEvent: !!hagoromoEvent, recharge: hagoromoRecharges('classico', hagoromoBossDown) })",
    'if(!sealing&&!hagoromoEvent){elapsed+=dt;',
    'if(hagoromoEvent&&!enemy.hagoromo)continue;',
    'waveSpots(HAGOROMO_ARENA.x,HAGOROMO_ARENA.z,count)',
    'outsideEnemies:enemyList.splice(0),outsideDrops:drops',
    'drops=hagoromoGround;',
    // 02/12/2026: E recolhe o item perto e, com itens no chão, pede E de novo para sair.
    'if(close){collectPickup(close);return;}if(loot.length&&!hagoromoEvent.leaveArmed){',
    'finishHagoromo();}return;}',
    'stage:hagoromoStage()',
    'm.arrivalGuard=1;',
    'enemy.boss?.arrival!==undefined',
    "events.filter(mapEventAvailable)",
    "event.active&&event.uses===0",
    'if(enemy.guardian){hagoromoBossDown=true;',
    'scheduleWeather();hagoromoBossDown=false;',
    'if(enemy.megaElite&&!enemy.guardian&&!enemy.hagoromo&&',
    // 02/12/2026: a repetida aparece como "Já tem · sobe para Nv. N".
    'choiceLevel=-11;choiceData=offers.map(tool=>hagoromo.tools.includes(tool.id)?toolCard(tool,',
    'pendingTool=id;choiceLevel=-12;',
    'Object.entries(toolBonuses(hagoromo.tools,hagoromo.levels))',
    'if(!ally)toolHitHooks(enemy,damage,crit.tier>0);',
  ]) assert.ok(canvas.includes(wired), wired);
  assert.ok(settings.includes("hagoromo: 'c'"), 'tecla C remapeável');
  assert.ok(main.includes('<HagoromoButton') && main.includes('<SageToolSlots'), 'botão e vagas na HUD');
  assert.ok(main.includes("world.choice.level===-11?'TREINAMENTO DO HAGOROMO'"));
  const hud = fs.readFileSync(new URL('../src/ui/HagoromoButton.tsx', import.meta.url), 'utf8');
  assert.ok(hud.includes('<b>{keys}/{HAGOROMO.maxKeys}</b>'));
  assert.ok(hud.includes('/assets/hagoromo-portrait-v1.png'));
  assert.ok(main.includes('<HagoromoStatus stage={world.hagoromo.stage}'));
  assert.match(canvas, /instanceArenas\.update\(animClock,hagoromoPhase\(\),dt,hiddenEffects\)/);
});

test('clareira do treinamento plana em todos os mapas e longe da água e do começo', async () => {
  const { load } = await import('./helpers/load.mjs');
  const { groundHeight, HAGOROMO_ARENA } = await load('/src/scene/terrainArt.ts');
  const { waterDistance } = await load('/src/scene/water.ts');
  for (const map of ['folha', 'areia', 'pedra', 'nevoa']) {
    for (const [dx, dz] of [[0, 0], [10, 0], [0, -10], [-9, 9]]) assert.ok(Math.abs(groundHeight(map, HAGOROMO_ARENA.x + dx, HAGOROMO_ARENA.z + dz)) < .02, map + ' plana');
    assert.ok(waterDistance(map, HAGOROMO_ARENA.x, HAGOROMO_ARENA.z).outside > HAGOROMO.arenaRadius, map + ' longe da água');
  }
  assert.ok(Math.hypot(HAGOROMO_ARENA.x, HAGOROMO_ARENA.z) > 40, 'longe do começo');
  assert.ok(TOOL_BY_ID.shichiseiken.rarity === 'Lendário');
});

test('Treinamento do Hagoromo: a horda continua animada com o relógio da missão parado (25/11)', async () => {
  const canvas = (await import('node:fs')).readFileSync(new URL('../src/scene/GameCanvas.tsx', import.meta.url), 'utf8');
  assert.ok(canvas.includes('if(!sealing&&!hagoromoEvent){elapsed+=dt;'), 'o relógio da missão para no treinamento');
  assert.ok(canvas.includes('      animClock+=dt;\n') || canvas.includes('      animClock+=dt;\r\n'), 'relógio de animação sempre anda');
  assert.ok(canvas.includes(':movingEnemy?Math.floor(animClock*10+sprite.id%4)%4:1;'), 'caminhada da horda usa o relógio de animação');
  assert.ok(!/Math\.floor\(elapsed\*\d+[^)]*\)%4/.test(canvas), 'nenhum quadro de animação preso ao elapsed');
});

test('C sorteia a raridade e entrega 1/1/2/3/4 itens; três chaves no X entregam seis após dois chefes', () => {
  const expected = [['Comum',1], ['Incomum',1], ['Raro',2], ['Épico',3], ['Lendário',4]];
  const rng = seeded(16);
  for (const [rarity, count] of expected) {
    const loot = rollHagoromoLoot(rarity, false, [], {}, rng);
    assert.equal(loot.length, count);
    assert.ok(loot.every(item => item.rarity === rarity));
    const double = rollHagoromoLoot(rarity, true, [], {}, rng);
    assert.equal(double.length, 6);
    assert.ok(double.every(item => item.rarity === rarity));
  }
  const starter = rollHagoromoLoot('Lendário', false, [], {}, seeded(19))[0];
  assert.equal(rollHagoromoLoot('Lendário', false, [starter], {}, rng)[0], starter);
  assert.ok(!rollHagoromoLoot('Lendário', false, [starter], {[starter.name]: starter.max}, rng).includes(starter));
  assert.equal(HAGOROMO_DOUBLE.keys, 3);
  assert.equal(HAGOROMO_DOUBLE.bosses, 2);
  assert.equal(nextHagoromoStage('Lendário', 0, false, false, true), 'boss');
  assert.equal(nextHagoromoStage('Lendário', 0, true, true, true), 'wait');
  assert.equal(nextHagoromoStage('Lendário', 0, false, true, true), 'reward');
  const boss = {hp:1000, maxHp:1000, speed:2, defense:.4, dmgMult:1.5, bossDamageScale:2};
  strengthenHagoromoBoss(boss);
  assert.deepEqual({...boss,dmgMult:+boss.dmgMult.toFixed(3)}, {
    hp:1300, maxHp:1300, speed:2.6, defense:.52, dmgMult:1.95, bossDamageScale:2.6, bossAttackRate:1.3,
  });
  const canvas=fs.readFileSync('src/scene/GameCanvas.tsx','utf8');
  assert.match(canvas,/if\(key==='c'\)activateHagoromo\(\);if\(key==='x'/);
  assert.match(canvas,/const rarity=rollHagoromoRarity/);
  assert.match(canvas,/hagoromo.keys-=cost/);
  assert.match(canvas,/enemyList.some\(e=>e.hagoromo\),hagoromoEvent.bossStarted/);
  assert.match(canvas,/spawnPickup\('sageLoot'/);
  assert.match(canvas,/hagoromoEncounter:saveHagoromoEncounter\(\)/);
  assert.match(canvas,/restoreHagoromoEncounter\(s.hagoromoEncounter\)/);
  assert.match(canvas,/for\(const name of s.hagoromoLoot\)grantItem\(name\)/);
});

test('Hagoromo: relíquia escolhida na sala, E recolhe os itens, X com hordas e chefes que se soltam do controle (02/12/2026)', async () => {
  // Usuário: "ao selecionar a relíquia ninja, eestá tirando a gente do mapa, sem pegar os pergaminhos no chão. Também quando apertarmos X,
  // não esta nascendo monstros para matar, só os 2 bosses. E os 2 bosses estão tomando dano parado sem atacar até uns 20% de hp."
  const canvas = fs.readFileSync(new URL('../src/scene/GameCanvas.tsx', import.meta.url), 'utf8');
  assert.ok(canvas.includes("offerHagoromoTools(rarity);saveRun();"), 'a escolha de relíquia entra no save');
  const finish = canvas.slice(canvas.indexOf('function finishHagoromo(){'), canvas.indexOf('function offerHagoromoTools('));
  assert.ok(!finish.includes('choiceLevel=-11'), 'sair não abre mais a escolha');
  assert.ok(canvas.includes("' · recolha os itens e aperte E para voltar'"), 'escolher a relíquia não tira da sala');
  assert.match(canvas, /\/\/ 02\/12: o desafio duplo \(X\) também tem as hordas antes dos dois chefes\.\r?\n\s*spawnHagoromoWave\(\);/, 'X começa com horda');
  assert.ok(canvas.includes('enemyList.some(e=>e.hagoromo),hagoromoEvent.bossStarted,false);'), 'X passa pelas hordas antes dos chefes');
  assert.ok(canvas.includes('total:HAGOROMO_WAVES[event.rarity].waves,'));
  const { BOSS_CC, bossControlBreak } = await import('../src/game/bossRage.ts');
  const st = { chain: 0, immune: 0 };
  let freed = false, t = 0;
  while (t < 1.4) { assert.equal(bossControlBreak(st, .1, true), false); t += .1; }
  for (let i = 0; i < 3 && !freed; i++) freed = bossControlBreak(st, .1, true);
  assert.ok(freed, 'solta depois de ' + BOSS_CC.chain + ' s presos');
  assert.equal(bossControlBreak(st, .1, true), true, 'imune logo depois');
  for (let i = 0; i < 31; i++) bossControlBreak(st, .1, false);
  assert.equal(st.immune, 0); assert.equal(bossControlBreak(st, .1, true), false, 'volta a poder ser controlado');
  assert.ok(canvas.includes("if((enemy.megaElite||enemy.guardian)&&!enemy.bijuu&&bossControlBreak(enemy.cc??={chain:0,immune:0},dt,(enemy.controlTime??0)>0&&enemy.control!=='Lentidão'))enemy.controlTime=0;"));
});

test('relíquia repetida sobe o nível da que já tem e dá buff maior (02/12/2026)', async () => {
  // Usuário: "Relíquias do Hagoromo, se tirarmos 2 relíquias iguais, uma que já temos e outra que veio novamente na roleta, conseguimos upar o level da que temos, as duas se unem dando um buff maior."
  const { TOOL_LEVEL, toolLevelMult, toolLevelOf, levelUpTool, scaledPassive } = await import('../src/game/hagoromoTraining.ts');
  assert.deepEqual({ ...TOOL_LEVEL }, { max: 5, step: .5 });
  assert.deepEqual([1, 2, 3, 4, 5].map(toolLevelMult), [1, 1.5, 2, 2.5, 3]);
  const state = createHagoromo(); state.tools = ['shichiseiken'];
  assert.equal(levelUpTool(state, 'shichiseiken'), 2);
  assert.deepEqual(toolBonuses(state.tools, state.levels), { damage: .25 * 1.5 }, 'bônus ×1,5 no Nv. 2');
  for (let i = 0; i < 9; i++) levelUpTool(state, 'shichiseiken');
  assert.equal(toolLevelOf(state.levels, 'shichiseiken'), 5, 'para no máximo');
  const owned = ['amuleto', 'espada', 'kohaku'];
  const seen = new Set();
  for (let i = 0; i < 300; i++) for (const t of rollToolOffers(owned, 'Raro', Math.random, 3, 0, {})) seen.add(t.id);
  assert.ok(owned.some(id => seen.has(id)), 'as que já tem podem voltar na roleta');
  const maxed = Object.fromEntries(owned.map(id => [id, 5]));
  for (let i = 0; i < 300; i++) assert.ok(rollToolOffers(owned, 'Raro', Math.random, 3, 0, maxed).every(t => !owned.includes(t.id)), 'no máximo não voltam');
  assert.ok(rollToolOffers(owned, 'Raro', seeded(3)).every(t => !owned.includes(t.id)), 'sem níveis, regra antiga');
  const p = SAGE_TOOLS.find(t => t.id === 'etiqueta').passive;
  assert.equal(scaledPassive(p, 3).power, p.power * 2, 'passiva mais forte');
  const canvas = fs.readFileSync(new URL('../src/scene/GameCanvas.tsx', import.meta.url), 'utf8');
  assert.ok(canvas.includes("if(hagoromo.tools.includes(id)){const lv=levelUpTool(hagoromo,id);"), 'escolher a repetida sobe o nível');
  assert.ok(canvas.includes('Object.entries(toolBonuses(hagoromo.tools,hagoromo.levels))') && canvas.includes('p=scaledPassive(tool?.passive,toolLevelOf(hagoromo.levels,id));'));
  assert.ok(canvas.includes("levels:{...(hagoromo.levels??{})}}") && canvas.includes('hagoromo.levels={...(s.hagoromo.levels??{})};'), 'salvo na partida');
});
