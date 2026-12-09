export const SASUKE_WAR_ID = 'sasuke-rinnegan';

const prefix = '/assets/shinobi-motion/sasuke-guerra';

export const SASUKE_WAR_ART = {
  portrait: '/assets/shinobis/sasuke-guerra-retrato-v1.png',
  run: { path: `${prefix}-corrida-v1.png`, rows: 8, firstRow: 0, leftRows: [0, 1, 5, 6, 7] },
  action: { path: `${prefix}-poses-v1.png`, rows: 4, firstRow: 0, leftRow: 2 },
  acrobatics: `${prefix}-acrobacias-v1.png`,
  chidori: `${prefix}-chidori-v1.png`,
  eye: `${prefix}-olhar-v1.png`,
  defeat: '/assets/shinobi-defeat/sasuke-rinnegan-derrota-v2.png',
} as const;

export const isSasukeWarForm = (family: string, level: number) => family === 'sasuke' && level === 30;
