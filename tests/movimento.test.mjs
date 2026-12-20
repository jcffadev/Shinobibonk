// Orientação da caminhada (WASD × câmera): frente/costas e espelho com histerese, sem piscar.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import * as THREE from 'three';
import { decodePng, cellShape } from '../scripts/audit-walk-sheets.mjs';
import { installCanvasStub, load } from './helpers/load.mjs';

// O teste lê os PNGs direto do disco. O canvas de proporção do sprite é dispensável.
globalThis.document ??= { createElement: () => ({ getContext: () => null, width: 0, height: 0 }) };
const M = await load('/src/scene/playerMotion.ts');
const { runningArt } = await load('/src/game/runningArt.ts');
const { HEROES } = await load('/scripts/motion-review-entry.ts');
const { menuPortraitRegion, portraitRegion } = await load('/src/game/evolution.ts');
const { actionArt } = await load('/src/game/directionalArt.ts');
const { SASUKE_WAR_ART, SASUKE_WAR_ID } = await load('/src/game/sasukeWarArt.ts');
const { DEFEAT_SHEETS } = await load('/src/scene/fallenShinobi.ts');

const canvas = fs.readFileSync(new URL('../src/scene/GameCanvas.tsx', import.meta.url), 'utf8');

// vertical > 0 = afastando da câmera (subindo na tela); horizontal < 0 = indo para a esquerda da tela.
const dirs = { W: [1, 0], S: [-1, 0], A: [0, -1], D: [0, 1], WD: [.707, .707], WA: [.707, -.707], SD: [-.707, .707], SA: [-.707, -.707] };

test('as 8 direções escolhem a fileira e o espelho certos', () => {
  const expected = { W: [true, false], S: [false, false], A: [false, true], D: [false, false], WD: [true, false], WA: [true, true], SD: [false, false], SA: [false, true] };
  for (const [name, [v, h]] of Object.entries(dirs)) {
    const memory = {};
    const f = M.stableFacing(memory, v, h);
    assert.deepEqual([f.back, f.left], expected[name], name);
  }
});

test('diagonais são marcadas como diagonal; retas não', () => {
  for (const [name, [v, h]] of Object.entries(dirs)) {
    const f = M.stableFacing({}, v, h);
    assert.equal(f.diagonal, name.length === 2, name);
  }
});

test('ruído perto da linha lateral não faz piscar frente/costas (histerese)', () => {
  const memory = {};
  M.stableFacing(memory, 1, 0); // andando para cima → costas
  for (const v of [.2, .15, .22, .12, .25]) assert.equal(M.stableFacing(memory, v, .98).back, true, `v=${v}`);
  assert.equal(M.stableFacing(memory, .05, .99).back, false, 'só troca abaixo de 0,1');
});

test('ruído lateral pequeno não espelha o sprite', () => {
  const memory = {};
  M.stableFacing(memory, 0, -1); // esquerda
  for (const h of [-.05, .05, .08, -.02]) assert.equal(M.stableFacing(memory, 1, h).left, true, `h=${h}`);
  assert.equal(M.stableFacing(memory, 0, .5).left, false);
});

