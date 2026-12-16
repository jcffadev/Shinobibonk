// Selos de mão (pedido de 15/11; plano em docs/01; 25/11/2026 sem arte nova: pose que já existe + texto flutuante).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { HAND_SEALS, CROSS_SEAL, SEAL_RULES, sealSequence, sealDue, sealLabel } from '../src/game/handSeals.ts';
import { HEROES } from '../src/game/heroes.ts';
import { SEASON_ROSTER } from '../src/game/season.ts';

import { formAt } from '../src/game/evolution.ts';
import { actionArt, handGestureForTechnique, handSealArt, playerUltimateGesture } from '../src/game/directionalArt.ts';
import { decodePng, cellShape } from '../scripts/audit-walk-sheets.mjs';

const names = t => sealSequence(t).map(s => s.name);
const nin = name => ({ name, school: 'Ninjutsu' });
const expandedGestureForms = [
  ['choji-guerra', []],
  ['hanabi-adulta', ['Palma Veloz da Herdeira', 'Kaiten da Herdeira']],
  ['hinata-shippuden', []],
  ['hinata-leoes', ['Punhos dos Leões Gêmeos']],
  ['ino-guerra', ['Transmissão da Aliança', 'Transferência de Mente em Dupla']],
  ['kankuro-shippuden', ['Agulhas de Karasu', 'Mil Braços do Escorpião']],
  ['kankuro-alianca', ['Kuroari', 'Mil Braços do Escorpião']],
  ['kiba-shippuden', []],
  ['kushina', ['Correntes de Selamento']],
  ['neji-jonin', ['Kaiten'], ['Punho Gentil', 'Palma de Ar', 'Cento e Vinte e Oito Palmas'], 'palm'],
  ['sai', ['Chōjū Giga: Leões de Tinta', 'Chōjū Giga: Ave de Tinta']],
  ['shikamaru-estrategista', ['Possessão das Sombras', 'Prisão das Sombras'], ['Costura das Sombras'], 'stitch'],
  ['shikamaru-conselheiro', ['Costura das Sombras', 'Prisão das Sombras', 'Possessão em Massa']],
  ['shino-shippuden', ['Nuvem de Kikaichū', 'Prisão de Insetos']],
  ['shisui', ['Kotoamatsukami']],
  ['temari-shippuden', ['Corte do Leque', 'Grande Vendaval', 'Lâminas Cruzadas', 'Dança da Foice']],
  ['tenten-shippuden', []],
  ['yamato', ['Mokuton: Pilares de Contenção', 'Raízes', 'Mokuton: Prisão dos Quatro Pilares']],
  ['pain', []],
  ['nagato', []],
  ['tobi-akatsuki', ['Kamui: Passagem', 'Vórtice da Máscara Laranja']],
  ['kisame', ['Suiton: Tubarão Aquático']],
  ['sasori', []],
  ['deidara', ['C1: Ave de Argila', 'C2: Dragão de Argila']],
  ['hidan', ['Ritual de Jashin']],
  ['kakuzu', ['Fūton: Pressão']],
  ['konan', ['Shuriken de Papel', 'Dança do Shikigami']],
  ['zetsu', ['Técnica dos Esporos', 'Técnica Parasita']],
  ['raikage-terceiro', ['Dedo Único do Inferno']],
  ['raikage-quarto', []],
  ['killer-b', []],
  ['onoki', ['Jinton: Desprendimento do Mundo Primitivo']],
  ['ao', ['Byakugan: Rastreamento de Chakra', 'Byakugan: Campo Sensorial']],
  ['hanzo', ['Ibuse: Névoa Tóxica']],
  ['mei', ['Yōton: Torrente de Lava', 'Futton: Névoa Corrosiva']],
  ['gengetsu', []],
  ['sakumo', ['Corte da Lâmina Branca', 'Investida do Canino Branco']],
  ['chiriku', ['Assassinato de Mil Braços']],
  ['obito', ['Katon: Grande Bola de Fogo', 'Bola de Fogo', 'Fênix de Fogo']],
  ['suigetsu', ['Hidratação: Corte da Espada Decapitadora']],
  ['mangetsu', ['Estilo das Sete Espadas da Névoa']],
  ['karin', ['Correntes de Karin', 'Prisão Adamantina']],
  ['jugo', ['Canhão de Chakra de Jūgo']],
  ['kimimaro', []],
  ['jirobo', ['Doton: Prisão da Cúpula de Terra']],
  ['kidomaru', ['Arco de Guerra da Aranha']],
  ['tayuya', ['Correntes da Flauta Demoníaca']],
  ['sakon-ukon', []],
  ['juzo', ['Kubikiribōchō: Corte de Jūzō', 'Kubikiribōchō: Corte Ascendente']],
  ['naruto-hokage', ['Rasenshuriken do Sétimo']],
  ['orochimaru-akatsuki', ['Mãos de Serpentes Ocultas']],
  ['obito-guerra', ['Katon: Dança da Onda Explosiva', 'Kamui: Correntes da Guerra']],
];

