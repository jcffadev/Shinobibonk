import type { Element, Shape, Technique } from './heroes.ts';
import { finiteBossHp, guardianArmor, guardianVitality, GUARDIAN_RULES } from './missions.ts';
import { ZONE_SECONDS } from './worldScale.ts';

const attack = (name: string, shape: Shape, element: Element, color: string, power: number, range: number, slow = false): Technique =>
  ({ name, shape, element, color, power, range, school:'Ninjutsu', cooldown:0, statusChance:0, unlockLevel:1, slow });

export const BIJUU = [
  { id:'shukaku', name:'Shukaku', attacks:[attack('Selo Fúnebre de Areia','Área','Areia','#e2ba7f',1.7,2.5,true),attack('Projéteis de Vento','Em V','Vento','#b3ead3',1.45,9)] },
  { id:'matatabi', name:'Matatabi', attacks:[attack('Rugido de Chamas Azuis','Cone','Fogo','#69c9ff',1.8,6),attack('Garras Flamejantes','Linha','Fogo','#81e5ff',1.5,9)] },
  { id:'isobu', name:'Isobu', attacks:[attack('Corais da Três Caudas','Área','Água','#ff9b9f',1.65,2.5,true),attack('Investida da Carapaça','Linha','Água','#75cbd9',1.95,10)] },
  { id:'son-goku', name:'Son Gokū', attacks:[attack('Erupção de Lava','Área','Fogo','#ff6e39',2.1,2.7),attack('Onda de Rocha Fundida','Onda','Terra','#ef9660',1.55,5)] },
  { id:'kokuo', name:'Kokuō', attacks:[attack('Investida de Chifres','Linha','Neutro','#ede7f2',2,11),attack('Vapor Escaldante','Cone','Água','#cbd4f5',1.65,6,true)] },
  { id:'saiken', name:'Saiken', attacks:[attack('Nuvem Corrosiva','Área','Sombra','#c8e67a',1.8,2.8,true),attack('Jato Alcalino','Cone','Água','#b6df9e',1.7,7)] },
  { id:'chomei', name:'Chōmei', attacks:[attack('Nuvem de Escamas','Área','Neutro','#dbf480',1.6,3,true),attack('Rasante Alada','Em V','Neutro','#a5e97e',1.75,11)] },
  { id:'gyuki', name:'Gyūki', attacks:[attack('Turbilhão de Tentáculos','Onda','Neutro','#e99aa4',1.9,5.6),attack('Nuvem de Tinta','Área','Sombra','#ab91d9',1.65,2.8,true)] },
  { id:'kurama', name:'Kurama', attacks:[attack('Varredura das Nove Caudas','Onda','Neutro','#ffab5b',2,5.6),attack('Garra de Chakra','Em V','Neutro','#ffd175',1.8,10)] },
];

export const BIJUU_BY_ID = Object.fromEntries(BIJUU.map(beast=>[beast.id,beast])) as Record<string, typeof BIJUU[number]>;
/** Sorteio estável por missão, zona e círculo. O Jūbi pertence ao evento futuro. */
export function altarBijuu(seed:number, zone:number, circle:number) {
  let value=seed^Math.imul(zone,0x9e3779b1)^Math.imul(circle+1,0x85ebca77);
  value=Math.imul(value^(value>>>16),0x7feb352d);
  value=Math.imul(value^(value>>>15),0x846ca68b);
  return BIJUU[((value^(value>>>16))>>>0)%BIJUU.length];
}

export const JUUBI_EVENT_ART = {
  id: 'juubi', name: 'Jūbi', tails: 10,
  sheet: '/assets/bijuu/juubi-motion-v1.png',
  columns: 4, rows: 2,
  poses: ['repouso', 'passo', 'preparo', 'rugido'] as const,
  rowsByView: { front: 0, back: 1 },
} as const;

export const BIJUU_BOMB = attack('Bijūdama','Área','Sombra','#dfb2ff',2.8,3.3);
export const beastPhase = (ratio: number) => ratio > 2/3 ? 1 : ratio > 1/3 ? 2 : 3;
/**
 * Bijū incontrolável e com fúria (25/11/2026 — pedido do usuário: "as bijuus tem resistência aos status/atordoamentos/
 * congelamentos, elas tomam o dano, tomam o status, mas tem status 'incontrolável', faça elas terem fases e ao você atingir a
 * fase, ela toma um stunzinho que você pode bater nela sem ela devolver dano, mas ela entra em furia e recebe mais dano e mais
 * armadura"). Ao trocar de fase (2/3 e 1/3 da vida), a Bijū fica `stunSeconds` atordoada (sem andar nem atacar) e depois
 * entra em fúria: cada fase além da 1ª soma `damagePerPhase` ao dano dela e fecha `armorPerPhase` do dano que ainda passa.
 */
