import { SEASON_ROSTER } from './season';
import { HERO_BY_ID } from './heroes';
export const coopAvailable=import.meta.env.DEV||import.meta.env.VITE_COOP_ONLINE==='1';
/**
 * Shinobis do cooperativo (21/12/2026 — usuário: "veja porque não é possível selecionar todos os personagens que temos disponiveis para
 * jogar no modo cooperativo... Deveria ele entender o que tem disponivel na conta"): qualquer um da temporada que a conta pode jogar.
 * O servidor tem a ficha de todo o elenco da temporada (server/coopHeroes.mjs).
 */
export const COOP_STARTERS=['naruto','sasuke-academia','sakura-academia'] as const;
export type CoopHero=string;
export const coopHeroes=(playable:(id:string)=>boolean)=>Object.keys(SEASON_ROSTER).filter(id=>HERO_BY_ID[id]&&playable(id));
export type CoopSize=2|3|4;
export type CoopParticipant={id:string;name:string;hero:CoopHero;signedIn:boolean};
export type CoopRoom={code:string;capacity:CoopSize;me:string;host:string;players:CoopParticipant[];ranking:boolean};
export type CoopRanking='eligible'|'casual'|'sending'|'accepted'|'unavailable'|'uncompleted';
export type CoopPlayer=Omit<CoopParticipant,'signedIn'>&{
  x:number;z:number;dx:number;dz:number;hp:number;maxHp:number;hitAt:number;attackAt:number;
  dashAt:number;dashUntil:number;ultimateAt:number;connected:boolean;
};
export type CoopEnemy={id:number;x:number;z:number;hp:number;maxHp:number;guardian:boolean};
export type CoopEffect={id:number;type:'hit'|'pulse';color:string;x:number;z:number;tx?:number;tz?:number;until:number};
export type CoopBattle={
  time:number;wave:number;incoming:number;phase:'playing'|'victory'|'defeat';kills:number;
  players:CoopPlayer[];enemies:CoopEnemy[];effects:CoopEffect[];
};
export type CoopMessage={type:'ready'|'left'|'expired'}|({type:'room'}&CoopRoom)|
  {type:'started';ranking:CoopRanking}|{type:'ranking';result:CoopRanking}|
  {type:'state';state:CoopBattle}|{type:'error';message:string};

export function coopEndpoint(){
  const custom=import.meta.env.VITE_COOP_WS_URL as string|undefined;
  const url=new URL(custom??'/coop/socket',location.href);
  if(url.protocol==='http:')url.protocol='ws:';
  if(url.protocol==='https:')url.protocol='wss:';
  if(location.protocol==='https:'&&url.protocol!=='wss:')throw new Error('O servidor cooperativo precisa usar WSS.');
  return url.href;
}
