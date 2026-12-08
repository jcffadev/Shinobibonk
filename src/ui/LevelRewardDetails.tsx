import type { LevelOffer, WorldSnapshot } from '../scene/GameCanvas';
import { bonusText } from '../game/allies';
import {
  affectedTechniques, attackCooldown, growthText, hasSenjutsu, NO_GROWTH, senjutsuText,
  setupNumbers, techniqueHitDamage, techniqueSchool, techniqueStatusText,
} from '../game/combat';
import { compactNumber } from '../game/format';
import { HERO_BY_ID, heroAffinity, type PoolTechnique } from '../game/heroes';
import { PILL_BY_NAME, pillEffectText } from '../game/pills';
import { pillLevelsGained, pillStatPreview } from '../game/pillPreview';
import { rewardFusionHint, techniqueLevelCap } from '../game/techniqueMerge';
import { BuffText } from './BuffText';
import { PillStatPreview } from './PillStatPreview';
import { SkillIcon } from './SkillIcon';

type Props = {
  card: LevelOffer;
  world: WorldSnapshot;
  heroId: string;
  sageInfused: boolean;
  plannedPairs: readonly (readonly [string, string])[];
  trained: boolean;
};

const seconds = (n: number) => n.toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + ' s';

export function LevelRewardDetails({ card, world, heroId, sageInfused, plannedPairs, trained }: Props) {
  if (card.kind === 'pill') {
    const def = PILL_BY_NAME[card.name];
    if (!def) return <p><BuffText text={card.description}/></p>;
    const level = world.pills[card.name] ?? 0;
    const extra = world.stats.extra.pillCap ?? 0;
    const gain = pillLevelsGained(card.name, level, extra, card.rarity);
    const learned = world.techniques.filter(t => world.skillLevels[t.name]);
    const affected = affectedTechniques({ bonuses: def.perLevel }, learned, sageInfused);
    return <div className="reward-details">
      <span className="reward-level-line">Pílula · Nv. {level ? `${level} → ` : ''}{level + 1}/{def.max + extra}</span>
      <ul className="reward-effects">{pillEffectText(card.name, gain).split(' · ').map(effect =>
        <li key={effect}><BuffText text={effect}/></li>)}</ul>
      {affected.length > 0 && <small className="reward-affected">Afeta {affected.join(' · ')}</small>}
      <PillStatPreview lines={pillStatPreview(card.name, world.stats, heroId, gain)}/>
    </div>;
  }

  const technique = card.kind === 'skill' ? world.techniques.find(t => t.name === card.name) : undefined;
  if (!technique) return <p><BuffText text={card.description}/></p>;
  const level = world.skillLevels[card.name] ?? 0;
  const after = level + 1;
  const extra = world.stats.extra.skillCap ?? 0;
  const current = world.skillGrowth[card.name] ?? NO_GROWTH;
  const offered = card.growth ?? NO_GROWTH;
  const growth = {
    damage: current.damage + offered.damage,
    area: current.area + offered.area,
    haste: current.haste + offered.haste,
    duration: current.duration + offered.duration,
  };
  const setup = technique.setup ? setupNumbers(technique, growth, after) : undefined;
  const cooldown = setup?.cooldown ?? attackCooldown(technique, after, growth, world.stats.attackSpeed);
  const damage = setup ? undefined : techniqueHitDamage(technique, growth, world.stats,
    { affinity: heroAffinity(heroId), sageInfused, trained });
  const fusion = rewardFusionHint(technique, world.techniques, world.skillLevels, plannedPairs, extra);
  const gain = growthText(offered, technique);
  const { source, origin } = technique as Partial<PoolTechnique>;
  const teacher = !level && origin && source && ['vila', 'elemento', 'única'].includes(source) ? HERO_BY_ID[origin]?.name : undefined;

  return <div className="reward-details">
    <span className="reward-level-line">Técnica · Nv. {level ? `${level} → ` : ''}{after}/{techniqueLevelCap(technique, extra)}{teacher && ' · de ' + teacher}</span>
    <div className="reward-tech-tags">
      <span>{technique.element}</span><span>{techniqueSchool(technique)}</span><span>{technique.shape}</span>
    </div>
    <p className="reward-effect">{technique.setup?.summary ?? techniqueStatusText(technique, after, world.stats.status)}</p>
    {setup && <p className="reward-effect"><BuffText text={bonusText(setup.bonuses)}/>{setup.stack && ' · Acumulável'}</p>}
    {hasSenjutsu(technique, sageInfused) && <p className="reward-effect">{senjutsuText(after)}</p>}
    {gain && <p className="reward-gain"><BuffText text={gain}/></p>}
    <dl className="reward-metrics">
      {damage !== undefined && <div><dt>Dano por acerto</dt><dd>{damage < 1000 ? damage.toLocaleString('pt-BR', { maximumFractionDigits: 1 }) : compactNumber(damage)}</dd></div>}
      {setup && <div><dt>Duração</dt><dd>{seconds(setup.duration)}</dd></div>}
      <div><dt>Recarga</dt><dd>{seconds(cooldown)}</dd></div>
    </dl>
    {fusion && <div className="reward-fusion" title="A Oficina dos Sapos Sábios exige as duas técnicas no nível máximo">
      <SkillIcon name={'Fusão · ' + fusion.name} heroId={heroId}/>
      <div>
        <span>{fusion.type}{fusion.planned && ' · Par planejado'}</span>
        <strong>{fusion.name}</strong>
        <small>{fusion.partner} · Nv. {fusion.level}/{fusion.cap}</small>
      </div>
    </div>}
  </div>;
}
