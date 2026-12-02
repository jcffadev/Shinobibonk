/**
 * Tipos de inimigo (regra do usuário em 06/11/2026). Valores provisórios; os multiplicadores do debug (tuning.ts)
 * valem como base Genin e as dificuldades seguintes multiplicam por cima (MISSION_TIER).
 * - normal: EXP/Ryu/Chakra normais.
 * - elite (contorno amarelo): não captura, mais forte, mais defesa, sem habilidades; mais Ryu/Chakra/EXP (pelo HP e pela dificuldade).
 * - mega: Mega Elite, pode ser selado como ajudante da run (NÃO libera na conta), muito mais forte e resistente, sem habilidades.
 * - account: "Shinobi para selar": libera o shinobi na CONTA; não dá buff nem EXP nem drops.
 * Guardião (chefe da zona) e Naruto Totem têm regras próprias e mantêm as técnicas de chefe.
 * defense = fração do dano recebido que é bloqueada (0,3 = recebe 70%).
 */
export type EnemyTier = 'normal' | 'elite' | 'mega' | 'account';
export const ENEMY_TIERS: Record<EnemyTier, { hp: number; damage: number; defense: number; speed: number; loot: number }> = {
  normal: { hp: 13, damage: 1, defense: 0, speed: 1, loot: 1 }, // Rodada 76: 22 → 13 (só o comum; elites/mega/chefes iguais)
  elite: { hp: 95, damage: 1.6, defense: .3, speed: 1.25, loot: 3 },
  mega: { hp: 420, damage: 2.6, defense: .55, speed: .95, loot: 9 },
  account: { hp: 180, damage: 1.5, defense: .25, speed: 1, loot: 0 },
};
/** Chance de um inimigo comum surgir como elite amarelo (× tuning.eliteRate). */
/** Armas comuns em m/s. A duração mantém o alcance anterior de cada arma. */
export function commonEnemyProjectile(fuma: boolean) {
  const speed = fuma ? 6.8 : 10.2;
  return { speed, life: (fuma ? 10 : 15) / speed };
}

export const ELITE_CHANCE = .08;
/**
 * Começo suave dos elites (25/11/2026 — usuário: "Diminuir um pouco a quantidade de elites que spawnam no começo do jogo, pelo
 * menos 1m30 mais suavizado o spawn deles"): a chance começa em `start` do valor cheio e sobe em curva suave até `seconds`.
 */
export const ELITE_OPENING = { start: .25, seconds: 90 };
export function eliteOpening(runSeconds: number) {
  const x = Math.max(0, Math.min(1, runSeconds / ELITE_OPENING.seconds)), smooth = x * x * (3 - 2 * x);
  return ELITE_OPENING.start + (1 - ELITE_OPENING.start) * smooth;
}
export const eliteSpawnChance = (rate = 1, bonus = 0, runSeconds = Infinity) => Math.min(1, Math.max(0, ELITE_CHANCE * rate * (1 + bonus) * eliteOpening(runSeconds)));
/** Drops base de um inimigo normal (EXP, Ryu, Chakra) e chances. Elites e mega elites garantem Ryu e Chakra. */
export const BASE_LOOT = { xp: 5, ryu: 3, chakra: 9, ryuChance: .72, chakraChance: .28 }; // Rodada 48 — XP por mob alta (8→5), pedido do usuário; drop por abate segue garantido
/** Peso da dificuldade da missão no tamanho dos drops: tier^0,5 (Genin 1, Chunin 1,18, Jonin 1,38, Kage 1,61). */
export function missionLootFactor(tier: number) { return Math.sqrt(Math.max(1, tier)); }
/** Rodada 76: a XP por abate não cresce com a dificuldade (o Kage subia de nível mais rápido e sobrevivia MAIS que o Genin); Ryu e chakra seguem com missionLootFactor. */
export function xpLoot(loot: number, missionTier: number) { return loot / missionLootFactor(missionTier); }
/**
 * Multiplicador de saque de um tier: base do tier × peso do HP real (HP atual do inimigo ÷ HP de um normal no mesmo momento)^0,35
 * × dificuldade da missão. O expoente baixo faz o HP pesar sem explodir os valores.
 */
export function lootScale(tier: EnemyTier, maxHp: number, normalHp: number, missionTier: number) {
  if (tier === 'account') return 0;
  const hpWeight = tier === 'normal' ? 1 : Math.pow(Math.max(1, maxHp / Math.max(1, normalHp * ENEMY_TIERS[tier].hp / ENEMY_TIERS.normal.hp)), .35);
  return ENEMY_TIERS[tier].loot * hpWeight * missionLootFactor(missionTier);
}

export const OPENING_MEGA_MAX_HP = 3000;

