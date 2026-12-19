import { createServer } from 'node:http';
import { attachCoop } from './coopRooms.mjs';
import { coopRanking } from './coopRanking.mjs';

export function createCoopHttp(){
  const server=createServer((request,response)=>{
    const health=request.url==='/coop/health';
    response.writeHead(health?200:404,{'Content-Type':'application/json','Cache-Control':'no-store'});
    response.end(health?'{"ok":true}':'{"error":"Rota desconhecida."}');
  });
  const ranking=coopRanking();
  const origin=process.env.COOP_ORIGIN??ranking.origin;
  const stop=attachCoop(server,origin===ranking.origin?ranking:{origin});
  return {server,stop};
}
