import { NPC_NAMES } from '../game/npcs';
import { ITEM_BY_NAME } from '../game/catalog';
import { HERO_BY_ID } from '../game/heroes';
import { formAt } from '../game/evolution';
import { SkillIcon } from './SkillIcon';
import { ItemIcon, HeroPortrait, groups as STAT_GROUPS } from './RunSheet';
import type { WorldSnapshot } from '../scene/GameCanvas';
import type { LamenReward } from '../game/rewards';
import { damageLabel } from '../game/format';
import '../summary.css';

import type { ResultStatus } from '../game/onlineRanking';
import type { LocalRank } from '../game/ranking';

// Tela de estatísticas pós-run (somente leitura). Deriva tudo do WorldSnapshot final.
const fmt=(value:number,digits=1)=>value.toLocaleString('pt-BR',{maximumFractionDigits:digits});
/** Números grandes abreviados em K, M, B, T, Q, Qi… (26/11/2026 — usuário: "abreviar os números em K, M, T, Q"). Abaixo de mil, o número exato. */
const big=(value:number,digits=1)=>Math.abs(value)>=1000?damageLabel(value):fmt(value,digits);
const clock=(seconds:number)=>`${Math.floor(seconds/60)}:${String(Math.floor(seconds%60)).padStart(2,'0')}`;