test('ajudantes, clones, Kuri e monstros usam a orientação com histerese', () => {
  const uses = canvas.match(/stableFacing\(/g)?.length ?? 0;
  assert.ok(uses >= 4, `stableFacing usado ${uses} vezes no GameCanvas`);
  assert.ok(!/movementFacing\(dir\.dot\(v1\)/.test(canvas), 'não sobra orientação sem histerese');
});

test('WASD e o vetor do dash selecionam a mesma orientação nas oito direções', () => {
  for (const [keys, [vertical, horizontal]] of Object.entries(dirs)) {
    const length = Math.hypot(vertical, horizontal);
    const facing = M.movementFacing(vertical, horizontal);
    assert.deepEqual(facing, {
      back: keys.includes('W'),
      left: keys.includes('A'),
      diagonal: keys.length === 2,
    }, keys);
    assert.deepEqual(M.movementFacing(vertical / length, horizontal / length), facing, keys);
  }
  assert.deepEqual(M.movementFacing(0, -.00001), { back: false, left: false, diagonal: false });
  assert.match(canvas, /movementFacing\(facing\.dot\(v1\),facing\.dot\(v2\)\)/);
});

test('Shift pode iniciar o dash no pulo, mantém a altura e volta à animação do salto', t => {
  assert.match(canvas, /if\(key==='shift'\)\{\s+if\(!e\.repeat&&!slideRecovery&&!traversal\.climbing\)/);
  assert.match(canvas, /if\(dashing\)\{dir\.copy\(dashHeading\);slideTime-=dashDelta;\}/);
  assert.match(canvas, /speed\*\(dt\+1\.6\*dashDelta\)/);
  t.mock.method(THREE.TextureLoader.prototype, 'load', () => new THREE.Texture());
  const scene = new THREE.Scene();
  const player = new THREE.Sprite(new THREE.SpriteMaterial());
  player.scale.set(1.65, 2.25, 1);
  const motion = M.createPlayerMotion(scene, player, 'naruto', false);
  const frame = (jump, dash, jumpProgress, dashProgress) => {
    motion.update(1 / 60, 4, 1, 1, true, true, false, 1, jump, dash, true, jumpProgress, dashProgress);
    assert.ok(Math.abs(player.position.y - player.scale.y * .5 - 4 - jump) < 1e-8);
    return motion.state();
  };
  assert.equal(frame(.9, false, .25, 0), 'jump');
  assert.equal(frame(1.25, true, .45, .4), 'dash');
  assert.equal(frame(.85, false, .75, 1), 'jump');
  assert.equal(frame(0, false, 1, 1), 'walk');
  motion.dispose();
});

test('inimigos apontam no mesmo vetor usado para caminhar e dar dash', () => {
  assert.match(canvas, /stableFacing\(sprite\.userData,enemyTravel\.dot\(v1\),enemyTravel\.dot\(v2\)\)/);
  assert.match(canvas, /enemy\.sprite\.position\.addScaledVector\(enemyTravel,enemy\.speed/);
});

test('as nove versões revisadas compartilham o retrato e têm os ataques de frente e de costas', () => {
  const refined = [
    'chiriku', 'jugo', 'obito-guerra', 'sakura', 'sakura-shippuden', 'sakura-byakugou',
    'kushina', 'tobi-akatsuki', 'hanabi-adulta',
  ];
  for (const id of refined) {
    const hero = HEROES.find(entry => entry.id === id);
    const portrait = portraitRegion(id);
    const action = actionArt(hero.family, hero.form);
    assert.deepEqual(menuPortraitRegion(id), portrait, id);
    const firstAction = id === 'chiriku' ? 2 : 1;
    assert.equal(portrait.index, id === 'chiriku' ? 8 : 0, id);
    assert.equal(action.path, portrait.path, id);
    assert.equal(action.firstRow, firstAction, id);
    assert.notEqual(runningArt(id).path, action.path, id);
    const image = decodePng('public' + action.path);
    const width = image.width / portrait.cols;
    const height = image.height / action.rows;
    assert.ok(Number.isInteger(width) && Number.isInteger(height), id);
    assert.ok(!cellShape(image, 0, Math.floor(portrait.index / portrait.cols) * height, width, height).empty, id);
    for (let row = firstAction; row < action.rows; row++) {
      for (let column = 0; column < portrait.cols; column++) {
        const cell = cellShape(image, column * width, row * height, width, height);
        assert.ok(!cell.empty, id + ' quadro ' + row + '/' + column);
      }
    }
  }
});

test('o elenco jogável completo e os dois companheiros selecionam quadros nas oito direções', (t) => {
  const images = new Map();
  const cells = new Map();
  const getImage = (path) => {
    if (!images.has(path)) images.set(path, decodePng('public' + path));
    return images.get(path);
  };
  t.mock.method(THREE.TextureLoader.prototype, 'load', (path) => {
    const fd = fs.openSync('public' + path, 'r');
    const header = Buffer.alloc(24);
    try { fs.readSync(fd, header, 0, header.length, 0); } finally { fs.closeSync(fd); }
    return new THREE.Texture({ width: header.readUInt32BE(16), height: header.readUInt32BE(20), path });
  });
  const inspect = (map, label) => {
    const { path, width, height } = map.image;
    const left = Math.round((map.offset.x + Math.min(0, map.repeat.x)) * width);
    const top = Math.round((1 - map.offset.y - map.repeat.y) * height);
    const w = Math.round((map.offset.x + Math.max(0, map.repeat.x)) * width) - left;
    const h = Math.round((1 - map.offset.y) * height) - top;
    assert.ok(left >= 0 && top >= 0 && left + w <= width && top + h <= height, label);
    const cell = JSON.stringify([path, left, top, w, h]);
    if (!cells.has(cell)) {
      const img = getImage(path);
      cells.set(cell, !cellShape(img, left, top, w, h).empty);
      if (/\/(?:(?:walk-(?:cardinal|side)|corrida)-\d+|kakashi-dms-run-v1|kakashi-dms-poses-v1|kakashi-30-acrobatics-v3)\.png$/.test(path)) {
        const margin = 12;
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          if (x >= margin && x < w - margin && y >= margin && y < h - margin) continue;
          assert.ok(img.alpha(left + x, top + y) <= 128, label + ' margem da célula ' + cell);
        }
      }
    }
    assert.ok(cells.get(cell), label);
    return { cell, row: Math.floor((top + .5) / h), path };
  };
  assert.ok(HEROES.length >= 115);
  const scene = new THREE.Scene();
  const missingRearDash = [];
  const dashFrameCounts = {};
  const jumpFrameCounts = {};
  const actors = [...HEROES, { id: 'akamaru' }, { id: 'kuri' }];
  const runSlots = new Set();
  const runView = { S: 0, W: 1, D: 2, A: 2, SD: 3, SA: 3, WD: 4, WA: 4 };
  for (const hero of actors) {
    const portrait = portraitRegion(hero.id);
    const idle = new THREE.TextureLoader().load(portrait.path);
    idle.repeat.set(1 / portrait.cols, 1 / portrait.rows);
    idle.offset.set(portrait.index % portrait.cols / portrait.cols, 1 - (1 + Math.floor(portrait.index / portrait.cols)) / portrait.rows);
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: idle }));
    const motion = M.createPlayerMotion(scene, sprite, hero.id, false);
    const walks = {}, dashes = {}, jumps = {};
    const runner = runningArt(hero.id);
    if (HEROES.includes(hero)) {
      assert.ok(runner, hero.id + ' tem atlas de corrida');
      runSlots.add(runner.path + ':' + runner.firstRow);
    }
    for (const [keys, [vertical, horizontal]] of Object.entries(dirs)) {
      const { back, left, diagonal } = M.movementFacing(vertical, horizontal);
      walks[keys] = [];
      const update = (dt, walking, jump, sliding, progress) => {
        motion.update(dt, 0, 1, 1, walking, back, left, 1, jump, sliding, diagonal, progress, progress,vertical===0&&horizontal!==0);
      };
      for (let i = 0; i < 6; i++) {
        update(.08, true, 0, false, 0);
        const map = sprite.material.map;
        const drawnLeft = left ? runner?.leftRows?.[runView[keys]] : undefined;
        assert.equal(map.repeat.x < 0, left && drawnLeft === undefined, hero.id + ' caminhada ' + keys);
        const step = inspect(map, hero.id + ' caminhada ' + keys);
        if (runner) {
          assert.equal(step.path, runner.path, hero.id + ' atlas de corrida ' + keys);
          assert.equal(step.row, runner.firstRow + (drawnLeft ?? runView[keys]), hero.id + ' vista de corrida ' + keys);
        }
        walks[keys].push(step);
      }
      assert.equal(new Set(walks[keys].map((sample) => sample.cell)).size, 4, hero.id + ' ciclo ' + keys);
      dashes[keys] = [.1, .35, .6, .85].map((progress) => {
        update(.05, false, 0, true, progress);
        assert.equal(sprite.material.map.repeat.x < 0, left, hero.id + ' dash ' + keys);
        return inspect(sprite.material.map, hero.id + ' dash ' + keys);
      });
      jumps[keys] = [.1, .35, .6, .85].map((progress) => {
        update(.05, false, 1, false, progress);
        assert.equal(sprite.material.map.repeat.x < 0, left, hero.id + ' pulo ' + keys);
        return inspect(sprite.material.map, hero.id + ' pulo ' + keys);
      });
      motion.attack(false, left, true, hero.family === 'lee' ? 'kick' : undefined, false, back);
      update(.2, false, 0, false, 0);
      const strike = inspect(sprite.material.map, hero.id + ' ataque ' + keys);
      assert.notEqual(strike.path, runner?.path, hero.id + ' ataque usa folha própria');
      update(.6, false, 0, false, 0);
      assert.equal(motion.state(),'idle',hero.id + ' retoma repouso depois da ação ' + keys);
      assert.equal(sprite.material.map,idle,hero.id + ' recupera seu próprio retrato de repouso');
    }
    assert.notEqual(walks.W[0].cell, walks.S[0].cell, hero.id + ' frente e costas');
    if (HEROES.includes(hero)) {
      const views=['W','S','D','SD','WD'].map(key=>new Set(walks[key].map(sample=>sample.cell)));
      const cells=views.flatMap(view=>[...view]);
      assert.equal(new Set(cells).size,20,hero.id+' cinco vistas exclusivas e quatro quadros por vista');
      for (const [left,right] of [['A','D'],['SA','SD'],['WA','WD']]) {
        const leftCells = walks[left].map(sample=>sample.cell);
        const rightCells = walks[right].map(sample=>sample.cell);
        if (runner?.leftRows) {
          assert.equal(new Set([...leftCells, ...rightCells]).size, 8, hero.id + ' vista própria ' + left);
        } else {
          assert.deepEqual(new Set(leftCells), new Set(rightCells), hero.id + ' espelha ' + left);
        }
      }
    }
    for (const phases of [...Object.values(jumps), ...Object.values(dashes)]) {
      assert.equal(new Set(phases.map((sample) => sample.cell)).size, 4, hero.id + ' acrobacia');
    }
    assert.notEqual(jumps.W[0].cell, jumps.S[0].cell, hero.id + ' pulo de costas');
    assert.notEqual(dashes.W[0].cell, dashes.S[0].cell, hero.id + ' dash de costas');
    const jumpFrames = new Set(jumps.S.map((sample) => sample.cell)).size;
    jumpFrameCounts[jumpFrames] = (jumpFrameCounts[jumpFrames] ?? 0) + 1;
    const dashFrames = new Set(dashes.S.map((sample) => sample.cell)).size;
    dashFrameCounts[dashFrames] = (dashFrameCounts[dashFrames] ?? 0) + 1;
    if (dashes.W.every((sample, i) => sample.cell === dashes.S[i].cell)) missingRearDash.push(hero.id);
    assert.ok(Object.values(dashes).flat().every(s => s.path !== runner?.path), hero.id + ' dash dedicado');
    assert.ok(Object.values(jumps).flat().every(s => s.path !== runner?.path), hero.id + ' pulo dedicado');
    motion.dispose();
    idle.dispose();
    sprite.material.dispose();
  }
  assert.equal(runSlots.size, HEROES.length, 'cada versão possui recorte próprio de corrida');
  t.diagnostic('Quadros distintos de pulo por quantidade de versões: ' + JSON.stringify(jumpFrameCounts));
  t.diagnostic('Quadros distintos de dash por quantidade de versões: ' + JSON.stringify(dashFrameCounts));
  assert.deepEqual(missingRearDash, [], 'cada forma precisa de dash traseiro próprio');
  assert.deepEqual(jumpFrameCounts, { 4: actors.length });
  assert.deepEqual(dashFrameCounts, { 4: actors.length });
});

