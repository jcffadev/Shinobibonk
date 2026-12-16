// Mapeamento do kit base. Não mede o efeito em cena nem as técnicas herdadas.
import { HEROES } from '../src/game/heroes.ts';
import { formAt } from '../src/game/evolution.ts';
import { actionArt, handGestureForTechnique, handSealArt, playerUltimateGesture } from '../src/game/directionalArt.ts';

const entries = [];
for (const { id, family, techniques, ultimate } of HEROES) {
  const level = formAt(id).level;
  const action = actionArt(family, level);
  const art = handSealArt(family, level);
  const record = (name, special, gesture) => {
    const academyStrike = action?.strikePath && (special || ['Chute Ascendente', 'Shannaro!'].includes(name));
    const pose = academyStrike || action?.kind === 'taijutsu' ? 'taijutsu'
      : !gesture || !art ? 'acao'
      : gesture === true ? 'principal' : 'alternativa';
    const path = academyStrike ? action.strikePath : pose === 'alternativa' ? art.alternate.path
      : pose === 'principal' ? art.path : pose === 'taijutsu' ? action.path : undefined;
    entries.push({ id, name, special, pose, path });
  };
  for (const technique of techniques) {
    record(technique.name, false, handGestureForTechnique(family, level, technique));
  }
  record(ultimate, true, playerUltimateGesture(family, level, ultimate));
}

if (process.argv.includes('--json')) {
  console.log(JSON.stringify(entries, null, 2));
} else {
  for (const special of [false, true]) {
    const group = entries.filter(e => e.special === special);
    const counts = {};
    for (const { pose } of group) counts[pose] = (counts[pose] ?? 0) + 1;
    console.log(special ? 'Ultimates' : 'Técnicas do kit', group.length, counts);
  }
  const review = new Map();
  for (const { id, name, special, pose } of entries) {
    if (pose !== 'acao') continue;
    const key = special ? name + ' (Ultimate)' : name;
    if (!review.has(key)) review.set(key, []);
    review.get(key).push(id);
  }
  console.log('Técnicas que usam a ação da versão, em ordem de frequência');
  for (const [name, ids] of [...review].sort((a, b) => b[1].length - a[1].length)) {
    console.log(ids.length, name, '·', ids.join(', '));
  }
}
