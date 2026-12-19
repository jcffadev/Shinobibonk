// Nome inteiro no HUD, XP +10% a cada 100 níveis e menos monstros acumulando (26/11/2026). Sem navegador.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import {load} from './helpers/load.mjs';
const { XP_CENTURY, xpCenturyScale, xpToLevelUp, HORDE_CAP_SCALE, difficultyAt, ENEMY_SCALING, MISSION_TIER, spawnBudgetFor, ZONE_DIFFICULTY, zoneThreat } = await import('../src/game/progression.ts');

test('nome do personagem no HUD quebra em duas linhas em vez de ser cortado', () => {
  // "Os nomes dos personagens do lado superior esquerdo, não estão aparecendo as vezes, o HUD está minimizando o nome".
  const main = fs.readFileSync('src/main.tsx', 'utf8'), css = fs.readFileSync('src/ninja-theme.css', 'utf8');
  assert.match(main, /<b data-len=\{hero\.name\.length>18\?'long':undefined\}>🥷 \{hero\.name\}<\/b>/);
  assert.match(css, /\.game-shell \.game-level>b\{white-space:normal;overflow:visible;text-overflow:clip;overflow-wrap:anywhere\}/);
  assert.match(css, /\.game-shell \.game-level>b\[data-len="long"\]\{font-size:12\.5px\}/);
});

test('XP pedido sobe 10% a cada 100 níveis, acumulando', () => {
  // "aumentar a tabela de XP a cada 100 levels para não estacar tanto exp assim, colocar cerca de 10% mais exp".
  assert.deepEqual(XP_CENTURY, { every: 100, growth: 1.1 });
  assert.equal(xpCenturyScale(99), 1); assert.equal(xpCenturyScale(100), 1.1);
  assert.ok(Math.abs(xpCenturyScale(250) - 1.21) < 1e-12);
  assert.equal(xpToLevelUp(1), 30);
  // Do Nv 99 para o 100 o salto inclui os +10%.
  assert.ok(xpToLevelUp(100) / xpToLevelUp(99) > 1.1);
});

test('20% menos monstros vivos fora do Final Swarm; teto do Final Swarm igual', () => {
  // "Diminuir um pouco o acumulo de monstros durante a partida esta nascendo monstros demais".
  assert.equal(HORDE_CAP_SCALE, .8);
  const S = ENEMY_SCALING, tier = MISSION_TIER.Genin;
  const raw = Math.floor((S.capBase + S.capLinear * 10 + S.capQuad * 100) * (.85 + tier * .15));
  assert.equal(difficultyAt('Genin', 600).cap, Math.floor(raw * .8));
  assert.equal(difficultyAt('Kage', 600 + 600, 1, 600).cap, 1600, 'Final Swarm continua chegando a 1.600');
});

test('HUD conta todos os vivos e distingue os que estão no enquadramento, mesmo com FPS desligado', async () => {
  const { countEnemiesInView } = await load('/src/scene/enemyRenderer.ts');
  const camera = new THREE.OrthographicCamera(-4, 4, 4, -4, .1, 20);
  camera.position.z = 10;
  camera.updateMatrixWorld(true);
  const frustum = new THREE.Frustum().setFromProjectionMatrix(camera.projectionMatrix.clone().multiply(camera.matrixWorldInverse));
  const enemy = (x, z, visible = true) => {
    const sprite = new THREE.Sprite();
    sprite.position.set(x, 0, z);
    sprite.visible = visible;
    return { sprite };
  };
  const live = [enemy(1, 0), enemy(4.3, 0), enemy(12, 3), enemy(0, 1, false)];
  assert.equal(countEnemiesInView(live, frustum, new THREE.Vector3()), 2, 'parte de um sprite ainda está no quadro');
  assert.equal(countEnemiesInView(live, frustum, new THREE.Vector3(), 3.2), 1, 'névoa restringe os visíveis');
  const main = fs.readFileSync('src/main.tsx', 'utf8');
  const canvas = fs.readFileSync('src/scene/GameCanvas.tsx', 'utf8');
  assert.match(canvas, /enemyCount:enemyList\.length,visibleEnemyCount:countEnemiesInView/);
  assert.match(main, /settings\.showFps&&<>{world\.fps} FPS <i\/><\/>}Zona {world\.zone}/);
});

