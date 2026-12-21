// Gera server/coopHeroes.mjs: a ficha do cooperativo de cada shinobi da temporada, a partir dos dados reais do jogo.
// 21/12/2026 — usuário: "veja porque não é possível selecionar todos os personagens que temos disponiveis para jogar no modo
// cooperativo... Deveria ele entender o que tem disponivel na conta... Só ta dando para escolher os 3 iniciais."
// Uso: node scripts/gen-coop-heroes.mjs [--check]  (--check só confere se o arquivo está em dia)
import fs from 'node:fs';
import { HERO_BY_ID } from '../src/game/heroes.ts';
import { SEASON_ROSTER } from '../src/game/season.ts';

/**
 * Regras da ficha (servidor simplificado: ataque automático, investida e ultimate em área):
 * - Naruto, Sasuke e Sakura da Academia mantêm os valores calibrados pelo Codex;
 * - os outros partem do Naruto Academia e escalam pela raiz quadrada da razão de vida, dano e velocidade do jogo (ganho
 *   comprimido, para um Kage não atropelar as três hordas);
 * - alcance pela forma da 1ª técnica de ataque e recarga pela recarga dela.
 */
export const COOP_BASE = { hp: 57, damage: 14, speed: 7.2 };
export const COOP_TUNED = {
  naruto: { hp: 57, damage: 14, range: 6.2, cooldown: .66, speed: 7.2 },
  'sasuke-academia': { hp: 53, damage: 17, range: 7, cooldown: .76, speed: 7.4 },
  'sakura-academia': { hp: 66, damage: 19, range: 4.2, cooldown: .60, speed: 7 },
};
const RANGE_BY_SHAPE = { 'Corpo a corpo': 3.8, Cone: 4.6, 'Área': 5.6, 'Órbita': 5.6, 'Projétil': 6.8, Linha: 6.8, 'Em V': 6.8, Onda: 6.8 };
const round = (value, digits) => Math.round(value * 10 ** digits) / 10 ** digits;

export function coopStats(id) {
  const hero = HERO_BY_ID[id], ref = HERO_BY_ID.naruto;
  if (!hero) return undefined;
  const color = hero.color;
  if (COOP_TUNED[id]) return { ...COOP_TUNED[id], color, name: hero.name };
  const attack = hero.techniques.find(t => !t.setup) ?? hero.techniques[0];
  const ratio = (a, b) => Math.sqrt(Math.max(.1, a / b));
  return {
    hp: Math.round(COOP_BASE.hp * ratio(hero.base.hp, ref.base.hp)),
    damage: round(COOP_BASE.damage * ratio(hero.base.damage, ref.base.damage), 1),
    range: RANGE_BY_SHAPE[attack.shape] ?? 5.6,
    cooldown: round(Math.max(.55, Math.min(.85, .5 + .1 * attack.cooldown)), 2),
    speed: round(COOP_BASE.speed * ratio(hero.base.speed, ref.base.speed), 2),
    color, name: hero.name,
  };
}

export function coopTable() {
  return Object.fromEntries(Object.keys(SEASON_ROSTER).filter(id => HERO_BY_ID[id]).sort().map(id => [id, coopStats(id)]));
}

export function coopModule() {
  return '// Gerado por scripts/gen-coop-heroes.mjs a partir dos dados do jogo (elenco da temporada). Não editar à mão.\n'
    + 'export const COOP_STATS = Object.freeze(' + JSON.stringify(coopTable(), null, 1) + ');\n';
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop())) {
  const target = new URL('../server/coopHeroes.mjs', import.meta.url), text = coopModule();
  if (process.argv.includes('--check')) {
    const now = fs.existsSync(target) ? fs.readFileSync(target, 'utf8').replace(/\r\n/g, '\n') : '';
    if (now !== text) { console.error('server/coopHeroes.mjs desatualizado: rode node scripts/gen-coop-heroes.mjs'); process.exit(1); }
    console.log('server/coopHeroes.mjs em dia');
  } else { fs.writeFileSync(target, text); console.log('server/coopHeroes.mjs: ' + Object.keys(coopTable()).length + ' shinobis'); }
}
