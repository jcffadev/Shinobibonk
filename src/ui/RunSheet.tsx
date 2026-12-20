import { combineBonus, combinedPart, techniqueLevelCap } from '../game/techniqueMerge';
import { POWERLEVEL_ATTRIBUTES, type PowerlevelAttribute } from '../game/powerlevel';
import { BuffText } from './BuffText';
import { NPC_ALLIES, NPC_NAMES } from '../game/npcs';
import { AFFINITY_RULES, ALLY_BUFFS, affinityLevel, allyAttackInterval, allyBuffText, maxAffinityPoints } from '../game/allies';
import { synergiesOf } from '../game/synergy';
import { useState } from 'react';
import { ITEM_BY_NAME, type Item } from '../game/catalog';
import { itemArt } from '../game/inventoryArt';
import { HERO_BY_ID, heroAffinity, type Technique } from '../game/heroes';
import { menuPortraitRegion,portraitRegion,formAt } from '../game/evolution';
import { academyReady } from '../game/academyVersions';
import { techniqueStatusText, affectedTechniquesText,attackCooldown,growthText, levelScaleText,NO_GROWTH,setupLines,hasSenjutsu,senjutsuText,SENJUTSU,techniqueHitDamage,techniquePassiveMultiplier,type SkillGrowth } from '../game/combat';
import { SkillIcon } from './SkillIcon';
import { CardPortrait } from './CharacterSelect';
import { PillIcon } from './PillIcon';
import { isPill, pillEffectText, PILL_BY_NAME, PILL_MAX, PILL_SLOTS } from '../game/pills';
import { pillLevelsGained, pillStatPreview } from '../game/pillPreview';
import { PillStatPreview } from './PillStatPreview';
import { type Stats } from '../game/progression';
import { compactNumber } from '../game/format';
import type { WorldSnapshot } from '../scene/GameCanvas';

export function ItemIcon({name,className=''}:{name:string;className?:string}){
  if(!ITEM_BY_NAME[name]&&isPill(name))return <PillIcon name={name} className={className}/>;
  const item=ITEM_BY_NAME[name],index=item?.sprite??3;
  return <span aria-label={name} role="img" className={`catalog-icon ${className}`} style={(item&&itemArt(item.id))||{backgroundPosition:`${(index%4)*33.333}% ${Math.floor(index/4)*33.333}%`}}/>;
}
export function HeroPortrait({id,level=1,decorative=false}:{id:string;level?:number;decorative?:boolean}){
  const academy=academyReady(id);
  const {path,cols,rows,index}=academy?menuPortraitRegion(id):portraitRegion(id,level);
  const x=cols>1?(index%cols)/(cols-1)*100:0;
  const y=rows>1?Math.floor(index/cols)/(rows-1)*100:0;
  return <span className="hero-sprite roster-sprite" role={decorative?undefined:"img"} aria-hidden={decorative||undefined} aria-label={decorative?undefined:HERO_BY_ID[id]?.name??NPC_NAMES[id]??id} style={{imageRendering:academy?"auto":undefined,backgroundImage:`url(${path})`,backgroundSize:`${cols*100}% ${rows*100}%`,backgroundPosition:`${x}% ${y}%`}}/>;
}
const fmt=(value:number)=>value.toLocaleString('pt-BR',{maximumFractionDigits:1});
export const groups:{name:string;rows:[Exclude<keyof Stats,'extra'>,string,boolean?][]}[]=[
  {name:'ATAQUE',rows:[['damage','Dano base do golpe'],['physical','Taijutsu',true],['ninjutsu','Ninjutsu',true],['genjutsu','Genjutsu',true],['attackSpeed','Velocidade de ataque',true],['projectileSpeed','Vel. de projétil',true],['crit','Chance crítica',true],['critDamage','Dano crítico',true],['area','Raio de área',true],['projectiles','Projéteis'],['duration','Duração de status',true],['poison','Veneno / 3 s',true],['status','Chance de status adicional',true]]},
  {name:'DEFESA',rows:[['maxHp','HP máximo'],['armor','Armadura'],['evasion','Evasão',true],['regen','Regeneração / s']]},
  {name:'UTILIDADE',rows:[['moveSpeed','Velocidade de movimento (m/s)'],['pickup','Coleta (m)'],['luck','Sorte'],['xpGain','Experiência',true],['moneyGain','Ryu',true],['ultimateRate','Recarga Ultimate',true],['supportSlots','Vagas de suporte'],['allyDamage','Dano de aliados',true],['allySpeed','Cadência de aliados',true]]},
];
export function RunSheetButton({onClick}:{onClick:()=>void}){
  return <button type="button" className="choice-sheet-button" onClick={onClick}>Ver build e ficha <kbd>P</kbd></button>;
}

