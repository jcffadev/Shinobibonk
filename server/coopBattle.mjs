export const SIZE = 24;
export const TICK = 1 / 30;
const WAVE_DELAY = 2;
const WAVES = [8, 12, 16];
const MAX_SECONDS = 240;
// 21/12/2026: ficha de todo o elenco da temporada (server/coopHeroes.mjs, gerado por scripts/gen-coop-heroes.mjs); antes só os 3 da
// Academia. Naruto, Sasuke e Sakura da Academia mantêm os valores calibrados; as cores de ataque deles também.
import { COOP_STATS } from './coopHeroes.mjs';
const ACADEMY_COLORS = { naruto:'#ffca65', 'sasuke-academia':'#a5baff', 'sakura-academia':'#ffaac7' };
const STARTERS = Object.freeze(Object.fromEntries(Object.entries(COOP_STATS).map(([id,s])=>[id,{...s,color:ACADEMY_COLORS[id]??s.color}])));

/** O shinobi tem ficha no cooperativo (qualquer um da temporada). */
export const starter = (hero) => typeof hero==='string'&&Object.hasOwn(STARTERS,hero);
const distance = (a,b) => Math.hypot(b.x-a.x,b.z-a.z);
const adjust = (value) => Math.max(-SIZE+1,Math.min(SIZE-1,value));
const idle = Object.freeze({x:0,z:0,dash:false,ultimate:false});

export function controls(message) {
  const axis = (v) => typeof v==='number'&&Number.isFinite(v)?Math.max(-1,Math.min(1,v)):0;
  return {x:axis(message.x),z:axis(message.z),dash:message.dash===true,ultimate:message.ultimate===true};
}

export function createBattle(members, random = Math.random) {
  return {
    time:0,wave:0,incoming:WAVE_DELAY,phase:'playing',kills:0,id:0,enemies:[],effects:[],random,
    players:members.map((p,index)=>{
      const stats=STARTERS[p.hero];
      return {id:p.id,name:p.name,hero:p.hero,x:(index-(members.length-1)/2)*2,z:0,
        dx:0,dz:-1,hp:stats.hp,maxHp:stats.hp,stats,input:idle,inputAt:0,
        hitAt:0,attackAt:0,dashUntil:0,dashAt:0,ultimateAt:0,connected:true};
    }),
  };
}

export function applyControls(battle,id,input) {
  const player=battle.players.find(p=>p.id===id);
  if(!player?.connected||battle.phase!=='playing')return;
  player.input=controls(input);
  player.inputAt=battle.time;
}

function spawnWave(battle) {
  battle.wave++;
  const guardian=battle.wave>WAVES.length;
  const extra=battle.players.length-2;
  const count=guardian?1:WAVES[battle.wave-1]+extra*4;
  const ring=guardian?9:12;
  const cap=guardian?190+extra*67:20+battle.wave*4+extra*2;
  for(let i=0;i<count;i++){
    const angle=i/count*Math.PI*2+battle.random()*.45;
    battle.enemies.push({id:++battle.id,x:Math.cos(angle)*ring,z:Math.sin(angle)*ring,
      hp:cap,maxHp:cap,guardian,hitAt:battle.time+.4,damage:guardian?14:5+battle.wave});
  }
}

function damageEnemy(battle,enemy,value){
  enemy.hp-=value;
  if(enemy.hp<=0){enemy.hp=0;battle.kills++;}
}

function playerTurn(battle,p,dt){
  const input=battle.time-p.inputAt<.45?p.input:idle;
  const mag=Math.hypot(input.x,input.z);
  if(mag>.05){p.dx=input.x/mag;p.dz=input.z/mag;}
  if(input.dash&&battle.time>=p.dashAt){
    p.dashAt=battle.time+1.8;p.dashUntil=battle.time+.17;
  }
  const dashing=battle.time<p.dashUntil;
  if(mag>.05||dashing){
    const stride=p.stats.speed*dt*(dashing?2.8:Math.min(1,mag));
    p.x=adjust(p.x+p.dx*stride);p.z=adjust(p.z+p.dz*stride);
  }
  const targets=battle.enemies.filter(e=>e.hp>0);
  if(input.ultimate&&battle.time>=p.ultimateAt){
    p.ultimateAt=battle.time+13;
    for(const enemy of targets) if(distance(p,enemy)<=5)damageEnemy(battle,enemy,32+battle.wave*3);
    battle.effects.push({id:++battle.id,type:'pulse',x:p.x,z:p.z,color:p.stats.color,until:battle.time+.35});
  }
  if(battle.time<p.attackAt)return;
  let target,best=p.stats.range;
  for(const enemy of targets){
    const d=distance(p,enemy);
    if(enemy.hp>0&&d<best){target=enemy;best=d;}
  }
  if(!target)return;
  p.attackAt=battle.time+p.stats.cooldown;
  damageEnemy(battle,target,p.stats.damage+Math.max(0,battle.wave-1)*3);
  battle.effects.push({id:++battle.id,type:'hit',x:p.x,z:p.z,tx:target.x,tz:target.z,color:p.stats.color,until:battle.time+.20});
}

export function tickBattle(battle,dt=TICK){
  if(battle.phase!=='playing')return;
  battle.time+=dt;
  const alive=battle.players.filter(p=>p.connected&&p.hp>0);
  if(!alive.length||battle.time>=MAX_SECONDS){battle.phase='defeat';return;}
  for(const p of alive)playerTurn(battle,p,dt);
  battle.enemies=battle.enemies.filter(e=>e.hp>0);
  battle.effects=battle.effects.filter(e=>e.until>battle.time);
  for(const enemy of battle.enemies){
    let target,best=Infinity;
    for(const p of alive){
      const d=distance(enemy,p);
      if(p.hp>0&&d<best){target=p;best=d;}
    }
    if(!target)break;
    const reach=enemy.guardian?2.2:1.0;
    if(best>reach){
      const stride=Math.min(best-reach,dt*(enemy.guardian?2.5:2.85+battle.wave*.17));
      enemy.x+=(target.x-enemy.x)*stride/best;
      enemy.z+=(target.z-enemy.z)*stride/best;
    }else if(battle.time>=enemy.hitAt){
      enemy.hitAt=battle.time+(enemy.guardian?1.25:.9);
      if(battle.time>=target.dashUntil&&battle.time>=target.hitAt){
        target.hp=Math.max(0,target.hp-enemy.damage);
        target.hitAt=battle.time+.38;
      }
    }
  }
  if(battle.enemies.length)return;
  if(battle.wave>WAVES.length){battle.phase='victory';return;}
  if(!battle.incoming)battle.incoming=battle.time+WAVE_DELAY;
  if(battle.time>=battle.incoming){
    battle.incoming=0;
    for(const p of alive)p.hp=Math.min(p.maxHp,p.hp+Math.ceil(p.maxHp*.18));
    spawnWave(battle);
  }
}

export function battleSnapshot(b){
  return {
    time:b.time,wave:b.wave,incoming:b.incoming,phase:b.phase,kills:b.kills,
    players:b.players.map(({id,hero,name,x,z,dx,dz,hp,maxHp,hitAt,attackAt,dashAt,dashUntil,ultimateAt,connected})=>
      ({id,hero,name,x,z,dx,dz,hp,maxHp,hitAt,attackAt,dashAt,dashUntil,ultimateAt,connected})),
    enemies:b.enemies,effects:b.effects,
  };
}
