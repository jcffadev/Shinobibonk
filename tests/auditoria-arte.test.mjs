
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import * as THREE from 'three';
import { installCanvasStub, load } from './helpers/load.mjs';
import { decodePng } from '../scripts/audit-walk-sheets.mjs';

const { ACADEMY, HEROES, ultimateBase } = await load('/src/game/heroes.ts');
const { BIJUU, BIJUU_BOMB } = await load('/src/game/bijuu.ts');
const { FUSION_RECIPES } = await load('/src/game/techniqueMerge.ts');
const { ITEMS } = await load('/src/game/catalog.ts');
const { PILLS } = await load('/src/game/pills.ts');
const { SAGE_TOOLS } = await load('/src/game/hagoromoTraining.ts');
const { itemArt, pillArt } = await load('/src/game/inventoryArt.ts');
const { SkillIcon } = await load('/src/ui/SkillIcon.tsx');
const FX = await load('/src/scene/techniqueEffects.ts');
const { createBijuuImpact, bossRingInner } = await load('/src/scene/bijuuImpact.ts');

const skills = new Map([
  ...HEROES.flatMap(hero => hero.techniques.map(technique => [technique.name, [technique, hero.id]])),
  ...ACADEMY.map(technique => [technique.name, [technique, 'naruto']]),
]);
const sources = [
  ...skills.values(),
  ...HEROES.map(hero => [{ ...ultimateBase(hero), name: hero.ultimate, setup: undefined, ultimate: true }, hero.id]),
  ...BIJUU.flatMap(beast => beast.attacks.map(technique => [technique, beast.id])),
  [BIJUU_BOMB, 'kurama'],
  ...FUSION_RECIPES.map(recipe => [{
    ...recipe, name: 'Fusão · ' + recipe.name, element: recipe.element ?? recipe.natures?.[0] ?? 'Neutro',
    range: 5, power: 2, cooldown: 2, unlockLevel: 1,
  }, 'naruto']),
];
const assetsFrom = html => [...html.matchAll(/url\(['"]?([^'")]+)['"]?\)/g)].map(match => match[1]);

test('o catálogo renderiza ícones de habilidades, ultimates, fusões, bijū, itens e pílulas', () => {
  assert.ok(sources.length >= 382);
  for (const [technique, heroId] of sources) {
    const html = renderToStaticMarkup(createElement(SkillIcon, { name: technique.name, heroId }));
    assert.match(html, /role="img"/, technique.name);
    assert.doesNotMatch(html, /empty-skill-art/, technique.name);
    for (const asset of assetsFrom(html)) assert.ok(existsSync('public' + asset), technique.name + ' · ' + asset);
  }
  for (const [item, art] of [...ITEMS.map(item => [item, itemArt(item.id)]), ...PILLS.map(pill => [pill, pillArt[pill.id]])]) {
    const assets = assetsFrom(art?.backgroundImage ?? '');
    assert.ok(assets.length, item.name);
    for (const asset of assets) assert.ok(existsSync('public' + asset), item.name + ' · ' + asset);
  }
  assert.ok(SAGE_TOOLS.every(tool => tool.icon?.trim()));
  const atlas = decodePng('public/assets/inventory/tecnicas-revisadas-v1.png');
  assert.deepEqual([atlas.width, atlas.height], [768, 768]);
  for (let i = 0; i < 16; i++) {
    const x0 = i % 4 * 192, y0 = Math.floor(i / 4) * 192;
    let visible = 0;
    for (let y = 0; y < 192; y++) for (let x = 0; x < 192; x++) {
      if (atlas.alpha(x0 + x, y0 + y) <= 128) continue;
      assert.ok(x >= 12 && x < 180 && y >= 12 && y < 180, 'margem da célula ' + i);
      visible++;
    }
    assert.ok(visible > 900, 'célula ' + i);
  }
});

test('as técnicas do catálogo têm efeito em movimento e o cache preserva animações por quadro', t => {
  installCanvasStub();
  t.mock.method(THREE.TextureLoader.prototype, 'load', path => new THREE.Texture({ path, width: 128, height: 128 }));
  const direction = new THREE.Vector3(0, 0, 1);
  const snapshot = object => {
    const frames = [];
    object.traverse(part => frames.push([
      part.position.toArray(), part.scale.toArray(), part.quaternion.toArray(), part.visible,
      part.material?.opacity, part.material?.map?.offset.toArray(),
    ]));
    return JSON.stringify(frames);
  };
  for (const [technique, heroId] of sources) {
    const visual = FX.techniqueVisual(technique);
    const label = technique.name + ' · ' + heroId;
    assert.ok(visual.children.length, label);
    FX.animateTechniqueVisual(visual, .06, direction, .06);
    const before = snapshot(visual);
    FX.animateTechniqueVisual(visual, .15, direction, .21);
    assert.notEqual(snapshot(visual), before, label);
    FX.disposeObject(visual);
  }
  const shape = { 'Área': 'circle', 'Onda': 'ring', 'Em V': 'lineV', 'Cone': 'cone', 'Linha': 'line' };
  for (const technique of [...BIJUU.flatMap(beast => beast.attacks), BIJUU_BOMB]) {
    const kind = shape[technique.shape];
    const { object, life } = createBijuuImpact(technique, kind, technique.range, 2, direction);
    FX.animateTechniqueVisual(object, 0, direction, .02);
    const before = snapshot(object);
    FX.animateTechniqueVisual(object, .23, direction, .25);
    assert.notEqual(snapshot(object), before, technique.name);
    if (kind === 'ring') for (const part of object.children) {
      const radius = Math.hypot(part.position.x, part.position.z);
      assert.ok(radius >= bossRingInner(technique.range) - 1e-8 && radius <= technique.range + 1e-8);
    }
    FX.animateTechniqueVisual(object, life, direction, life);
    assert.ok(object.children.every(part => part.material.opacity === 0), technique.name);
    FX.disposeObject(object);
  }
  const technique = skills.get('Técnica de Substituição')[0];
  const visual = FX.cachedTechniqueVisual(technique);
  assert.equal(typeof visual.userData.atlasFrame, 'function');
  FX.disposeObject(visual);
});