test('Jūzō alterna corrida, golpe e repouso como jogador e como ajudante', (t) => {
  installCanvasStub();
  t.mock.method(THREE.TextureLoader.prototype, 'load', path => new THREE.Texture({ path, width: 1024, height: 1024 }));
  const scene = new THREE.Scene(), portrait = portraitRegion('juzo');
  const simulate = healthBar => {
    const idle = new THREE.Texture({ width: 1024, height: 1024 });
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: idle }));
    const motion = M.createPlayerMotion(scene, sprite, 'juzo', healthBar);
    const sample = (dt, walking, back) => {
      motion.update(dt, 0, 70, 70, walking, back, back, 1, 0, false, false, 0, 0);
      const { state, frame, atlas, walkAttack, flip } = motion.debug();
      return { state, frame, atlas, walkAttack, flip, map: sprite.material.map === idle ? portrait.path : atlas };
    };
    const result = [sample(.01, false, false), sample(.1, true, false)];
    motion.attack(true, false, false, 'punch', false, false, .32);
    const swing = Array.from({ length: 4 }, () => sample(.08 - .001, true, false));
    assert.equal(new Set(swing.map(frame => frame.frame)).size, 4);
    assert.ok(swing.every(frame => frame.state === 'attack' && frame.atlas === actionArt('juzo', 1)?.path && frame.walkAttack));
    result.push(...swing, sample(.05, true, true), sample(.05, false, true));
    assert.deepEqual(result.map(frame => frame.state), ['idle', 'walk', 'attack', 'attack', 'attack', 'attack', 'walk', 'idle']);
    assert.equal(result.at(-2).flip, true);
    assert.equal(result.at(-1).map, portrait.path);
    motion.dispose();
    idle.dispose();
    sprite.material.dispose();
    return result;
  };
  assert.deepEqual(simulate(true), simulate(false));
});