function AllySheetCard({id,world}:{id:string;world:WorldSnapshot}){
  const points=world.affinity[id]??maxAffinityPoints();
  const level=affinityLevel(points);
  const passive=ALLY_BUFFS[id];
  const hero=HERO_BY_ID[id];
  const technique=hero ? hero.techniques.find(t=>!t.setup&&t.unlockLevel<=world.level) : NPC_ALLIES[id]?.technique;
  const interval=allyAttackInterval(world.level,world.stats.allySpeed,world.stats.attackSpeed);
  const synergies=synergiesOf(id,world.synergies);
  return <article className="sheet-tile support-detail">
    <header>
      <span className="ally-portrait"><CardPortrait id={id} fullBody decorative/></span>
      <div><h3>{hero?.name??NPC_NAMES[id]??id}</h3><small>Afinidade {level}/{AFFINITY_RULES.max}</small></div>
    </header>
    {passive&&<>
      <p><b>{passive.title}</b> <BuffText text={allyBuffText(id,world.stats.allyBuff,points)}/></p>
      {level<AFFINITY_RULES.max&&<p>Com afinidade máxima · <BuffText text={allyBuffText(id,world.stats.allyBuff)}/></p>}
    </>}
    {technique&&<p><b>{technique.name}</b> · {technique.school} · {technique.element} · {Math.round(65*world.stats.allyDamage)}% de dano de apoio · {fmt(interval)} s</p>}
    {synergies.map(synergy=><p key={synergy.id}><b>{synergy.name}</b> <BuffText text={synergy.text}/></p>)}
    <small>Regeneração · +{fmt(.3*world.stats.allyBuff)} HP/s</small>
  </article>;
}