test('os 12 selos com o kanji do animal', () => {
  assert.equal(Object.keys(HAND_SEALS).length, 12);
  assert.equal(new Set(Object.values(HAND_SEALS).map(s => s.kanji)).size, 12);
  assert.equal(sealLabel(HAND_SEALS.tigre), '寅 Tigre');
});

test('sequências da obra, selo em cruz do Kage Bunshin e Taijutsu sem selo', () => {
  assert.deepEqual(names(nin('Katon: Grande Bola de Fogo')), ['Serpente', 'Carneiro', 'Macaco', 'Javali', 'Cavalo', 'Tigre']);
  assert.deepEqual(names(nin('Fênix de Fogo')), ['Rato', 'Tigre', 'Cachorro', 'Boi', 'Coelho', 'Tigre']);
  assert.deepEqual(names(nin('Chidori')), ['Boi', 'Coelho', 'Macaco']);
  assert.deepEqual(names(nin('Invocação do Sapo')), ['Javali', 'Cachorro', 'Pássaro', 'Macaco', 'Carneiro']);
  assert.deepEqual(names(nin('Parede de Terra')), ['Tigre', 'Coelho', 'Javali', 'Cachorro']);
  assert.deepEqual(sealSequence({ name: 'Kage Bunshin', school: 'Taijutsu' }), [CROSS_SEAL]);
  assert.deepEqual(sealSequence({ name: 'Shuriken', school: 'Taijutsu' }), []);
  assert.ok(sealSequence({ name: 'Rasengan Gigante', school: 'Taijutsu', ultimate: true }).length >= 2, 'Ultimate sempre tem selo');
});

test('as outras técnicas sorteiam 2 a 4 selos, sempre os mesmos', () => {
  for (const h of HEROES) for (const t of h.techniques) {
    if (t.school === 'Taijutsu') continue;
    const a = sealSequence(t), b = sealSequence(t);
    assert.deepEqual(a, b, t.name);
    assert.ok(a.length >= 1 && a.length <= 6, t.name);
  }
  const random = sealSequence(nin('Técnica qualquer'));
  assert.ok(random.length >= SEAL_RULES.minRandom && random.length <= SEAL_RULES.maxRandom);
});

test('no máximo a cada 2,5 s por personagem; Ultimate sempre; ligado no lançamento', () => {
  assert.equal(SEAL_RULES.interval, 2.5);
  assert.equal(sealDue(10, undefined), true);
  assert.equal(sealDue(11, 10), false);
  assert.equal(sealDue(12.5, 10), true);
  assert.equal(sealDue(10.1, 10, true), true);
  const canvas = fs.readFileSync(new URL('../src/scene/GameCanvas.tsx', import.meta.url), 'utf8');
  assert.ok(!canvas.includes('showHandSeals') && !canvas.includes('sealLabel('), 'sem texto de selo acima da cabeça (25/11: o usuário quer a animação, não o texto)');
});

