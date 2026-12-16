// Uma chave por figurino. Nunca permitir que outra forma herde a roupa junto com o golpe.
type Recipe = readonly [forms: string, techniques: string, suffix: string];
const recipes: Recipe[] = [
  ['pain-1 nagato-1', 'Bansho Tenin', 'tenin'],
  ['pain-1 nagato-1', 'Chibaku Tensei', 'chibaku'],
  ['minato-1 minato-15 naruto-10 naruto-25 jiraiya-1', 'Rasengan', 'rasengan'],
  ['naruto-70', 'Rasengan do Sétimo Hokage', 'rasengan'],
  ['tsunade-1 tsunade-15 tsunade-30', 'Chute Celestial', 'calcanhar'],
  ['kakashi-1 kakashi-25', 'Raikiri', 'raikiri'],
  ['kakashi-25', 'Corte Relâmpago', 'raikiri'],
  ['gengetsu-1', 'Suiton: Pistola de Água', 'mizudeppo'],
  ['neji-1', 'Kaiten', 'kaiten'],
  ['hinata-1 hinata-15 hinata-30', 'Punho Gentil', 'juuken'],
  ['hinata-15 hinata-30', 'Palma de Ar|Palmas Protetoras', 'juuken'],
  ['sasuke-1', 'Combo do Leão', 'combo'],
  ['sasuke-15', 'Bola de Fogo|Fênix de Fogo', 'katon'],
  ['hidan-1', 'Foice de Três Lâminas', 'foice'],
  ['hiruzen-1', 'Bastão Adamantino', 'bastao'],
  ['hanzo-1', 'Foice e Corrente', 'corrente'],
  ['killer-b-1', 'Estilo Acrobático das Sete Espadas', 'sete'],
  ['madara-1', 'Leque de Guerra', 'gunbai'],
  ['choji-1', 'Tanque Humano', 'tanque'],
  ['sakura-1 sakura-15', 'Chute Ascendente', 'ascendente'],
  // Reaproveitar apenas quando o próprio ator já tem o gesto e a roupa da versão.
  ['gaara-1 gaara-15 gaara-30', 'Onda de Areia', 'casting'],
  ['gaara-1 gaara-15', 'Agulhas de Areia', 'casting'],
  ['ino-1', 'Perturbação da Mente', 'casting'],
  ['kurenai-1', 'Pétalas da Ilusão', 'casting'],
  ['mei-1 obito-30', 'Bola de Fogo|Fênix de Fogo', 'casting'],
  ['raikage-terceiro-1', 'Estocada Infernal', 'casting'],
  ['hanabi-1', 'Passos da Casa Principal', 'casting'],
  ['chiriku-1', 'Taijutsu dos Monges', 'casting'],
  ['sakon-ukon-1', 'Sequência de Punhos Múltiplos', 'casting'],
  ['tayuya-1', 'Invocação dos Doki', 'casting'],
  ['jirobo-1', 'Parede de Terra|Ruptura do Solo', 'casting'],
  ['shikamaru-1 shikamaru-30', 'Agulhas da Sombra', 'casting'],
  ['shikamaru-15', 'Agulhas da Sombra', 'bird'],
  ['itachi-1', 'Corvos Ilusórios', 'ultimate'],
  ['kabuto-1', 'Bisturi de Chakra', 'ultimate'],
  ['zabuza-1', 'Corte da Kubikiribōchō', 'ultimate'],
];

export type TechniqueSheet = { path: string; pivot: number; reused: boolean };
const pivots: Record<string, number> = {
  'kabuto-1-ultimate': 40, 'zabuza-1-ultimate': 42,
  'minato-15-rasengan': 43, 'jiraiya-1-rasengan': 42,
  'hidan-1-foice': 47, 'hiruzen-1-bastao': 37, 'hanzo-1-corrente': 44,
  'killer-b-1-sete': 49, 'madara-1-gunbai': 43,
};
const sheets = new Map<string, Map<string, TechniqueSheet>>();
for (const [forms, names, suffix] of recipes) {
  for (const form of forms.split(' ')) {
    const key = form + '-' + suffix;
    const sheet = {
      path: '/assets/shinobi-motion/' + key + '-v1.png',
      pivot: (pivots[key] ?? 52) / 104,
      reused: ['casting', 'bird', 'ultimate'].includes(suffix),
    };
    const kit = sheets.get(form) ?? new Map<string, TechniqueSheet>();
    for (const name of names.split('|')) kit.set(name, sheet);
    sheets.set(form, kit);
  }
}

export function techniqueSheets(family: string, level: number): ReadonlyMap<string, TechniqueSheet> | undefined {
  return sheets.get(`${family}-${level}`);
}