export const BIJUU_FURY = { stunSeconds: 3, damagePerPhase: .25, armorPerPhase: .3 };
/** Fúria = fases depois da 1ª (0, 1 ou 2). */
export const bijuuFury = (phase: number) => Math.max(0, Math.min(2, phase - 1));
export const furyDamage = (fury: number) => 1 + BIJUU_FURY.damagePerPhase * Math.max(0, fury);
export const furyDefense = (base: number, fury: number) => 1 - (1 - base) * (1 - BIJUU_FURY.armorPerPhase) ** Math.max(0, fury);
export const rollBijuu = (rng = Math.random) => BIJUU[Math.min(BIJUU.length-1,Math.floor(rng()*BIJUU.length))];
/** Lamens da Bijū no portal (26/11/2026: 180 → 60 por dificuldade e no máximo 3 planos contados, para a vitória completa no
 * Kage ficar perto de 3 mil Lamens no total — antes 9 planos somados nas 3 zonas davam ×3,97). */
export const BIJUU_LAMENS = { base: 60, perPlan: .33, maxPlans: 3 };
export const bijuuLamens = (difficulty: number, plans: number) => Math.round(BIJUU_LAMENS.base * difficulty * (1 + BIJUU_LAMENS.perPlan * Math.max(0, Math.min(BIJUU_LAMENS.maxPlans, plans))));

/** Páginas dianteiras na ordem de BIJUU. */
export const BIJUU_FRONT_SHEETS = [
  '/assets/bijuu/motion-v1-1.png',
  '/assets/bijuu/motion-v1-2.png',
  '/assets/bijuu/motion-v1-3.png',
] as const;

export const BIJUU_SPAWN_DISTANCE = 7;
export function bijuuSpawnPoint(x: number, z: number, yaw: number) {
  return { x: x - Math.sin(yaw) * BIJUU_SPAWN_DISTANCE, z: z - Math.cos(yaw) * BIJUU_SPAWN_DISTANCE };
}

/** Páginas traseiras na ordem de BIJUU. Cada linha tem dois passos, preparação e recuo. */
export const BIJUU_BACK_SHEETS: (string | undefined)[] = [
  '/assets/bijuu/motion-costas-v1-1.png',
  '/assets/bijuu/motion-costas-v1-2.png',
  '/assets/bijuu/motion-costas-v1-3.png',
];
/** Página da folha (0, 1, 2) e linha dentro dela para a bijū `index` de BIJUU. */
export const bijuuSheetCell = (index: number) => ({ page: Math.floor(index / 3), row: index % 3 });
/**
 * Vista de costas com histerese (mesma regra do jogador): andando para longe da câmera (`away` > 0,26) vira de costas;
 * volta de frente abaixo de 0,1; parada mantém a última vista. `away` = cosseno entre o passo e a direção "para dentro
 * da tela" no chão.
 */
export function bijuuFacesAway(previous: boolean, away: number | undefined) {
  if (away === undefined) return previous;
  if (away > .26) return true;
  if (away < .1) return false;
  return previous;
}

/**
 * Vida e defesa da Bijū na arena (usadas pelo GameCanvas e pelo simulador de chefes, scripts/simulate-bosses.mjs).
 * HP: `hpMultiplier` × o Guardião da zona 3 no mesmo tempo de Final Swarm, sem teto (trilhões e quadrilhões valem).
 * Defesa: `armorMultiplier` × a armadura BRUTA do Guardião equivalente, convertida em redução `a/(100+a)` — nunca chega
 * a 100%, então todo golpe desconta vida.
 */
/** Decisão do usuário (25/11/2026, após a medição de scripts/simulate-bosses.mjs): "3× e planos só da zona" — armadura
 * 3× a do Guardião equivalente (antes 1,35×) e só os planos da zona 3 (até 3) pesam na Bijū (antes: a missão inteira, até 9). */
export const BIJUU_RULES = { hpMultiplier: 2.4, minHp: 4600, armorMultiplier: 3 };
/** Planos do Shikamaru que valem para a Bijū: só os da última zona, no máximo 3. */
export const bijuuPlans = (zonePlans: number) => Math.max(0, Math.min(GUARDIAN_RULES.shikamaruMaxPlans, zonePlans));
export function bijuuVitality(threatHp: number, runSeconds: number, overtimeSeconds: number) {
  return finiteBossHp(Math.max(BIJUU_RULES.minHp, Math.round(guardianVitality(threatHp, runSeconds, ZONE_SECONDS + overtimeSeconds, overtimeSeconds, 3) * BIJUU_RULES.hpMultiplier)));
}
export function bijuuDefense(runSeconds: number, overtimeSeconds: number, plans: number, armorMultiplier: number = BIJUU_RULES.armorMultiplier) {
  const armor = guardianArmor(runSeconds, false, overtimeSeconds, 3, plans) * armorMultiplier;
  return armor / (100 + armor);
}