test('sorteio espalha os 12 selos e não repete o mesmo seguido (25/11: o Madara só mostrava Dragão)', () => {
  const count = {}; let total = 0;
  for (const h of HEROES) for (const t of h.techniques) {
    if (t.school === 'Taijutsu') continue;
    const seq = sealSequence(t);
    for (let i = 1; i < seq.length; i++) if (!/Fogo|Fênix|Chidori|Raikiri|Invocação|Parede|Dragão de Água/.test(t.name)) assert.notEqual(seq[i].name, seq[i - 1].name, t.name);
    for (const s of seq) { count[s.name] = (count[s.name] || 0) + 1; total++; }
  }
  assert.equal(Object.keys(count).length, 12);
  for (const [name, n] of Object.entries(count)) assert.ok(n / total < .15, `${name}: ${(n / total * 100).toFixed(1)}%`);
  assert.ok(!sealSequence({ name: 'Susanoo Perfeito', school: 'Ninjutsu', ultimate: true }).every(s => s.name === 'Dragão'));
});

test('selos dedicados do elenco têm preparação e conjuração de frente e de costas', () => {
  const registered = [];
  const images = new Map();
  for (const hero of HEROES) {
    const art = handSealArt(hero.family, formAt(hero.id).level);
    if (!art) continue;
    registered.push(hero.id);
    const level = formAt(hero.id).level;
    const hasGesture = playerUltimateGesture(hero.family, level, hero.ultimate)
      || hero.techniques.some(t => handGestureForTechnique(hero.family, level, t));
    assert.ok(hasGesture || actionArt(hero.family, level)?.strikePath, hero.id + ' sem gesto no kit inicial');
    if (!images.has(art.path)) images.set(art.path, decodePng('public' + art.path));
    const png = images.get(art.path);
    const w = png.width / 4, h = png.height / (art.rows ?? 4);
    const rows = art.leftRow !== undefined ? 4 : art.directional ? 2 : 1;
    for (let row = art.row; row < art.row + rows; row++) for (let col = 0; col < 4; col++) {
      assert.ok(!cellShape(png, col * w, row * h, w, h).empty, hero.id + ' selo ' + row + '/' + col);
    }
    if (art.alternate) {
      const single = decodePng('public' + art.alternate.path);
      assert.deepEqual([single.width, single.height], [416, rows * 104]);
      for (let row = 0; row < rows; row++) for (let col = 0; col < 4; col++) {
        assert.ok(!cellShape(single, col * 104, row * 104, 104, 104).empty, art.alternate.path + ' ' + row + '/' + col);
      }
    }
  }
  assert.deepEqual(registered.sort(), [
    'asuma', 'choji', 'dosu', 'gaara', 'gaara-alianca', 'gaara-kazekage', 'haku', 'hanabi', 'hashirama', 'hashirama-sabio', 'hiashi', 'hinata', 'hiruzen', 'ino', 'iruka', 'itachi', 'itachi-akatsuki', 'jiraiya', 'jiraiya-sabio',
    'kabuto', 'kabuto-sabio', 'kakashi', 'kakashi-dms', 'kakashi-hokage', 'kankuro', 'kiba', 'kin', 'kurenai', 'madara', 'madara-rinnegan', 'madara-seis-caminhos', 'minato', 'minato-hokage', 'naruto', 'naruto-genin',
    'naruto-kyuubi', 'naruto-shippuden', 'neji', 'orochimaru', 'orochimaru-som', 'rasa', 'sakura', 'sakura-academia', 'sakura-byakugou', 'sakura-shippuden',
    'sasuke', 'sasuke-academia', 'sasuke-rinnegan', 'sasuke-shippuden', 'shikamaru', 'shino', 'temari', 'tenten', 'tobirama', 'tsunade', 'tsunade-byakugou', 'tsunade-hokage', 'zabuza', 'zaku',
    ...expandedGestureForms.map(([id]) => id),
  ].sort());
  assert.equal(registered.length, 111);
  const unregistered = HEROES.filter(hero => !registered.includes(hero.id));
  assert.equal(unregistered.length, 6);
  for (const hero of unregistered) {
    assert.equal(actionArt(hero.family, formAt(hero.id).level)?.kind, 'taijutsu', hero.id);
  }
  for (const id of ['hashirama', 'hiruzen', 'minato-hokage', 'rasa', 'tobirama', 'tsunade-hokage']) {
    const hero = HEROES.find(hero => hero.id === id);
    const art = handSealArt(hero.family, formAt(id).level);
    assert.equal(art.ultimate, true, id);
    const png = images.get(art.path);
    assert.equal(png.width, 416, art.path);
    assert.equal(png.height, 208, art.path);
  }
  assert.equal(handSealArt('sasuke', formAt('sasuke').level).ultimate, false);
});

