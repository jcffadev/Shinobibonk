import ranking from '../netlify/functions/ranking.mjs';

export function coopRanking(env=process.env){
  const origin=env.RANK_PUBLIC_ORIGIN;
  const base=env.RANK_SUPABASE_URL;
  const service=env.COOP_RANK_SERVICE_KEY;
  if(!origin||!base||!service||!origin.startsWith('https:')||!base.startsWith('https:'))return {};
  return {
    origin,
    accountFor:async cookie=>{
      if(!cookie)return null;
      const response=await ranking(new Request(new URL('/.netlify/functions/ranking',origin),{
        method:'POST',headers:{origin,cookie},body:'{"action":"session"}',
      }));
      if(!response.ok)return null;
      const account=await response.json();
      return account?.id&&account.alias?account:null;
    },
    publish:async ({id,players,kills})=>{
      const headers={apikey:service,'Content-Type':'application/json'};
      if(!service.startsWith('sb_secret_'))headers.Authorization='Bearer '+service;
      const response=await fetch(new URL('/rest/v1/rpc/sb_rank_record_verified_team',base),{
        method:'POST',headers,signal:AbortSignal.timeout(8000),
        body:JSON.stringify({p_match:id,p_players:players,p_map:'folha',p_difficulty:'Genin',p_kills:kills}),
      });
      if(!response.ok||await response.json()!==id)throw new Error('Resultado cooperativo indisponível.');
    },
  };
}
