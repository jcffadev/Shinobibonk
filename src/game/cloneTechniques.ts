import { extraStrikes } from './altarRewards.ts';

export const SEXY_JUTSU = {
  name: 'Jutsu Sexy',
  runSheet: '/assets/shinobi-motion/jutsu-sexy-corrida-v1.png',
  icon: '/assets/inventory/skill-jutsu-sexy-v1.png',
  impactRadius: 1.2,
  color: '#ff99bf',
} as const;

export const CLONE_COUNT_CAP = 12;

/** As técnicas com clones usam a mesma regra de quantidade e chance dos projéteis. */
export function techniqueCloneCount(projectiles: number, chance: number, rng = Math.random) {
  return 1 + extraStrikes(projectiles, chance, false, rng);
}