export function RunSheet({world,hero,planned,trained=[],pool,onContinue,onMap,returningToChoice=false}:{world:WorldSnapshot;hero:{id:string;name:string;passive:string;skills:string[];ultimate:string};planned:string[];/** Rodada 47 — técnicas treinadas com Jiraiya (badge "★ Treinada · +15% de dano" na ficha). */trained?:string[];pool:Item[];onContinue:()=>void;onMap:()=>void;returningToChoice?:boolean}){
  const [selected,setSelected]=useState<string|null>(null);
  const inventory=Object.entries(world.items),active=selected&&world.items[selected]?selected:inventory[0]?.[0],item=active?ITEM_BY_NAME[active]:undefined;
  const sageInfused=world.stats.sage>0||world.setups.some(setup=>world.techniques.find(t=>t.name===setup.name)?.setup?.sage);
  const affinity=heroAffinity(hero.id);
  const hit=(t:Technique,g:SkillGrowth)=>techniqueHitDamage(t,g,world.stats,{affinity,sageInfused,trained:trained.includes(t.name)})
    * techniquePassiveMultiplier(hero.id,t,world.hp/world.maxHp,sageInfused);
  const hitValues=(t:Technique,g:SkillGrowth)=>{
    const [firstName,secondName]=t.name.split(' + ');
    if(!secondName)return [hit(t,g)];
    const first=world.techniques.find(source=>source.name===firstName),second=world.techniques.find(source=>source.name===secondName);
    if(!first||!second)return [hit(t,g)];
    const bonus=combineBonus(first,second);
    return [first,second].map(source=>hit(combinedPart(source,bonus),{...g,damage:g.damage+(world.skillGrowth[source.name]?.damage??0)}));
  };
  return <div className="run-sheet">
    <div className="sheet-banner"><span className="cs-portrait sheet-select-portrait"><CardPortrait id={hero.id}/></span><div className="sheet-identity"><small>PAUSA · {formAt(hero.id,world.level).name}</small><h1>{hero.name} <span>Nv. {world.level}</span></h1><label>HP <progress max={world.maxHp} value={world.hp}/><b>{world.hp}/{world.maxHp}</b></label><label>XP <progress max={world.xpNext} value={world.xp}/><b>{world.xp}/{world.xpNext}</b></label></div><div className="sheet-metrics">{[[`${Math.floor(world.elapsed/60)}:${String(Math.floor(world.elapsed%60)).padStart(2,'0')}`,'TEMPO'],[world.kills,'ABATES'],[compactNumber(world.totalDamage),'DANO CAUSADO'],[compactNumber(world.totalDamage/Math.max(1,world.elapsed)),'DANO POR SEGUNDO'],[compactNumber(world.runMoney),'RYU']].map(([value,label])=><div key={label}><strong>{value}</strong><small>{label}</small></div>)}</div></div>
    <div className="sheet-columns">
      <section className="sheet-column"><h2 className="sheet-scroll-title"><i aria-hidden="true"/>Ficha do personagem <small>Status da run</small></h2><div className="column-content">{groups.map(group=>(<div className="stat-group" key={group.name}><h3>{group.name}</h3>{group.rows.map(([key,label,percent])=><div className="stat-line total" key={key}><span>{label}</span><b className="positive">{fmt(world.stats[key]*(percent?100:1))}{percent?'%':''}</b></div>)}</div>))}<p className="sheet-note">Valores totais da run: base do shinobi + nível + itens + pílulas + passivas + sinergias + bônus por nível. Crítico: 250% do dano · Mega crítico: 300%.</p><div className="sheet-tile"><b>Ameaça da missão ×{fmt(world.difficultyScale)}</b><p>Escala de HP, dano e quantidade de inimigos por rank, tempo, maldições e itens de dificuldade.</p></div></div></section>
      <section className="sheet-column"><h2 className="sheet-scroll-title"><i aria-hidden="true"/>Técnicas <small>{Object.keys(world.skillLevels).length} aprendidas</small></h2><div className="column-content"><article className="sheet-tile"><small>PASSIVA DO SHINOBI</small><h3>{hero.passive.split(' · ')[0]}</h3><p>{hero.passive.split(' · ')[1]}</p></article>{world.techniques.filter(t=>world.skillLevels[t.name]).map(t=>{const n=world.skillLevels[t.name],g=world.skillGrowth[t.name]??NO_GROWTH;return <article className="sheet-tile technique" key={t.name}><SkillIcon heroId={hero.id} name={t.name}/><h3>{t.name}<small>Nv. {n}</small></h3>{trained.includes(t.name)&&<span className="trained-badge" title="Treinada com Jiraiya (Passivas Shinobi): +15% de dano desta técnica na missão">★ Treinada · +15% de dano</span>}{t.setup?<><div className="stat-chips"><span>Setup · buff</span><span>{t.school} · {t.element}</span>{setupLines(t,g,n).map(line=><span key={line}>{line}</span>)}</div><p className="positive">{growthText(g,t)||'Técnica inicial'}</p><p>{t.setup.summary}</p>{(()=>{const active=world.setups.find(s=>s.name===t.name);return <small>{active?`ATIVO · ${fmt(active.remaining)} s restantes`:'Aguardando inimigo a até 9 m ou recarga'}</small>;})()}</>:<><p className="level-scale">{levelScaleText(t,n,g)}</p><div className="stat-chips"><span>{t.school}</span><span>{t.element} · {t.shape}</span><span title="Antes de crítico, defesa do alvo e bônus condicionais dos itens">Dano por acerto {hitValues(t,g).map(fmt).join(' / ')}</span><span>Recarga {fmt(attackCooldown(t,n,g,world.stats.attackSpeed))} s</span>{t.shape!=='Buff'&&<span>{['Projétil','Em V','Onda'].includes(t.shape)?`Projétil ${fmt(10*world.stats.projectileSpeed)} m/s`:`Preparo ${fmt((t.school==='Taijutsu'?.14:.24)/world.stats.projectileSpeed)} s`}</span>}</div>{n>1&&(()=>{const levels=Math.min(n,techniqueLevelCap(t,world.stats.extra.skillCap??0)),bars=Array.from({length:levels},(_,i)=>hitValues(t,{...g,damage:g.damage*i/(levels-1)}).reduce((sum,damage)=>sum+damage,0)),max=bars[bars.length-1];return <div className="growth-chart"><small>Crescimento estimado por nível · dano</small><div className="growth-bars">{bars.map((v,i)=><i key={i} style={{height:Math.max(12,Math.round(v/max*100))+'%'}} title={`Nv. ${i+1} · ${fmt(Math.round(v))}`}/>)}</div></div>;})()}<p className="positive">{growthText(g)||'Técnica inicial'}</p><p>{techniqueStatusText(t,n,world.stats.status)}</p>{(()=>{const knows=world.techniques.some(x=>x.setup?.sage&&world.skillLevels[x.name]);return hasSenjutsu(t,sageInfused)?<p className="senjutsu-line">{senjutsuText(n)}</p>:t.school==='Ninjutsu'&&knows?<p className="senjutsu-line">{SENJUTSU.label}: ativa durante o Modo Sábio.</p>:null;})()}<small>Dano causado: {fmt(world.skillDamage[t.name]||0)}</small></>}<progress value={n} max={techniqueLevelCap(t,world.stats.extra.skillCap??0)}/></article>;})}<article className="sheet-tile"><small>ULTIMATE · R {world.autoUlt?'· AUTO':''}</small><div className="pool-icon-row"><SkillIcon heroId={hero.id} name={hero.ultimate}/><h3>{hero.ultimate}</h3></div><progress value={world.chakra} max={100}/></article><article className="planned-tile"><h3>★ Plano de build</h3>{planned.length?planned.map(name=><span key={name}>{ITEM_BY_NAME[name]||isPill(name)?<ItemIcon name={name}/>:<SkillIcon heroId={hero.id} name={name}/>} {name} {(world.skillLevels[name]||0)>0?'✓':''}</span>):<p>Nenhuma técnica planejada.</p>}</article><details className="sheet-tile"><summary>Pool de itens disponível · {pool.filter(i=>!world.banned.includes(i.name)).length}</summary>{pool.filter(i=>!world.banned.includes(i.name)).map(i=><p className="pool-icon-row" key={i.id}><ItemIcon name={i.name}/><span>{i.name}<small>{i.rarity} · <BuffText text={i.description}/></small></span></p>)}</details><details className="sheet-tile"><summary>Pool de técnicas · {world.techniques.filter(t=>!world.banned.includes(t.name)).length}</summary>{world.techniques.filter(t=>!world.banned.includes(t.name)).map(t=><p className="pool-icon-row" key={t.name}><SkillIcon heroId={hero.id} name={t.name}/><span>{t.name}<small>{t.school} · {t.setup?'Setup (buff)':t.shape} · Nv. {t.unlockLevel}{world.level<t.unlockLevel?' · ainda bloqueada':''}</small></span></p>)}</details></div></section>
      <section className="sheet-column"><h2 className="sheet-scroll-title"><i aria-hidden="true"/>Inventário <small>{inventory.reduce((s,[,n])=>s+n,0)} itens</small></h2><div className="column-content"><div className="sheet-items">{inventory.map(([name,count])=><button className={`item-slot rarity-${ITEM_BY_NAME[name]?.rarity.toLowerCase()??'comum'} ${active===name?'selected':''}`} key={name} title={name} onClick={()=>setSelected(name)}><ItemIcon name={name}/><b>×{count}</b></button>)}</div>{item&&active?<article className="sheet-tile item-detail"><ItemIcon name={active}/><h3>{active}</h3><span className="rarity">{item.rarity} · {world.items[active]}/{item.max}</span><p><BuffText text={item.description}/></p><p className="positive">{affectedTechniquesText(item,world.techniques.filter(t=>world.skillLevels[t.name]),sageInfused)}</p><small>EFEITO ATIVO · {world.items[active]} CÓPIA(S)</small></article>:<article className="sheet-tile"><h3>Seu inventário começa vazio</h3><p>Explore, derrote inimigos e escolha os itens encontrados. Os efeitos aparecem na ficha ao lado.</p></article>}<h3 className="section-label">PÍLULAS DA RUN · {Object.keys(world.pills).length}/{PILL_SLOTS} tipos</h3><div className="pill-list">{Object.entries(world.pills).map(([name,count])=><article key={name}><ItemIcon name={name}/><b>{name} · Nv. {count}/{(PILL_BY_NAME[name]?.max??PILL_MAX)+(world.stats.extra.pillCap??0)}</b><small>{pillEffectText(name,count+(world.pillQuality?.[name]||0))}</small><PillStatPreview title="Próximo nível" lines={pillStatPreview(name,world.stats,hero.id,pillLevelsGained(name,count,world.stats.extra.pillCap??0))}/></article>)}</div>{/* 27/11/2026 — usuário: "mostrar na ficha o que banimos na run". */}<h3 className="section-label">BANIDOS DA RUN · {world.banned.length}</h3>{world.banned.length?<ul className="sheet-banned" aria-label="Banidos da run">{world.banned.map(name=><li key={name}><span aria-hidden="true">🚫</span>{name}</li>)}</ul>:<p className="sheet-banned-empty">Nada banido nesta run.</p>}<h3 className="section-label">SUPORTES · {world.allies.length}/{world.stats.supportSlots}</h3>{world.allies.map(id=><AllySheetCard key={id} id={id} world={world}/>)}<article className="growth-tile"><h3>↑ Crescimento por nível</h3><p>O HP cresce com o nível da missão. O dano ganha força mais depressa nos níveis altos. Os bônus de atributo da conta chegam ao máximo no Nv. 25. Cada nível também dá +1% da armadura base e +0,25 de armadura, +0,8% de velocidade de ataque, +0,2% de movimento, +0,15 ponto percentual de crítico e +0,04 HP/s. Sorte ganha +1 a cada 3 níveis.</p><b>Esses ganhos existem mesmo sem itens.</b><p>Sem upgrades disponíveis de técnicas e pílulas: +0,6% extra em um atributo aleatório por nível, aplicado automaticamente.</p>{Object.entries(world.powerlevel??{}).map(([key,count])=><p key={key}>{POWERLEVEL_ATTRIBUTES[key as PowerlevelAttribute]}: +{fmt(count*.8)}% extra · {count} sorteio(s)</p>)}</article></div></section>
    </div><footer className="sheet-footer"><small>WASD mover · R Ultimate · E interagir · Tab mapa rápido · M mapa completo · P ficha</small>{!returningToChoice&&<button onClick={onMap}>Mapa da região · M</button>}<button className="continue-run" onClick={onContinue}>{returningToChoice?'Voltar à escolha':'Continuar missão'}</button></footer>
  </div>;
}
