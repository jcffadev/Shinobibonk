import { kekkeiFusion } from './techniqueMerge.ts';
import type { Technique } from './heroes.ts';
import { expansionVisual } from './rosterExpansion.ts';

export const SUMMON_EFFECT_ATLAS='/assets/technique-summons-v1.png';
const summons:readonly (readonly [RegExp,number])[]=[
  [/Leões de Tinta/,0],[/Ave de Tinta|Feras de Tinta/,1],[/Tubarão/,2],[/Hiruko/,3],
  [/Cem Marionetes/,4],[/Ibuse/,5],[/Molusco/,6],[/Invocação dos Caminhos|Seis Caminhos do Rinnegan/,7],
];
export const summonEffectCell=(name:string)=>summons.find(([pattern])=>pattern.test(name))?.[1];
export const FACTION_EFFECT_ATLAS='/assets/technique-factions-v1.png';
const factionCells:Record<string,number>={
  paper:0,clay:1,scythe:2,ritual:2,threads:3,spores:4,mutant:5,bones:6,scalpel:7,
  boulder:8,dome:8,web:9,'spider-arrow':9,flute:10,doki:10,rashomon:11,
  resonance:12,'air-cannon':13,bells:14,'bone-blade':15,
};
export const FACTION_EFFECT_ATLAS_DETAIL='/assets/technique-factions-v2.png';
const factionDetails:Record<string,number>={
  'C2: Dragão de Argila':0,'C3: Bomba de Argila':1,'Shuriken de Papel':2,'Templo do Nirvana':3,
  'Sequência de Punhos Múltiplos':4,'Parasitismo dos Gêmeos':4,'Kubikiribōchō: Corte de Jūzō':5,'Kubikiribōchō: Corte Ascendente':5,'Investida de Jūzō':5,
  'Mãos de Serpentes Ocultas':6,'Mãos de Serpentes Ocultas Múltiplas':6,'Invocação dos Doki':7,
};
const factionNames:Record<string,number>={
  'Fogo e Vento: Mar de Chamas':3,'Dança das Clematites':15,
  'Bisturi de Chakra: Corte Cirúrgico':7,
};
const ACADEMY_EFFECTS: Readonly<Record<string,number>> = {
  'Shuriken Uchiha':0, 'Gōkakyū no Jutsu':1, 'Sakura Interior: Shannaro!':2,
};
export function signatureEffectTile(name:string) {
  const academy = ACADEMY_EFFECTS[name];
  if (academy !== undefined) return {path:'/assets/technique-academy-v1.png',cell:academy,rows:1,cols:3};
  if(/Hakugeki/.test(name))return {path:'/assets/technique-kabuto-v1.png',cell:1,rows:1,cols:2};
  if(name==='Muki Tensei')return {path:FACTION_EFFECT_ATLAS,cell:8,rows:4};
  const detail=factionDetails[name];
  if(detail!==undefined)return {path:FACTION_EFFECT_ATLAS_DETAIL,cell:detail,rows:2};
  const cell=factionNames[name]??factionCells[expansionVisual(name)??''];
  if(cell!==undefined)return {path:FACTION_EFFECT_ATLAS,cell,rows:4};
  const summon=summonEffectCell(name);
  if(summon!==undefined)return {path:SUMMON_EFFECT_ATLAS,cell:summon,rows:2};
}
export const BATTLE_EFFECT_ATLAS='/assets/technique-effects-roster-v1.png';
const profiles:readonly (readonly [RegExp,number])[]=[
  [/Amaterasu/,1],
  [/Chidori|Raikiri|Kirin|Relâmpago|Faísca|Estocada Infernal|Dedo Único|Lança do Inferno|Liger Bomb/,0],
  [/Fênix de Fogo/,3],
  [/Bola de Fogo|Gōkakyū|Chamas Majestosas|Katon|Chamas de Kannabi|Liberação dos Cinco Elementos|Formação dos Cinco Elementos/,2],
  [/Pavão da Manhã/,15],
  [/Tigre do Meio-Dia/,14],
  [/Dragão de Água/,5],
  [/Dragão de Madeira|Madeira|Mokuton|Floresta Profunda|Nascimento das Árvores|^Raízes/,8],
  [/Espelhos|Gelo/,17],
  [/Caixão|Sepultamento|Funeral do Deserto|Deserto Imperial/,7],
  [/Pó de Ouro|Muralha de Ouro|Funeral de Ouro/,20],
  // Rodada 100 (pedido do usuário: "Revisar outros jutsus"): técnicas que só tinham o efeito genérico do elemento ganham o
  // efeito do atlas que combina com a obra (Narutopedia). A areia do Gaara usava o pó de ouro do Rasa.
  [/de Areia$/,7],
  [/Esferas da Busca da Verdade|Barreira Espaço-Tempo/,16],
  [/Yamata no Jutsu|Serpentes Ocultas/,22],
  [/Possessão em Massa|Agulhas da Sombra/,10],
  [/Punho Gentil|Leões Gêmeos/,12],
  [/Chuva de Senbon/,18],
  [/^Chute (Ascendente|Giratório)$|Combo do Leão|Punho da Folha|Sakura Interior/,9],
  [/Palma|Kaiten|Trigramas|Mil Braços|Byakugan/,12],
  [/Corrente|Correntes|Adamantina/,13],
  [/Chōjū Giga|Corvos/,21],
  [/Kamui|Tsukuyomi|Kotoamatsukami|Vórtice|Tensei|Bansho Tenin/,16],
  [/Kikaichū|Insetos|Aburame/,11],
  [/Sombras|Mente|Genjutsu Sharingan|Ilusória|^Limbo/,10],
  [/Tóxica|Venenosa|Corrosiva|^Sopro de Ibuse/,22],
  [/Fumaça|Névoa Oculta|Assassinato na Névoa|Cinzas Ardentes|Miragem/,19],
  [/Lava|Óleo Flamejante|Goemon|Kunai Explosiva|Bijūdama|Rendan Uzumaki/,23],
  [/Espada|Espadas|Lâmina|Lâminas|Foice|Kubikiribōchō/,18],
  [/Furacão|Vendaval|Fuuton|Tornado|Leque|Kamatari/,6],
  [/Onda Explosiva|Suiton|Água|Hidratação|^Mar do Segundo Hokage|Tubarão/,4],
  [/Lótus|Akimichi|Borboleta|Tanque Humano|^Entrada Dinâmica|^Presa/,9],
];

const visualCells:Record<string,number>={swarm:11,mind:10,chains:13,roots:8,shark:4,water:4,steam:19,poison:22,lava:23,lightning:0,fire:2,elements:2,gold:20,iron:7,ice:17,ink:21,palms:12,blade:18,staff:18,scan:12,paths:16,impact:9,wings:15,wheel:9,fang:9,mark:6,cube:9,spiral:16};
const elementCells:Record<Technique['element'],number>={Neutro:18,Fogo:2,Água:4,Vento:6,Terra:9,Raio:0,Madeira:8,Areia:20,Sombra:10,Sábio:12,Gelo:4};
export function battleEffectCell(technique:Technique) {
  const recipe=kekkeiFusion(technique.name);
  if(recipe)return recipe.icon;
  const named=profiles.find(([name])=>name.test(technique.name));
  const visual=expansionVisual(technique.name);
  return named?.[1] ?? (visual?visualCells[visual]:undefined) ?? elementCells[technique.element];
}
export function hasNamedBattleEffect(name:string) {
  return summonEffectCell(name)!==undefined || !!expansionVisual(name) || profiles.some(([pattern])=>pattern.test(name));
}