test('jogador corre nas oito direções durante todas as conjurações e exibe o golpe ao parar', t => {
  t.mock.method(THREE.TextureLoader.prototype, 'load', path => new THREE.Texture({ path, width: 128, height: 128 }));
  const scene = new THREE.Scene();
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial());
  const motion = M.createPlayerMotion(scene, sprite, 'naruto', false, 1, true);
  const step = (v, h, walking = true, dt = 1 / 60) =>
    motion.update(dt, 0, 50, 50, walking, v > 0, h < 0, 1, 0, false, !!v && !!h, 1, 1, v === 0);
  const rows = { S: 0, W: 1, D: 2, A: 2, SD: 3, SA: 3, WD: 4, WA: 4 };
  const art = runningArt('naruto');
  motion.attack(true, true, false, undefined, false, true, .8);
  for (const [key, [v, h]] of Object.entries(dirs)) {
    step(v, h);
    assert.equal(motion.state(), 'walk', key);
    assert.equal(sprite.material.map.image.path, art.path, key);
    assert.equal(motion.debug().flip, h < 0, key);
    assert.ok(Math.abs(sprite.material.map.offset.y - (art.rows - 1 - art.firstRow - rows[key]) / art.rows) < 1e-8, key);
  }
  step(0, 0, false);
  assert.equal(motion.state(), 'attack');
  step(-1, 0, true, .9);
  const casts = [
    ['chute', false, 'kick', false, 'attack'],
    ['preparação', false, undefined, true, 'attack'],
    ['ultimate', true, undefined, true, 'ultimate'],
  ];
  for (const [name, special, pose, seal, attackState] of casts) {
    motion.attack(false, true, special, pose, seal, true, .4);
    step(-1, 1);
    assert.equal(motion.state(), 'walk', name);
    assert.equal(sprite.material.map.image.path, art.path, name);
    assert.equal(motion.debug().flip, false, name);
    step(0, 0, false);
    assert.equal(motion.state(), attackState, name);
    assert.equal(motion.debug().flip, true, name + ' mira original');
    step(-1, 0);
    assert.equal(motion.state(), 'walk', name + ' retomada');
    step(-1, 0, true, .6);
    step(0, 0, false);
    assert.equal(motion.state(), 'idle', name + ' não é repetido depois de terminar');
  }
  motion.dispose();
});