export function RunSummary({world,hero,mission,reward=null,rank=null,onlineRankStatus,onRetry,onPrepare,onMenu}:{world:WorldSnapshot;hero:{id:string;name:string};mission:string;reward?:LamenReward|null;rank?:LocalRank|null;onlineRankStatus?:ResultStatus|'sending';onRetry:()=>void;onPrepare:()=>void;onMenu:()=>void}){
  const elapsed=Math.max(0,world.elapsed);
  const dps=elapsed>0?world.totalDamage/elapsed:0;
  const allDamage=world.totalDamage+world.allyDamage;
  const techniqueByName=Object.fromEntries(world.techniques.map(t=>[t.name,t]));
  const damageRows=Object.entries(world.skillDamage).filter(([,v])=>v>0).sort((a,b)=>b[1]-a[1]);
  const topDamage=damageRows[0]?.[1]||1;
  const inventory=Object.entries(world.items).sort((a,b)=>b[1]-a[1]);
  const pills=Object.entries(world.pills);
  const form=formAt(hero.id,world.level).name;
  const metrics:[string,string][]=[
    [clock(elapsed),'TEMPO SOBREVIVIDO'],[big(world.level,0),'NÍVEL'],[`Zona ${world.zone}`,'ZONA ALCANÇADA'],[big(world.kills,0),'ABATES'],
    [big(world.totalDamage,0),'DANO TOTAL'],[big(dps),'DPS MÉDIO'],[big(world.allyDamage,0),'DANO ALIADOS'],[big(world.runMoney,0),'RYU'],
    [String(world.kunai),'KUNAI'],[String(world.shuriken),'SHURIKEN'],[`×${big(world.difficultyScale,2)}`,'AMEAÇA FINAL'],[`${world.allies.length}/${world.stats.supportSlots}`,'SUPORTES'],
  ];
  return <div className="summary-backdrop" role="dialog" aria-modal="true" aria-label="Resumo da run">
    <section className={`summary-card ${world.victory?'won':'lost'}`}>
      <header className="summary-header">
        <HeroPortrait id={hero.id} level={world.level}/>
        <div className="summary-title">
          <small>MISSÃO {mission.toUpperCase()} · ENCERRADA</small>
          <h1>{world.victory?'Missão concluída!':'Seu shinobi caiu'}</h1>
          <p><b>{hero.name}</b> · {form} · Nv. {world.level}{world.bijuu?` · Bijū: ${world.bijuu}`:world.boss?` · Chefe: ${world.boss}`:''}</p>
          {!world.victory&&world.killedBy&&<p className="summary-killer">Golpe final: <b>{world.killedBy.by}</b> · {big(world.killedBy.damage,0)} de dano ({fmt(world.killedBy.damage/Math.max(1,world.killedBy.maxHp)*100,0)}% da sua vida máxima)</p>}
          <p className="summary-hint">{world.victory?'Você derrotou a Bijū e atravessou o portal de saída.':'Fique fora dos círculos vermelhos antes do impacto.'}</p>
        </div>
      </header>
      <div className="summary-metrics">{metrics.map(([value,label])=><div key={label}><strong>{value}</strong><small>{label}</small></div>)}</div>
      {reward&&<section className="summary-lamens" aria-label="Lamens ganhos">
        <div className="summary-lamens-total"><span>🍜</span><div><strong>+{fmt(reward.total,0)} Lamens</strong><small>Creditados na carteira · desempenho da run (Ryu não converte)</small></div></div>
        <ul>{reward.sources.map(s=><li key={s.id} className={s.value?'':'zero'}><span>{s.label}</span><small>{s.detail}</small><b>+{fmt(s.value,0)}</b></li>)}
          <li className="mult"><span>Dificuldade {mission}</span><small>subtotal {fmt(reward.subtotal,0)} × {fmt(reward.multiplier,2)}</small><b>= {fmt(Math.round(reward.subtotal*reward.multiplier),0)}</b></li></ul>
      </section>}
      <div className="summary-body">
        {onlineRankStatus&&<p className="summary-col summary-ranking" role="status">{({sending:'Enviando resultado ao ranking…', accepted:'Resultado registrado na temporada.',review:'Resultado aguardando revisão do ranking.',queued:'Resultado pendente. O jogo tentará enviar novamente.',invalid:'O servidor não aceitou o resultado desta partida.'})[onlineRankStatus]}</p>}
        {rank&&<section className="summary-col summary-ranking"><h2 className="stripe gold">Ranking local <small>Posição {rank.position} nesta região e dificuldade</small></h2><ol>{rank.top.map((entry,index)=><li key={index}><b>{HERO_BY_ID[entry.heroId]?.name??entry.heroId}</b><span>{entry.victory?'Vitória':'Zona '+entry.zone} · {big(entry.kills,0)} abates · {clock(entry.elapsed)}</span></li>)}</ol></section>}
        <section className="summary-col">
          <h2 className="stripe blue">Dano por técnica <small>{damageRows.length} fontes</small></h2>
          {damageRows.length?<ol className="summary-damage">{damageRows.map(([name,value])=>{const t=techniqueByName[name],share=world.totalDamage>0?value/world.totalDamage*100:0;return <li key={name}>
            {t||name===HERO_BY_ID[hero.id]?.ultimate?<SkillIcon heroId={hero.id} name={name}/>:<span className="summary-dot"/>}
            <div><b>{name}{world.skillLevels[name]?<small> Nv. {world.skillLevels[name]}</small>:null}</b><span className="summary-bar"><i style={{width:`${value/topDamage*100}%`}}/></span><small>{big(value,0)} · {fmt(share)}%{elapsed>0?` · ${big(value/elapsed)} DPS`:''}</small></div>
          </li>;})}</ol>:<p className="summary-empty">Nenhum dano registrado.</p>}
          {world.allyDamage>0&&<p className="summary-note">Aliados causaram {big(world.allyDamage,0)} de dano ({allDamage>0?fmt(world.allyDamage/allDamage*100):0}% do dano combinado), contado à parte do dano total do herói.</p>}
        </section>
        <section className="summary-col">
          <h2 className="stripe gold">Build final <small>{inventory.reduce((s,[,n])=>s+n,0)} itens</small></h2>
          <div className="summary-items">{inventory.length?inventory.map(([name,count])=><div className={`summary-item rarity-${ITEM_BY_NAME[name]?.rarity.toLowerCase()??'comum'}`} key={name} title={`${name} · ${ITEM_BY_NAME[name]?.rarity??''}`}><ItemIcon name={name}/><span>{name}</span><b>×{count}</b></div>):<p className="summary-empty">Nenhum item coletado.</p>}</div>
          <h3 className="section-label">PÍLULAS</h3>
          <div className="summary-items">{pills.length?pills.map(([name,count])=><div className="summary-item" key={name}><ItemIcon name={name}/><span title={name}>{name.replace(/^Pílula /,'')}</span><b>Nv. {count}</b></div>):<p className="summary-empty">Nenhuma pílula.</p>}</div>
          <h3 className="section-label">SUPORTES · {world.allies.length}/{world.stats.supportSlots}{world.synergies?.length?' · SINERGIAS: '+world.synergies.map(s=>`${s.name} (${s.members.length})`).join(', '):''}</h3>
          <div className="summary-allies">{world.allies.length?world.allies.map((id,i)=><div key={i}><HeroPortrait id={id}/><small>{HERO_BY_ID[id]?.name??NPC_NAMES[id]??id}</small></div>):<p className="summary-empty">Nenhum suporte recrutado.</p>}</div>
        </section>
        <section className="summary-col summary-attributes">
          <h2 className="stripe purple">Atributos finais</h2>
          <div className="summary-attribute-grid">
          {STAT_GROUPS.map(group=><div className="stat-group" key={group.name}><h3>{group.name}</h3>{group.rows.map(([key,label,percent])=><div className="summary-stat" key={key}><span>{label}</span><b>{big(world.stats[key]*(percent?100:1))}{percent?'%':''}</b></div>)}</div>)}
          </div>
        </section>
      </div>
      <footer className="summary-footer">
        <button className="continue-run" onClick={onRetry}>Tentar novamente</button>
        <button onClick={onPrepare}>Preparar outra missão</button>
        <button onClick={onMenu}>Ir para o menu</button>
      </footer>
    </section>
  </div>;
}
