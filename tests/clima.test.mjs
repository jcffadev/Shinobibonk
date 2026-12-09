// Eventos de clima (Rodada 63): Zabuza faz os selos à vista antes da Névoa Oculta — regras puras + ligação no jogo.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { castProgress, blendFog, mistHides, isChanneling, CLEAR_FOG, CAST_DISTANCE } from '../src/game/weatherCast.ts';
import { WEATHER_EVENTS } from '../src/game/maps.ts';
import { handSealArt } from '../src/game/directionalArt.ts';
import { decodePng, cellShape } from '../scripts/audit-walk-sheets.mjs';

const canvas = fs.readFileSync(new URL('../src/scene/GameCanvas.tsx', import.meta.url), 'utf8');
const mist = WEATHER_EVENTS.mist;

test('Névoa do Zabuza tem conjuração com fala e duração', () => {
  assert.deepEqual(mist.elites, ['zabuza']);
  assert.ok(mist.cast && mist.cast.seconds >= 1.5 && mist.cast.seconds <= 4, `duração ${mist.cast?.seconds}`);
  assert.match(mist.cast.line, /Kirigakure no Jutsu/);
});

test('progresso dos selos: 0 no início, 1 no fim, sempre subindo', () => {
  const s = mist.cast.seconds, end = 100;
  assert.ok(Math.abs(castProgress(end - s, end, s)) < 1e-12, "começa em 0");
  assert.equal(castProgress(end, end, s), 1);
  assert.equal(castProgress(end + 5, end, s), 1);
  assert.equal(castProgress(50, undefined, s), 1, 'sem conjuração = névoa cheia');
  let last = -1;
  for (let t = end - s; t <= end; t += .05) { const k = castProgress(t, end, s); assert.ok(k >= last - 1e-12 && k >= 0 && k <= 1); last = k; }
});

test('névoa engrossa aos poucos: começa aberta e termina na névoa do evento', () => {
  assert.deepEqual(blendFog(mist, 0), CLEAR_FOG);
  assert.deepEqual(blendFog(mist, 1), { near: mist.near, far: mist.far });
  const mid = blendFog(mist, .5);
  assert.ok(mid.far < CLEAR_FOG.far && mid.far > mist.far);
});

test('inimigos só somem na névoa depois dos selos', () => {
  const event = { id: 'mist', elite: 'zabuza', castEnd: 100 };
  assert.equal(mistHides(event, 99), false, 'durante os selos todo mundo continua visível');
  assert.equal(mistHides(event, 100), true);
  assert.equal(mistHides({ id: 'snow', elite: 'haku' }, 500), false, 'só a névoa esconde');
  assert.equal(mistHides(undefined, 10), false);
  assert.equal(mistHides({ id: 'mist', elite: 'zabuza' }, 0), true, 'save antigo sem conjuração: névoa direta');
});

test('Zabuza fica parado fazendo os selos (e só ele)', () => {
  const event = { id: 'mist', elite: 'zabuza', castEnd: 100 };
  assert.equal(isChanneling(event, 'zabuza', 99), true);
  assert.equal(isChanneling(event, 'zabuza', 100), false);
  assert.equal(isChanneling(event, 'haku', 99), false);
  assert.equal(isChanneling(undefined, 'zabuza', 0), false);
});

test('selos do Zabuza: a folha tem preparo e selo distintos de frente e de costas', () => {
  const art=handSealArt('zabuza', 1);
  assert.deepEqual(art,{path:'/assets/shinobi-motion/zabuza-seal-v1.png',row:0});
  const image=decodePng(new URL('../public'+art.path,import.meta.url));
  assert.deepEqual([image.width,image.height],[1280,1280]);
  const shapes=[0,1,2,3].map(col=>cellShape(image,col*320,0,320,320));
  assert.ok(shapes.every(shape=>!shape.empty));
  assert.equal(new Set(shapes.map(shape=>shape.asym)).size,4);
  assert.ok(handSealArt('naruto',1));
  assert.equal(handSealArt('haku',1).alternate.gesture, 'one-hand');
});