test('NPCs de serviço crescem em cada mapa, com alcance e base dos Sapos Sábios ajustados', async t => {
  const { createMissionNpcs, missionNpcForEvent, FIELD_NPC_PRESENTATION, SAGE_TOADS_PRESENTATION } = await load('/src/scene/missionNpcs.ts');
  const { ACTOR_SCALE, BIJUU_SIZE } = await load('/src/game/worldScale.ts');
  t.mock.method(THREE.TextureLoader.prototype, 'load', () => new THREE.Texture());
  const actors = createMissionNpcs();
  const sages = actors.create(missionNpcForEvent('sapos-sabios'));
  assert.equal(sages.root.scale.y, BIJUU_SIZE * 1.12);
  for (const id of ['shikamaru','orochimaru','ebisu','iruka','tsunade','tenten','guy','zetsu','teuchi']) {
    const baseHeight = id === 'zetsu' ? 2.05 : id === 'teuchi' ? 1.76 : 1.85;
    for (const village of [false, true]) {
      const actor = actors.create(id, village);
      const height = baseHeight * ACTOR_SCALE * 1.15 * (village ? 1.17 : 1);
      actor.root.updateMatrixWorld(true);
      const bounds = new THREE.Box3().setFromObject(actor.root.getObjectByName('alvo-interacao'));
      assert.deepEqual(actor.root.scale.toArray(), [height, height, height], id);
      assert.deepEqual([bounds.min.y, bounds.max.y], [0, height], id);
      actor.dispose();
    }
  }
  const totem = actors.create('naruto-genin');
  assert.equal(totem.root.scale.y, 2.25 * ACTOR_SCALE * 1.25);
  const hitbox = sages.root.getObjectByName('alvo-interacao');
  sages.root.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(hitbox);
  assert.deepEqual([bounds.min.y, bounds.max.y], [0, SAGE_TOADS_PRESENTATION.height]);
  assert.ok(FIELD_NPC_PRESENTATION.approach > 3.6);
  assert.ok(SAGE_TOADS_PRESENTATION.approach > 6.2);
  assert.ok(SAGE_TOADS_PRESENTATION.clearance > 5);
  assert.match(canvas, /frustum\.intersectsSphere\(npcBounds\)/);
  assert.equal((canvas.match(/=nearestFieldEvent\(\)/g) ?? []).length, 2);
  sages.dispose();
  totem.dispose();
  actors.dispose();
});

test('Gamabunta é maior que os Sapos Sábios mesmo descontando o alfa e segue o piso e a animação', async () => {
  const { createGamabunta, GAMABUNTA_IGNITION } = await load('/src/scene/gamabunta.ts');
  const { SAGE_TOADS_PRESENTATION } = await load('/src/scene/missionNpcs.ts');
  const scene = new THREE.Scene();
  const source = new THREE.Texture();
  const origin = new THREE.Vector3(2, 5, 4);
  const target = new THREE.Vector3(6, 3, 4);
  const groundHeight = (x,z) => .5 * x + z;
  const cameraRight = new THREE.Vector3(1,0,0);
  const effect = createGamabunta(source, origin, target, cameraRight, { groundHeight });
  scene.add(effect.group);
  const [frog,...jet] = effect.group.children;
  const png = decodePng('public/assets/gamabunta-oil-v1.png');
  let top = png.height, bottom = 0;
  for (let y = 0; y < png.height; y++) {
    for (let x = 0; x < png.width / 4; x++) {
      if (png.alpha(x,y) < 46) continue;
      top = Math.min(top,y);
      bottom = y;
    }
  }
  const renderedHeight = (bottom - top + 1) / (png.height * frog.material.map.repeat.y) * frog.scale.y;
  assert.ok(renderedHeight > SAGE_TOADS_PRESENTATION.height);
  assert.equal(frog.center.y, .029);
  assert.equal(frog.position.y, groundHeight(frog.position.x, frog.position.z));
  effect.tick(.34);
  assert.equal(frog.material.map.offset.x, .25);
  assert.ok(jet[0].visible);
  assert.ok(jet[0].position.y > frog.position.y + frog.scale.y * .5, 'o óleo começa na boca');
  effect.tick(GAMABUNTA_IGNITION+.05);
  assert.equal(effect.group.userData.gamabuntaPhase, 'fogo');
  assert.equal(frog.material.map.offset.x, .5);
  assert.equal(frog.position.y, groundHeight(frog.position.x, frog.position.z));
  const { group, tick } = createGamabunta(source, origin, target, cameraRight, { groundHeight, invocationOnly: true });
  scene.add(group);
  tick(.4);
  assert.equal(group.children.length, 1);
  assert.equal(group.children[0].material.map.offset.x, .75);
  assert.match(canvas,/t\.name==='Invocação de Gamabunta'\)showGamabunta/);
  const textures = [frog,group.children[0]].map(sprite => sprite.material);
  for (const node of jet) node.material.dispose();
  jet[0].geometry.dispose();
  for (const material of textures) material.dispose();
  scene.remove(effect.group, group);
  source.dispose();
});