test('os pés ficam no pivô mesmo quando a lâmina passa da sola ou o chute se estende', () => {
  for (const family of ['suigetsu', 'juzo', 'raikage-terceiro', 'raikage-quarto']) {
    const art = handSealArt(family, 1);
    const img = decodePng('public' + art.path);
    assert.deepEqual([img.width, img.height], [416, 208]);
    const pivot = Math.round(104 * art.centerX);
    for (let row = 0; row < 2; row++) for (let col = 0; col < 4; col++) {
      const frame = family + ' ' + row + '/' + col;
      const opaque = (x, y) => img.alpha(col * 104 + x, row * 104 + y) > 128;
      const sole = [];
      let top = 104;
      for (let y = 0; y < 104; y++) for (let x = 0; x < 104; x++) {
        if (!opaque(x, y)) continue;
        assert.ok(x > 0 && x < 103 && y > 0 && y < 103, frame + ' cortado');
        top = Math.min(top, y);
        if (y >= 89 && y <= 91 && Math.abs(x - pivot) <= 27) sole.push(x);
      }
      assert.ok(92 - top >= 64, frame + ' encolheu');
      assert.ok(sole.length > 0, frame + ' sem apoio');
      assert.ok(Math.abs((Math.min(...sole) + Math.max(...sole)) / 2 - pivot) <= 4, frame + ' desalinhado');
    }
  }
});

test('as formas de Madara e Hashirama Sábio usam as poses de cada técnica', () => {
  const variants = [
    ['madara', 'Susanoo Perfeito', ['Bola de Fogo', 'Chamas Majestosas']],
    ['madara-rinnegan', 'Tengai Shinsei', []],
    ['madara-seis-caminhos', 'Tsukuyomi Infinito', []],
    ['hashirama-sabio', 'Mil Mãos de Madeira', ['Estacas Mokuton', 'Raízes', 'Modo Sábio', 'Floresta Profunda']],
  ];
  for (const [id, ultimate, casts] of variants) {
    const hero = HEROES.find(hero => hero.id === id);
    const level = formAt(id).level;
    assert.equal(hero.ultimate, ultimate);
    const art = handSealArt(hero.family, level);
    assert.equal(art.path, `/assets/shinobi-motion/${hero.family}-${level}-casting-v1.png`);
    assert.equal(art.ultimate, true);
    assert.deepEqual(hero.techniques.filter(t => handGestureForTechnique(hero.family, level, t)).map(t => t.name).sort(), [...casts].sort());
  }
});

test('Haku, Gaara, Itachi e Kakashi escolhem o gesto pela técnica', () => {
  const gesture = (id, name) => {
    const hero = HEROES.find(h => h.id === id);
    const technique = hero.techniques.find(t => t.name === name);
    assert.ok(technique, name);
    return handGestureForTechnique(hero.family, formAt(id).level, technique);
  };
  assert.equal(gesture('haku', 'Senbon de Gelo'), 'one-hand');
  assert.equal(gesture('haku', 'Espelhos Demoníacos de Gelo'), true);
  assert.equal(gesture('haku', 'Shuriken'), false);
  for (const id of ['gaara', 'gaara-kazekage']) {
    assert.equal(gesture(id, 'Caixão de Areia'), true);
    assert.equal(gesture(id, 'Onda de Areia'), false);
  }
  assert.equal(gesture('gaara-alianca', 'Garra de Areia'), true);
  for (const id of ['itachi', 'itachi-akatsuki']) {
    assert.equal(gesture(id, 'Fênix de Fogo'), true);
    assert.equal(gesture(id, 'Corvos Ilusórios'), false);
  }
  assert.equal(gesture('itachi-akatsuki', 'Tsukuyomi'), false);
  assert.equal(gesture('kakashi', 'Dragão de Água'), true);
  assert.equal(gesture('kakashi', 'Raikiri'), false, 'usa a pose própria do golpe');
});