test('GameCanvas: Zabuza surge à vista, faz selos, névoa engrossa e só depois esconde', () => {
  assert.ok(CAST_DISTANCE > 3 && CAST_DISTANCE < 12);
  assert.match(canvas, /const distance=w\.cast\?CAST_DISTANCE:8;\s*const spot=solids\.safeSpot\(THREE\.MathUtils\.clamp\(player\.position\.x\+v1\.x\*distance/, 'aparece à frente do jogador, dentro da tela (fora das casas desde 27/11/2026)');
  assert.match(canvas, /castEnd:w\.cast\?elapsed\+w\.cast\.seconds:undefined/);
  assert.match(canvas, /eventToast=w\.cast\?w\.cast\.line:/, 'fala da técnica');
  assert.match(canvas, /const channeling=!hagoromoEvent&&enemy===weatherOpponent&&isChanneling\(weatherEvent,enemy\.heroId,elapsed\);[^\n]*const stunned=channeling\|\|/, 'parado durante os selos');
  assert.match(canvas, /if\(channeling&&motion\)\{[^}]*motion\.attack\(false,left,true,undefined,true,back\);/, 'repete os selos');
  assert.match(canvas, /blendFog\(active,castProgress\(elapsed,weatherEvent\?\.castEnd/, 'névoa engrossando');
  assert.ok(!/weatherEvent\?\.id==='mist'/.test(canvas), 'toda verificação de névoa passa por mistHides');
});

test('névoa do Zabuza: branca e densa, todos aparecem a até 3 m e não dá para fixar alvo (rodada 96)', async () => {
  const { ZABUZA_MIST, mistVisibility, canLockTarget } = await import('../src/game/zabuzaMist.ts');
  const { WEATHER_EVENTS } = await import('../src/game/maps.ts');
  assert.equal(ZABUZA_MIST.reveal, 3);
  assert.equal(mistVisibility(2.9), 1); assert.equal(mistVisibility(ZABUZA_MIST.reveal + ZABUZA_MIST.fade), 0);
  assert.ok(mistVisibility(ZABUZA_MIST.reveal + ZABUZA_MIST.fade / 2) > 0 && mistVisibility(ZABUZA_MIST.reveal + ZABUZA_MIST.fade / 2) < 1, 'some suave');
  assert.equal(canLockTarget(true), false); assert.equal(canLockTarget(false), true);
  const mist = WEATHER_EVENTS.mist, rgb = [1, 3, 5].map(i => parseInt(mist.sky.slice(i, i + 2), 16));
  assert.ok(rgb.every(c => c > 200), 'névoa branca'); assert.ok(mist.far <= 6, 'densa: ofusca tudo');
  assert.match(canvas, /const near=enemyList\.filter\(e=>Math\.hypot\([^)]*\)<ZABUZA_MIST\.reveal\+ZABUZA_MIST\.fade\);/, 'todos os personagens perto aparecem');
  assert.ok(canvas.includes("if(!canLockTarget(zabuzaMistActive)){eventToast='Névoa do Zabuza: não dá para fixar alvo.';return;}"), 'não fixa alvo');
  assert.ok(canvas.includes("if(lockedTarget&&!canLockTarget(zabuzaMistActive)){lockedTarget=null;"), 'perde o alvo fixado');
  assert.ok(canvas.includes('zabuzaMistActive=mistHides(weatherEvent,elapsed)&&!!liveWeatherOpponent();'), 'só com o Zabuza vivo');
});

test('eventos de clima sorteados por zona: podem não acontecer, podem repetir em outra zona e não se sobrepõem (rodada 96)', async () => {
  const { planZoneWeather, WEATHER_ZONE, WEATHER_BY_MAP } = await import('../src/game/maps.ts');
  let none = 0, some = 0;
  for (let k = 0; k < 400; k++) {
    let seed = k * 2654435761 % 2147483647 + 1; const rng = () => (seed = seed * 48271 % 2147483647) / 2147483647;
    const plan = planZoneWeather(WEATHER_BY_MAP.nevoa, 600, rng);
    if (!plan.length) none++; else some++;
    for (const p of plan) assert.ok(p.at >= 600 + WEATHER_ZONE.from, 'dentro da zona');
    for (let i = 1; i < plan.length; i++) assert.ok(plan[i].at - plan[i - 1].at >= WEATHER_ZONE.gap - 1e-6, 'sem sobreposição');
    assert.ok(new Set(plan.map(p => p.id)).size === plan.length, 'cada evento no máximo 1 vez por zona');
  }
  assert.ok(none > 20 && some > 200, `zonas sem evento: ${none}, com evento: ${some}`);
  assert.deepEqual(planZoneWeather(['mist'], 0, () => 0).map(p => p.id), ['mist'], 'sorteio baixo acontece');
  assert.deepEqual(planZoneWeather(['mist'], 0, () => .99), [], 'sorteio alto não acontece');
  assert.ok(canvas.includes('zoneStart=elapsed;weatherPlan=planZoneWeather(WEATHER_BY_MAP[mapId],zoneStart);'), 'novo sorteio a cada zona (pode haver 2 Zabuzas)');
  assert.match(canvas,/const next=weatherPlan\.shift\(\)!;\s*if\(!startWeather\(next.id\)\)/,'só o que foi sorteado acontece');
  for(const ids of Object.values(WEATHER_BY_MAP))assert.deepEqual(ids,['mist','snow','sand']);
  assert.match(canvas,/!enemy\.youth&&!enemy\.weatherElite\)\{const pending/,'Mega de clima não entra na fila de captura');
  assert.match(canvas,/elite\.weatherElite=true;elite\.seen=true;/,'retomar preserva a origem do Mega');
  assert.match(canvas,/weatherPlan\.push\(next\)/,'nova tentativa se o teto impediu o nascimento');
  assert.match(canvas,/liveWeatherOpponent=\(\)=>weatherOpponent&&enemyList\.includes\(weatherOpponent\)/,'o clima pertence ao próprio ator, mesmo que haja duas versões iguais');
  assert.match(canvas,/until:elapsed\+WEATHER_EVENT_DURATION,elite:/,'a conjuração entra nos 60 s do encontro');
});
