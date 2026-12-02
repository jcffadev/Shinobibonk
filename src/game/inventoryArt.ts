// Layout fixo do atlas, separado da ordem de exibição do catálogo.
const itemPages = [
  ["coins","herbal-tea","ryo-nugget","el-fire","el-water","el-wind","el-earth","el-lightning","el-wood","el-sand","el-shadow","el-neutral","el-sage","genjutsu-scroll","smoke","exorcist","wire","pickup","bandana","tanzaku","life","balm","sandals","critical","area-seal"],
  ["sniper-lens","adrenaline","sleep-incense","vampire-root","chains","katon-orb","gold-tooth","akimichi-box","green-tea","duration","experience","stone-stance","rhythm","taijutsu","poison-herb","swift-kunai","crit-damage","repel","thorn-armor","blood-shell","emergency-fruit","dense-smoke","hyoton","poison","taunt-flute"],
  ["tracker","ninjutsu","river-pebble","cooldown","jonin-vest","toxic-sludge","gate-band","wind-scarf","chakra-goggles","study-scroll","five-elements","chakra-shield","kubikiribocho","damage","training-weights","banner","executioner","luck","gama-chan","herb-tea","insignia","crit-seal","chidori-nagashi","speed","pill-gourd"],
  ["clone","samurai-armor","kyuubi-rage","shinigami-cloak","revive","recruit","wide-seal","iron-club","sage-infusion","haku-mirror","sage","rinne-tensei","red-moon","hokage-scroll","tenten","kurama-chakra","amaterasu","forbidden-scroll","lee"],
];
const pills = ["soldado","elemental","ferro","vento","akimichi","clone","relampago","arremesso","falcao","nevoa","genjutsu","expansao","persistencia","cura","mercador","pergaminho","fortuna","ima","hiden","incenso","isca"];

// Divisórias medidas em pixels nas regiões transparentes de cada imagem.
const boundaries = [
  { x:[0,253,495,752,1000,1263], y:[0,249,498,749,997,1246] },
  { x:[0,253,499,748,1002,1263], y:[0,256,497,730,978,1246] },
  { x:[0,256,498,748,998,1263], y:[0,249,498,737,987,1246] },
  { x:[0,253,502,754,1004,1263], y:[0,250,502,748,997,1246] },
  { x:[0,253,505,758,1010,1263], y:[0,269,527,785,1048] },
];

function atlasCell(path: string, index: number, sheet: number) {
  const {x, y} = boundaries[sheet];
  const column = index % 5, row = Math.floor(index / 5);
  const width = x[column + 1] - x[column], height = y[row + 1] - y[row];
  return {
    backgroundImage: `url(${path})`,
    backgroundSize: `${126300 / width}% ${124600 / height}%`,
    backgroundPosition: `${100 * x[column] / (1263 - width)}% ${100 * y[row] / (1246 - height)}%`,
  };
}

const revisedNames = [
  'Doton: Pedregulho', 'Parede de Terra', 'Ruptura do Solo', 'Shannaro!',
  'Chute Celestial', 'Agulhas de Cabelo', 'Barras de Chakra', 'Agulhas de Karasu',
  'Flecha de Indra', 'Impacto de Sakura', 'Golpe dos Cem Selos', 'Púrpura Elétrica',
  'Criação do Renascimento', 'Armadilha de Fios', 'Canto dos Sapos',
];
function revisedIcon(cell: number) {
  return {
    backgroundImage: 'url(/assets/inventory/tecnicas-revisadas-v1.png)',
    backgroundSize: '400% 400%',
    backgroundPosition: `${(cell % 4) * 100 / 3}% ${Math.floor(cell / 4) * 100 / 3}%`,
  };
}
const revisedSkillIcons = new Map(revisedNames.map((name, i) => [name, revisedIcon(i)]));
export const revisedSkillArt = (name: string) => revisedSkillIcons.get(name);

const itemCells = Object.fromEntries(itemPages.flatMap((ids, page) =>
  ids.map((id, index) => [id, atlasCell(`/assets/inventory-v3-${page + 1}.png`, index, page)])));
/** Ícones próprios usam PNGs avulsos até ganharem uma célula no atlas. */
const looseItems:Record<string,ReturnType<typeof atlasCell>>=Object.fromEntries(
  ['revive','rinne-tensei','ninja-info-cards'].map(id=>[id,{backgroundImage:`url(/assets/inventory/${id}-v1.png)`,backgroundSize:'100% 100%',backgroundPosition:'center'}]));
export const itemArt = (id: string) => id === 'ice-breaker' ? revisedIcon(15) : looseItems[id] ?? itemCells[id];
export const pillArt: Record<string, ReturnType<typeof atlasCell>> = Object.fromEntries(
  pills.map(id => [id, {
    backgroundImage: `url(/assets/inventory/pill-${id}-v5.png)`,
    backgroundSize: 'contain',
    backgroundPosition: 'center',
  }]),
);