test('folhas de Jiraiya, Orochimaru, Kabuto e Shikamaru aparecem nos gestos corretos', () => {
  const recipes = [
    ['jiraiya', ['Invocação do Sapo'], ['Rasengan', 'Óleo Flamejante'], true],
    ['orochimaru', [], ['Espada Kusanagi', 'Serpentes Ocultas'], true],
    ['kabuto', ['Templo do Nirvana'], ['Bisturi de Chakra', 'Shuriken'], false],
    ['shikamaru', ['Possessão das Sombras', 'Prisão das Sombras'], ['Kunai Tática', 'Agulhas da Sombra'], true],
  ];
  for (const [id, withSheets, actions, ultimate] of recipes) {
    const hero = HEROES.find(hero => hero.id === id);
    const form = formAt(id).level;
    assert.equal(handSealArt(hero.family, form).ultimate, ultimate);
    for (const [names, expected] of [[withSheets, true], [actions, false]]) {
      for (const name of names) {
        const technique = hero.techniques.find(technique => technique.name === name);
        assert.ok(technique, name);
        assert.equal(handGestureForTechnique(hero.family, form, technique), expected, name);
      }
    }
  }
});

test('as novas evoluções usam gestos exclusivos para golpes, preparo de armas e controle', () => {
  for (const [id, primary, secondary = [], alternate] of expandedGestureForms) {
    const hero = HEROES.find(h => h.id === id);
    const form = formAt(id).level;
    const art = handSealArt(hero.family, form);
    assert.equal(art.ultimate, true, id);
    assert.equal(art.path, `/assets/shinobi-motion/${hero.family}-${form}-casting-v1.png`);
    assert.equal(art.alternate?.gesture, alternate, id);
    const gestures = hero.techniques.map(t => [t.name, handGestureForTechnique(hero.family, form, t)]);
    assert.deepEqual(gestures.filter(([, gesture]) => gesture === true).map(([name]) => name).sort(), [...primary].sort(), id);
    assert.deepEqual(gestures.filter(([, gesture]) => typeof gesture === 'string').map(([name]) => name).sort(), [...secondary].sort(), id);
  }
});

test('Hiraishin, canto, Rashōmon e técnicas sábias selecionam o gesto da própria versão', () => {
  const forms = [
    ['minato', 'Hiraishin em Cadeia', [['Kunai Hiraishin', true]]],
    ['jiraiya-sabio', 'Canto dos Sapos', [['Modo Sábio', 'sage-focus']]],
    ['orochimaru-som', 'Rashōmon Triplo', []],
    ['kabuto-sabio', 'Arte Sábia: Hakugeki', [['Muki Tensei', 'ox'], ['Hakugeki', true]]],
  ];
  for (const [id, ultimate, expected] of forms) {
    const hero = HEROES.find(hero => hero.id === id);
    const form = formAt(id).level;
    const art = handSealArt(hero.family, form);
    assert.equal(hero.ultimate, ultimate);
    assert.equal(art.ultimate, true);
    assert.equal(art.path, `/assets/shinobi-motion/${hero.family}-${form}-casting-v1.png`);
    const gestures = hero.techniques.map(technique => [technique.name, handGestureForTechnique(hero.family, form, technique)]);
    assert.deepEqual(gestures.filter(([, gesture]) => gesture).sort(), [...expected].sort(), id);
  }
});

