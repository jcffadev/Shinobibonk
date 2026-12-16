// O identificador inclui a versão. A folha da Ultimate tem quatro fases em cada vista.
const specialForms = new Set([
  'sasuke-1', 'kakashi-1', 'itachi-1', 'zabuza-1', 'kabuto-1',
  'naruto-10', 'naruto-25', 'naruto-50', 'itachi-15',
]);

export function ultimateArt(family: string, level: number) {
  const form = `${family}-${level}`;
  return specialForms.has(form) ? `/assets/shinobi-motion/${form}-ultimate-v1.png` : undefined;
}

const pivots: Record<string, number> = { 'zabuza-1': 42, 'kabuto-1': 40, 'itachi-15': 32, 'naruto-50': 38 };
export const ultimateCenter = (family: string, level: number) => (pivots[`${family}-${level}`] ?? 52) / 104;

// Mesmo golpe compartilhado, figurino e quadros do próprio lançador.
const groups = {
  throw: ['Kunai Tática','Kunai Explosiva','Kunai do Instrutor','Kunai Hiraishin','Doton: Arremesso da Rocha'],
  fan: ['Shuriken','Shuriken Uchiha','Técnica de Manipulação de Shuriken','Agulhas da Sombra','Agulhas de Água','Agulhas de Areia','Chuva de Senbon','Senbon com Sinos','Agulhas de Cabelo','Barras de Chakra','Suiton: Pistola de Água'],
  slam: ['Ruptura do Solo','Liger Bomb','Punho de Rocha','Transformação Sábia: Punho','Braço de Água'],
  bind: ['Prisão das Sombras','Corrente de Armas','Jiongu: Fios Negros','Teia de Aranha','Hiruko: Cauda de Escorpião','Técnica de Manipulação de Fios','Dança da Prisão de Água'],
  ground: ['Parede de Terra','Raízes','Invocação: Rashōmon','Invocação do Sapo','Invocação dos Doki','Dança da Samambaia','Serpentes Ocultas','Yamata no Jutsu'],
  thrust: ['Corte Relâmpago','Raikiri','Estocada Infernal','Lariat Relâmpago','Lariat de Gyūki','Corte do Shunshin','Bisturi de Chakra','Presa Rotativa','Presa sobre Presa Dupla de Duas Cabeças'],
  spiral: ['Rasengan','Rasengan do Sétimo Hokage','Tanque Humano','Kaiten'],
  wave: ['Dragão de Água','Grande Vendaval','Onda de Areia','Fūton: Grande Avanço','Terceiro Kazekage: Areia de Ferro','Leque Bashōsen','Leque de Guerra'],
  kick: ['Furacão da Folha','Chute Celestial','Chute Ascendente','Combo do Leão','Rendan Uzumaki'],
  palm: ['Punho da Folha','Punho Gentil','Palma de Ar','Palmas Protetoras','Punho Gentil: Palma Dupla','Passos da Casa Principal','Taijutsu dos Monges','Sequência de Punhos Múltiplos'],
  aura: ['Susanoo','Limbo','Byakugou','Asas de Borboleta','Palma Mística','Esferas da Busca da Verdade','Jōki Bōi','Marcação Dinâmica','Habanero Sangrento','Jutsu de Expansão'],
  breath: ['Bola de Fogo','Fênix de Fogo','Óleo Flamejante','Névoa Venenosa','Chamas Majestosas','Goemon Sábio'],
  gaze: ['Corvos Ilusórios','Amaterasu','Tsukuyomi','Perturbação da Mente','Pétalas da Ilusão'],
  slash: ['Espada Kusanagi','Foice e Corrente','Estilo Acrobático das Sete Espadas','Bastão Adamantino','Corte da Kubikiribōchō','Lâmina de Hidratação','Foice de Três Lâminas','Dança da Camélia','Lâminas Cruzadas'],
  gravity: ['Chibaku Tensei','Bansho Tenin','Flecha de Indra'],
};
export type CastStyle = keyof typeof groups;
const byName = new Map<string, CastStyle>();
for (const style of Object.keys(groups) as CastStyle[]) {
  for (const name of groups[style]) byName.set(name, style);
}
export const castStyle = (name: string) => byName.get(name);

// Instantes de transição entre os quatro desenhos, como frações da duração do golpe.
const beats: Record<CastStyle, [number, number, number]> = {
  throw: [.14,.43,.64], fan: [.12,.32,.58], slam: [.28,.59,.84], bind: [.19,.45,.89],
  ground: [.22,.54,.87], thrust: [.26,.5,.74], spiral: [.13,.56,.78], wave: [.24,.51,.8],
  kick: [.16,.39,.71], palm: [.11,.41,.67], aura: [.14,.36,.88], breath: [.3,.49,.85],
  gaze: [.12,.3,.91], slash: [.22,.44,.68], gravity: [.19,.38,.86],
};

export function castFrameAt(progress: number, style?: CastStyle) {
  if (!style) return Math.min(3, Math.floor(progress * 4));
  const [prepare, release, recover] = beats[style];
  return progress < prepare ? 0 : progress < release ? 1 : progress < recover ? 2 : 3;
}