test('Academia tem folhas próprias completas e acrobacias nas oito direções', async t => {
  const { academyMotionArt } = await load('/src/game/academyVersions.ts');
  const { formAt } = await load('/src/game/evolution.ts');
  const { CharacterSelect, CardPortrait } = await load('/src/ui/CharacterSelect.tsx');
  const { HeroPortrait } = await load('/src/ui/RunSheet.tsx');
  const { DEFEAT_SHEETS } = await load('/src/scene/fallenShinobi.ts');
  const { handSealArt, acrobaticsArt, cardinalWalkArt, lateralWalkArt } = await load('/src/game/directionalArt.ts');
  t.mock.method(THREE.TextureLoader.prototype, 'load', path => new THREE.Texture({ width: 416, height: path.includes('acrobatics') ? 1040 : 208, path }));
  const roster = renderToStaticMarkup(createElement(CharacterSelect, { selectedId: 'sasuke-academia', onSelect: () => {} }));
  const views = { S: 0, W: 1, D: 2, A: 2, SD: 3, SA: 3, WD: 4, WA: 4 };
  for (const family of ['sasuke', 'sakura']) {
    const id = family + '-academia';
    const art = academyMotionArt(id);
    assert.equal(formAt(id, 99).level, 0, id);
    assert.equal(formAt(family).level, 1);
    const menu = menuPortraitRegion(id);
    assert.deepEqual(menu, { path: '/assets/shinobis/'+id+'-retrato-v4.png', cols: 1, rows: 1, index: 0 });
    assert.ok(roster.includes(`background-image:url(${menu.path})`), id + ' usa o novo retrato na grade');
    const selected = renderToStaticMarkup(createElement(CardPortrait, { id, fullBody: true }));
    assert.ok(selected.includes(`background-image:url(${menu.path})`), id + ' usa o mesmo retrato no detalhe');
    const hud = renderToStaticMarkup(createElement(HeroPortrait, { id, level: 20 }));
    for (const markup of [selected, hud]) {
      assert.ok(markup.includes(`background-image:url(${menu.path})`), id + ' usa o mesmo retrato no detalhe e na missão');
      assert.ok(markup.includes('image-rendering:auto'), id + ' usa suavização de retrato');
    }
    const photo = decodePng('public' + menu.path);
    assert.deepEqual([photo.width, photo.height], [448, 448]);
    const border = photo.width - 1;
    for (let i = 0; i <= border; i++) {
      assert.equal(photo.alpha(i,0) + photo.alpha(i,border) + photo.alpha(0,i) + photo.alpha(border,i), 0);
    }
    assert.ok(!cellShape(photo, 0, 0, photo.width, photo.height).empty, id);
    assert.equal(portraitRegion(id).path, art.action);
    assert.notEqual(portraitRegion(id).path, portraitRegion(family).path);
    const paths = new Map([
      [art.walk, 5], [art.run, 5], [art.action, 2], [art.seals, 2], [art.acrobatics, 10],
      [DEFEAT_SHEETS[id], 2], ...(art.strike ? [[art.strike, 4]] : []),
    ]);
    for (const [path, rows] of paths) {
      assert.match(path, /-v[23]\.png$/, 'a versão da Academia usa folhas próprias de cada estado');
      const img = decodePng('public' + path);
      const size = path.endsWith('-v3.png') ? 192 : path.includes('/shinobi-defeat/') ? 116 : 104;
      assert.equal(img.width, size * 4, path);
      assert.equal(img.height, rows * size, path);
      for (let row = 0; row < rows; row++) for (let col = 0; col < 4; col++) {
        const x = col * size, y = row * size, edge = size - 1;
        assert.ok(!cellShape(img, x, y, size, size).empty, path + ' ' + row + '/' + col);
        for (let i = 0; i < size; i++) {
          assert.equal(img.alpha(x+i, y) + img.alpha(x+i, y+edge) + img.alpha(x, y+i) + img.alpha(x+edge, y+i), 0, path);
        }
      }
    }
    assert.deepEqual(cardinalWalkArt(family, 0), { path: art.walk, rows: 5, front: 0, back: 1, side: 2 });
    assert.deepEqual(lateralWalkArt(family, 0), { path: art.walk, rows: 5, row: 2 });
    assert.equal(acrobaticsArt(family,0).rows, 10);
    assert.equal(handSealArt(family,0).path, art.seals);

    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.Texture() }));
    const motion = M.createPlayerMotion(new THREE.Scene(), sprite, id, false, 1, true);
    for (const [keys, [vertical, horizontal]] of Object.entries(dirs)) {
      const { back, left, diagonal } = M.movementFacing(vertical, horizontal);
      const lateral = vertical === 0 && horizontal !== 0;
      for (const dash of [false, true]) {
        for (const [frame, progress] of [.1, .35, .6, .85].entries()) {
          motion.update(.03, 0, 1, 1, true, back, left, 1, dash ? 0 : 1, dash, diagonal, progress, progress, lateral);
          const { map } = sprite.material;
          assert.equal(motion.atlas(), art.acrobatics, id);
          assert.equal(Math.round(9 - map.offset.y * 10), views[keys] + (dash ? 5 : 0), id + ' ' + keys);
          assert.equal(map.repeat.x < 0, left);
          assert.equal(Math.round(map.offset.x * 4) - Number(left), frame);
        }
      }
    }
    motion.attack(false, false, true, undefined, true, true);
    motion.update(.2, 0, 1, 1, false, true, false, 1, 0, false, false, 0, 0);
    assert.equal(motion.atlas(), art.seals);
    assert.equal(sprite.material.map.offset.y, 0, id + ' selos de costas');
    motion.attack(false, false, true, art.strike ? 'punch' : undefined, false, false);
    motion.update(.2, 0, 1, 1, false, false, false, 1, 0, false, false, 0, 0);
    assert.equal(motion.atlas(), art.strike ?? art.action, id + ' golpe específico');
    motion.dispose();
  }
});