test('o portal reinicia o respawn e as zonas 2 e 3 repovoam com os bônus da missão', () => {
  const canvas = fs.readFileSync('src/scene/GameCanvas.tsx', 'utf8');
  const portal = canvas.slice(canvas.indexOf('function enterPortal()'), canvas.indexOf('let portalWarnedAt'));
  assert.match(portal, /clearZone\(\);zoneStart=elapsed/);
  assert.match(portal, /zone\+\+;[\s\S]*?spawnTimer=1;spawnBudget=0/);
  const dt = 1 / 60;
  function afterPortal(rank, zone, bonus) {
    const last = 360 * (zone - 1);
    let budget = 0, alive = 0;
    for (let f = 60; f <= 3600; f++) {
      const elapsed = last + f * dt;
      const threat = zoneThreat(rank, elapsed - last, ZONE_DIFFICULTY[zone], 0, bonus, undefined, zone);
      budget = spawnBudgetFor(budget, dt, threat.spawnInterval, alive, threat.cap, false, 40, 2);
      const made = Math.min(Math.floor(budget), threat.cap - alive);
      alive += made;
      budget = alive >= threat.cap ? Math.min(budget - made, 1) : budget - made;
    }
    return alive;
  }
  for (const rank of Object.keys(MISSION_TIER)) {
    for (const zone of [2, 3]) {
      const base = afterPortal(rank, zone, 0);
      assert.ok(base > 0, rank + ' zona ' + zone);
      assert.equal(base, afterPortal(rank, 1, 0));
      assert.ok(afterPortal(rank, zone, .60) > base);
    }
  }
});

test('banimento vale só para técnicas e pílulas, inclusive em missões retomadas', () => {
  const canvas = fs.readFileSync('src/scene/GameCanvas.tsx', 'utf8');
  const main = fs.readFileSync('src/main.tsx', 'utf8');
  assert.match(canvas, /action==='ban'\)\{if\(!choiceData.some\(c=>c.kind==='skill'\|\|c.kind==='pill'/);
  assert.match(canvas, /if\(banning\)\{if\(offer.kind!=='skill'&&offer.kind!=='pill'\)/);
  assert.match(canvas, /for\(const b of s.banned\)if\(!ITEM_BY_NAME\[currentItemName\(b\)\]\)banned.add\(b\)/);
  assert.match(main, /cards.some\(card=>card.kind==='skill'\|\|card.kind==='pill'\)&&<button/);
});

test('Guardião ativo e escolha de saque sobrevivem ao save, e o portal recebe E mesmo sobre um pergaminho', () => {
  const canvas = fs.readFileSync('src/scene/GameCanvas.tsx', 'utf8');
  assert.match(canvas,/guardian:saveGuardian\(\)/);
  assert.match(canvas,/else if\(!arena&&camp\?\.guardian\)restoreGuardian\(camp.guardian\)/);
  assert.match(canvas,/rewardChoice:choiceLevel===0\?choiceData\?\?undefined:undefined/);
  assert.match(canvas,/choiceLevel=0;\s*choiceData=s.rewardChoice/);
  const interact = canvas.slice(canvas.indexOf('function interact()'),canvas.indexOf('function interact()')+5000);
  assert.match(interact,/if\(!paidScroll&&portal&&Math.hypot\(portal.x-player.position.x,portal.z-player.position.z\)<2.2\)/);
  assert.ok(interact.indexOf('enterPortal();')<interact.indexOf('if(bestPickup)'));
});

test('Sorte aumenta mais as qualidades altas de técnicas e pílulas do que o sorteio de itens', async () => {
  const { trainingRarityWeights, rollRarityTier } = await import('../src/game/combat.ts');
  const { luckRarityWeights } = await import('../src/game/catalog.ts');
  const probability = (weights,start) => weights.slice(start).reduce((a,b)=>a+b,0)/weights.reduce((a,b)=>a+b,0);
  for (const luck of [0, 15, 30, 50, 100, 300]) {
    const previous = luckRarityWeights(luck), current = trainingRarityWeights(luck);
    assert.ok(probability(current,2)>probability(previous,2));
    assert.ok(probability(current,4)>probability(previous,4));
    assert.ok(probability(current,2)-probability(previous,2)<.1,'reforço moderado');
  }
  assert.ok(probability(trainingRarityWeights(50),2)>probability(trainingRarityWeights(15),2));
  assert.equal(rollRarityTier(25,()=>0),0);
  assert.equal(rollRarityTier(25,()=>.999999),4);
});