test('selos, leque e marionetes usam a pose pelo gesto sem mudar a escola do golpe', () => {
  const recipes = [
    ['ino', ['Transferência de Mente'], ['Perturbação da Mente', 'Agulhas da Sombra']],
    ['kurenai', ['Árvore da Morte Ilusória'], ['Pétalas da Ilusão', 'Prisão das Sombras']],
    ['temari', ['Corte do Leque', 'Lâminas Cruzadas', 'Grande Vendaval', 'Tornado Cortante'], []],
    ['kankuro', ['Agulhas de Karasu', 'Kuroari'], ['Parede de Terra', 'Kunai Tática']],
  ];
  for (const [id, wanted, others] of recipes) {
    const hero = HEROES.find(hero => hero.id === id);
    const form = formAt(id).level;
    assert.equal(handSealArt(hero.family, form).ultimate, true, id);
    for (const [names, expected] of [[wanted, true], [others, false]]) {
      for (const name of names) {
        const technique = hero.techniques.find(t => t.name === name);
        assert.ok(technique, name);
        assert.equal(handGestureForTechnique(hero.family, form, technique), expected, name);
      }
    }
  }
  const kankuro = HEROES.find(h => h.id === 'kankuro');
  assert.equal(kankuro.techniques.find(t => t.name === 'Agulhas de Karasu').school, 'Taijutsu');
  const canvas = fs.readFileSync(new URL('../src/scene/GameCanvas.tsx', import.meta.url), 'utf8');
  assert.match(canvas, /const physicalPose=t\.school==='Taijutsu'&&!gesture;/);
  assert.match(canvas, /motion\?\.attack\(!academyContact&&\(physicalPose\|\|academyThrow\),[^,]+,false,pose,gesture,/);
});

test('Shino, Trio do Som, Tenten, Chōji, Kiba e Iruka usam seus gestos nas técnicas correspondentes', () => {
  const recipes = [
    ['shino', ['Enxame de Kikaichū', 'Esfera de Insetos']],
    ['dosu', ['Furadeira Ressonante', 'Vibração do Amplificador']],
    ['zaku', ['Ondas Cortantes de Ar', 'Ondas Cortantes Extremas']],
    ['kin', ['Ilusão dos Sinos']],
    ['tenten', []],
    ['choji', ['Jutsu de Expansão']],
    ['kiba', ['Presa sobre Presa']],
    ['iruka', ['Formação de Selamento']],
  ];
  for (const [id, names] of recipes) {
    const hero = HEROES.find(h => h.id === id);
    const form = formAt(id).level;
    const art = handSealArt(hero.family, form);
    assert.equal(art.ultimate, true, id);
    const png = decodePng('public' + art.path);
    assert.deepEqual([png.width, png.height], [416, 208], id);
    const gestures = hero.techniques.filter(t => handGestureForTechnique(hero.family, form, t));
    assert.deepEqual(gestures.map(t => t.name).sort(), [...names].sort(), id);
  }
});

test('as folhas Hyūga distinguem palmas, guarda do Byakugan e preparo do Kaiten', () => {
  const cases = [
    ['neji', ['Punho Gentil', 'Sessenta e Quatro Palmas']],
    ['hinata', ['Palmas Protetoras']],
    ['hanabi', ['Palma dos Oito Trigramas']],
    ['hiashi', ['Kaiten do Chefe Hyūga']],
  ];
  for (const [id, expected] of cases) {
    const hero = HEROES.find(h => h.id === id);
    const level = formAt(id).level;
    assert.equal(handSealArt(hero.family, level).ultimate, true, id);
    const gestures = hero.techniques.filter(t => handGestureForTechnique(hero.family, level, t));
    assert.deepEqual(gestures.map(t => t.name).sort(), [...expected].sort(), id);
    assert.ok(gestures.every(t => t.school === 'Taijutsu'), id);
  }
});

test('Sakura Genin usa o soco e Asuma distingue as lâminas das cinzas', () => {
  for (const [id, expected] of [
    ['sakura', { 'Punho da Folha': true, 'Shannaro!': true }],
    ['asuma', { 'Lâminas de Chakra': true, 'Cinzas Ardentes': 'ash' }],
  ]) {
    const hero = HEROES.find(h => h.id === id);
    const form = formAt(id).level;
    assert.equal(handSealArt(hero.family, form).ultimate, true, id);
    const gestures = Object.fromEntries(hero.techniques
      .map(t => [t.name, handGestureForTechnique(hero.family, form, t)])
      .filter(([, gesture]) => gesture));
    assert.deepEqual(gestures, expected, id);
  }
  assert.notEqual(handSealArt('sakura', 0).path, handSealArt('sakura', 1).path);
  assert.notEqual(handSealArt('sakura', 1).path, handSealArt('sakura', 15).path);
});

test('Sakura e Tsunade distinguem impacto, Byakugō e invocação por forma', () => {
  for (const [id, expected] of [
    ['sakura-shippuden', { 'Impacto de Sakura': true, 'Ruptura do Solo': true }],
    ['sakura-byakugou', { 'Impacto de Sakura': 'impact', 'Ruptura do Solo': 'impact', Byakugou: true, 'Golpe dos Cem Selos': 'impact' }],
    ['tsunade', {}],
    ['tsunade-byakugou', { Byakugou: true, 'Criação do Renascimento': true }],
  ]) {
    const hero = HEROES.find(h => h.id === id);
    const form = formAt(id).level;
    assert.equal(handSealArt(hero.family, form).ultimate, true, id);
    const gestures = Object.fromEntries(hero.techniques
      .map(t => [t.name, handGestureForTechnique(hero.family, form, t)])
      .filter(([, gesture]) => gesture));
    assert.deepEqual(gestures, expected, id);
  }
  assert.equal(handSealArt('tsunade', 15).path, '/assets/shinobi-motion/tsunade-15-casting-v1.png');
});

test('Sasuke e Kakashi distinguem os gestos de espada, raio e foco ocular por forma', () => {
  for (const [id, expected] of [
    ['sasuke-shippuden', { 'Espada Chidori': 'sword' }],
    ['sasuke-rinnegan', { Amaterasu: 'eye', Susanoo: 'eye' }],
    ['kakashi-hokage', { 'Púrpura Elétrica': true }],
    ['kakashi-dms', { 'Raikiri do Kamui': 'raikiri', Kamui: true, Susanoo: true }],
  ]) {
    const hero = HEROES.find(h => h.id === id);
    const form = formAt(id).level;
    assert.equal(handSealArt(hero.family, form).ultimate, true, id);
    const gestures = Object.fromEntries(hero.techniques
      .map(t => [t.name, handGestureForTechnique(hero.family, form, t)])
      .filter(([, gesture]) => gesture));
    assert.deepEqual(gestures, expected, id);
  }
});

test('todas as formas da primeira temporada têm arte própria de técnica ou Taijutsu', () => {
  for (const id of Object.keys(SEASON_ROSTER)) {
    const hero = HEROES.find(h => h.id === id);
    assert.ok(hero, id);
    const { family } = hero;
    const { level } = formAt(id);
    if (family === 'lee' || family === 'guy') {
      assert.equal(actionArt(family, level).kind, 'taijutsu', id);
    } else {
      assert.ok(handSealArt(family, level), id);
    }
  }
});

test('Guardião e Mega Elite iniciam a pose quando abre a preparação da técnica', () => {
  const canvas = fs.readFileSync(new URL('../src/scene/GameCanvas.tsx', import.meta.url), 'utf8');
  assert.match(canvas, /const previousCast=enemy\.boss\?\.cast;\s*const casting=enemy\.boss\?bossCombat\.update/);
  assert.match(canvas, /if\(motion&&cast&&cast!==previousCast\)\{/);
  assert.match(canvas, /motion\.attack\(false,left,cast\.ultimate,pose,seal,back,cast\.total\/\(enemy\.bossAttackRate\?\?1\)\)/);
  assert.doesNotMatch(canvas, /cast\.windup<=\.2/);
});