test('conjuração mostra os quatro quadros em cada vista e preserva corrida e golpes', async t => {
  const { handSealArt } = await load('/src/game/directionalArt.ts');
  const { formAt } = await load('/src/game/evolution.ts');
  t.mock.method(THREE.TextureLoader.prototype, 'load', path => new THREE.Texture({width: 416, height: 208, path}));
  const centers = { temari: 32 / 104, kiba: 39 / 104, juzo: 36 / 104, suigetsu: 29 / 104,
    'raikage-quarto': 46 / 104, 'raikage-terceiro': 45 / 104 };
  for (const {id, family} of HEROES) {
    const art = handSealArt(family, formAt(id).level);
    if (!art?.path.endsWith('-casting-v1.png') || art.rows !== 2) continue;
    const center = centers[id] ?? .5;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial());
    const motion = M.createPlayerMotion(new THREE.Scene(), sprite, id, false, 1, true);
    const update = (dt, moving = false) => motion.update(dt, 0, 1, 1, moving, false, false, 1, 0, false, false, 0, 0);
    for (const rear of [false, true]) for (const left of [false, true]) {
      motion.attack(false, left, true, undefined, true, rear, .4);
      for (let frame = 0; frame < 4; frame++) {
        update(frame === 0 ? .05 : .1);
        assert.equal(motion.atlas(), art.path, id);
        assert.equal(motion.debug().row, Number(rear), id);
        assert.equal(motion.debug().frame, frame, id);
        assert.equal(sprite.material.map.offset.y, rear ? 0 : .5, id);
        assert.equal(sprite.material.map.offset.x, (frame + Number(left)) / 4, id);
        assert.equal(sprite.center.x, left ? 1 - center : center, id);
      }
    }
    motion.attack(false, false, true, undefined, true, false, .4);
    update(.05, true);
    assert.equal(motion.state(), 'walk', id);
    assert.equal(sprite.center.x, .5, id);
    update(.05);
    assert.match(motion.atlas(), /-casting-v1\.png$/, id);
    for (const [weapon, pose] of [[true, undefined], [false, 'punch'], [false, 'kick']]) {
      motion.attack(weapon, false, true, pose, true);
      update(.05);
      assert.doesNotMatch(motion.atlas(), /-casting-v1\.png$/, id);
    }
    motion.dispose();
  }
});

test('Kage Bunshin do Genin usa selo em cruz e mantém a versão do lançador nos clones', async t => {
  const { handGestureForTechnique, handSealArt } = await load('/src/game/directionalArt.ts');
  const { formAt } = await load('/src/game/evolution.ts');
  const hero = HEROES.find(h => h.id === 'naruto-genin');
  const form = formAt(hero.id).level;
  const clone = hero.techniques.find(tech => tech.name === 'Kage Bunshin');
  assert.equal(clone.school, 'Taijutsu');
  const gesture = handGestureForTechnique(hero.family, form, clone);
  assert.equal(gesture, true);
  assert.match(canvas, /const cloneId=t\.name==='Rendan Uzumaki'\?'naruto':casterId;/);
  t.mock.method(THREE.TextureLoader.prototype, 'load', path => new THREE.Texture({width: 1280, height: 1280, path}));
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial());
  const motion = M.createPlayerMotion(new THREE.Scene(), sprite, hero.id, false);
  const art = handSealArt(hero.family, form);
  assert.notEqual(art.row, handSealArt('naruto', 1).row);
  for (const back of [false, true]) {
    motion.cancelAttack();
    motion.attack(false, false, false, undefined, gesture, back, .22);
    motion.update(.12, 0, 1, 1, false, back, false, 1, 0, false, false, 0, 0);
    assert.equal(motion.atlas(), art.path);
    assert.equal(sprite.material.map.offset.y, (3 - art.row) / 4);
    assert.equal(sprite.material.map.offset.x, back ? .75 : .25);
  }
  motion.dispose();
});