export function capMegaEliteHp(hp: number, openingMega: boolean) {
  return openingMega ? Math.min(hp, OPENING_MEGA_MAX_HP) : hp;
}

/** Vida dos Mega Elites pela ameaça e pelo tempo da zona, com ±5% por nascimento. */
export function megaEliteHp(seconds: number, threatMultiplier: number, rng = Math.random, openingMega = false) {
  const hp = Math.round(9500 * (1 + (rng() - .5) * .1) * 2 ** (Math.max(0, seconds - 55) / 80) * threatMultiplier);
  return capMegaEliteHp(hp, openingMega);
}

/** 4 a 6 encontros distribuídos ao longo da zona, com variação dentro de cada janela. */
export function rollMegaSchedule(rng=Math.random) {
  const count=4+Math.floor(rng()*3);
  const interval=465/(count-1);
  return Array.from({length:count},(_,index)=>index===0?42+26*rng():52+index*interval+(rng()-.5)*interval*.58);
}

/** Elites ganham a vida completa do tipo após cinco minutos de zona. */
export function eliteHpRamp(tier: EnemyTier, zoneSeconds: number) {
  const initial = tier === 'elite' ? .45 : 1;
  const progress = Math.min(1, Math.max(0, zoneSeconds) / 300);
  return initial + (1 - initial) * progress;
}

export const ENEMY_XP_MULTIPLIER = .88;

/** O relógio total da missão continua contando na troca de zona. */
export function xpDropValue(loot: number, zoneBonus: number, elapsed: number) {
  return Math.round(BASE_LOOT.xp * ENEMY_XP_MULTIPLIER * loot * zoneBonus * xpTimeScale(elapsed));
}

/**
 * Inimigo preso perto do jogador (25/11/2026 — pedido do usuário: "Verificar o personagem grudado na cerca, não tomar dano e
 * ficar imortal"). Se um inimigo corpo a corpo está a menos de `range` m e passa `seconds` s sem chegar mais perto (cerca,
 * parede, terreno), ele ataca de onde está: o alcance vira a distância atual + `slack`.
 */
export const STUCK_REACH = { range: 3, seconds: 1, progress: .15, slack: .2 };
export type StuckTrack = { closest?: number; since?: number };
/** Atualiza o rastro do inimigo e devolve o alcance do golpe neste quadro. */
export function stuckReach(track: StuckTrack, distance: number, reach: number, now: number) {
  const r = STUCK_REACH;
  if (distance > r.range || distance <= reach) { track.closest = undefined; track.since = undefined; return reach; }
  if (track.closest === undefined || distance < track.closest - r.progress) { track.closest = distance; track.since = now; return reach; }
  return now - (track.since ?? now) >= r.seconds ? Math.max(reach, distance + r.slack) : reach;
}

/**
 * Dano que o jogador recebe (25/11/2026 — pedido do usuário: "Seria o teto por golpe, como nosso jogo tem muito mais monstros
 * do que nosso jogo referência, temos que nerfar o dano dos monstros, menos dos megas/bosses/bijuus... Nerf 30% do dano de
 * todos"). Depois da armadura:
 * - horda (comuns e elites, inclusive kunai e fūma): −30% (`hordeDamage`);
 * - horda e Mega Elites (golpes e técnicas, inclusive a Ultimate): no máximo `capShare` da vida máxima por golpe;
 * - Guardião e Bijū: sem nerf e sem teto.
 */
export const PLAYER_HIT_RULES = { hordeDamage: .7, capShare: .4 };
export type HitSource = 'horde' | 'mega' | 'boss';
export function playerHitDamage(afterArmor: number, maxHp: number, source: HitSource) {
  const scaled = source === 'horde' ? afterArmor * PLAYER_HIT_RULES.hordeDamage : afterArmor;
  return source === 'boss' ? scaled : Math.min(scaled, PLAYER_HIT_RULES.capShare * Math.max(1, maxHp));
}

/**
 * XP do monstro ao longo da partida (02/12/2026 — usuário: "a experiencia dos monstros também deve subir ao passar do tempo, para o
 * leveling continuar progressivo, no final o que vai dizer se o personagem upa ou não é ele conseguir matar os monstros, que no late
 * late game ficará mais dificil"). Antes: +7,5% por minuto depois dos 3 min, em linha reta (×3 aos 30 min), enquanto o XP pedido por
 * nível cresce cada vez mais — o nível travava mesmo matando a horda toda. Agora o ganho é composto: ×1,045 por minuto depois dos
 * 3 min. Valores PROPOSTOS, medidos no scripts/simulate-run.mjs.
 */
export const XP_TIME = { after: 3, perMinute: .045 } as const;
export const xpTimeScale = (elapsed: number) => (1 + XP_TIME.perMinute) ** Math.max(0, elapsed / 60 - XP_TIME.after);