test('o controlador seleciona a folha alternativa de acordo com o gesto da técnica', t => {
  t.mock.method(THREE.TextureLoader.prototype, 'load', path => new THREE.Texture({width: 416, height: 208, path}));
  for (const [id, form, alternate, altAtlas] of [
    ['haku', 'haku-1', 'one-hand', 'haku-1-one-hand-v1.png'],
    ['asuma', 'asuma-1', 'ash', 'asuma-1-ash-v1.png'],
    ['sakura-byakugou', 'sakura-30', 'impact', 'sakura-30-impact-v1.png'],
    ['sasuke-shippuden', 'sasuke-15', 'sword', 'sasuke-15-sword-v1.png'],
    ['kakashi-dms', 'kakashi-30', 'raikiri', 'kakashi-30-raikiri-v1.png'],
    ['jiraiya-sabio', 'jiraiya-20', 'sage-focus', 'jiraiya-20-sage-v1.png'],
    ['kabuto-sabio', 'kabuto-30', 'ox', 'kabuto-30-ox-v1.png'],
    ['neji-jonin', 'neji-15', 'palm', 'neji-15-palm-v1.png'],
    ['shikamaru-estrategista', 'shikamaru-15', 'stitch', 'shikamaru-15-bird-v1.png'],
  ]) {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial());
    const motion = M.createPlayerMotion(new THREE.Scene(), sprite, id, false);
    for (const [gesture, atlas] of [[alternate, altAtlas], [true, `${form}-casting-v1.png`]]) {
      for (const rear of [false, true]) {
        motion.cancelAttack();
        motion.attack(false, false, false, undefined, gesture, rear, .4);
        motion.update(.35, 0, 1, 1, false, rear, false, 1, 0, false, false, 0, 0);
        assert.ok(motion.atlas().endsWith(atlas), id);
        assert.equal(sprite.material.map.offset.y, rear ? 0 : .5, id);
        assert.equal(motion.debug().frame, 3, id);
      }
    }
    motion.dispose();
  }
});

test('Sasuke da Guerra mostra as vistas próprias dos dois lados e compartilha o retrato', t => {
  t.mock.method(THREE.TextureLoader.prototype, 'load', path => new THREE.Texture({width: 416, height: 416, path}));
  const portrait = portraitRegion(SASUKE_WAR_ID);
  assert.deepEqual(portrait, {path:SASUKE_WAR_ART.portrait,cols:1,rows:1,index:0});
  assert.deepEqual(menuPortraitRegion(SASUKE_WAR_ID), portrait);
  assert.equal(DEFEAT_SHEETS[SASUKE_WAR_ID], SASUKE_WAR_ART.defeat);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial());
  const motion = M.createPlayerMotion(new THREE.Scene(), sprite, SASUKE_WAR_ID, false, 1, true);
  for (const [gesture, path] of [[false, SASUKE_WAR_ART.action.path], [true, SASUKE_WAR_ART.chidori], ['eye', SASUKE_WAR_ART.eye]]) {
    for (const left of [false, true]) for (const rear of [false, true]) {
      motion.cancelAttack();
      motion.attack(false, left, false, undefined, gesture, rear, .4);
      motion.update(.35, 0, 1, 1, false, rear, left, 1, 0, false, 0, 0);
      assert.equal(motion.atlas(), path);
      assert.equal(sprite.material.map.repeat.x, .25);
      assert.equal(sprite.material.map.offset.y, (3 - 2 * Number(left) - Number(rear)) / 4);
      assert.equal(motion.debug().frame, 3);
    }
  }
  motion.update(.03, 0, 1, 1, true, false, true, 1, 0, false, true, 0, 0);
  assert.equal(motion.atlas(), SASUKE_WAR_ART.run.path);
  assert.equal(sprite.material.map.repeat.x, .25);
  assert.equal(sprite.material.map.offset.y, 1 / 8);
  motion.dispose();
});

test('interromper a animação do inimigo descarta golpes visuais antigos e permite retomar', t => {
  t.mock.method(THREE.TextureLoader.prototype,'load',path=>new THREE.Texture({width:128,height:128,path}));
  const sprite=new THREE.Sprite(new THREE.SpriteMaterial());
  const motion=M.createPlayerMotion(new THREE.Scene(),sprite,'zabuza',false);
  const step=(walk=false)=>motion.update(.06,0,1,1,walk,false,false,1,0,false,false,0,0);
  motion.attack(false,false,false,undefined,true,false,.55);
  step();
  assert.equal(motion.state(),'attack');
  motion.attack(false,true,false,'kick',false,true,.3);
  motion.cancelAttack();
  step();
  assert.equal(motion.state(),'idle','sem repetir o golpe interrompido nem mostrar o que estava na fila');
  step(true);
  assert.equal(motion.state(),'walk');
  motion.attack(false,false,false,'punch');
  step();
  assert.equal(motion.state(),'attack','o próximo golpe começa normalmente');
  motion.dispose();
  assert.match(canvas,/const striking=!stunned&&!casting&&enemy\.windup/);
  assert.match(canvas,/if\(stunned&&!channeling&&!cast\)motion\.cancelAttack\(\);/);
  assert.match(canvas,/if\(motion&&cast&&cast!==previousCast\)\{\s*motion\.cancelAttack\(\);/);
});
