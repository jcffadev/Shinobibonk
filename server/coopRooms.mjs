import { randomInt, randomUUID } from 'node:crypto';
import { WebSocketServer } from 'ws';
import { applyControls, battleSnapshot, createBattle, starter, tickBattle } from './coopBattle.mjs';

const ALPHABET='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const MAX_ROOMS=128;
const MAX_CONNECTIONS=512;
const WAIT_TTL=12*60*1000;
const END_TTL=60*1000;
const roomCode=()=>Array.from({length:6},()=>ALPHABET[randomInt(ALPHABET.length)]).join('');
const limits=[2,3,4];

export function attachCoop(server,{origin,accountFor=async()=>null,publish}={}){
  const rooms=new Map();
  const sockets=new WebSocketServer({noServer:true,maxPayload:2048,perMessageDeflate:false});
  const clients=new Set();
  const send=(peer,value)=>{
    if(peer?.socket.readyState===1&&peer.socket.bufferedAmount<128*1024)peer.socket.send(JSON.stringify(value));
  };
  const tell=(room,value)=>room.peers.forEach(peer=>send(peer,value));
  function lobby(room){
    for(const peer of room.peers)send(peer,{
      type:'room',code:room.code,capacity:room.capacity,me:peer.id,host:room.host,
      players:room.peers.map(({id,name,hero,account})=>({id,name,hero,signedIn:!!account})),
      ranking:!!publish&&room.peers.every(p=>p.account),
    });
  }
  function remove(peer){
    const room=peer.room;
    if(!room)return;
    peer.room=null;
    room.peers=room.peers.filter(p=>p!==peer);
    if(!room.peers.length){rooms.delete(room.code);return;}
    if(room.match){
      const player=room.match.players.find(p=>p.id===peer.id);
      if(player)player.connected=false;
      if(room.ranked){room.ranked=false;room.result='casual';tell(room,{type:'ranking',result:room.result});}
      return;
    }
    if(room.host===peer.id)room.host=room.peers[0].id;
    lobby(room);
  }
  function finish(room){
    room.endedAt=Date.now();
    if(!room.ranked||room.match.kills===0){
      room.result=room.ranked?'uncompleted':'casual';
      tell(room,{type:'ranking',result:room.result});
      return;
    }
    room.result='sending';
    tell(room,{type:'ranking',result:room.result});
    const result={id:room.id,players:room.accounts,kills:room.match.kills};
    void Promise.resolve().then(()=>publish(result)).then(()=>{
      room.result='accepted';tell(room,{type:'ranking',result:room.result});
    }).catch(()=>{
      room.result='unavailable';tell(room,{type:'ranking',result:room.result});
    });
  }
  function command(peer,input){
    if(!input||typeof input!=='object'||Array.isArray(input))return;
    const room=peer.room;
    const fail=message=>send(peer,{type:'error',message});
    if(input.type==='leave'){remove(peer);send(peer,{type:'left'});return;}
    if(input.type==='input'){
      if(room?.match)applyControls(room.match,peer.id,input);
      return;
    }
    if(input.type==='start'){
      if(!room||room.host!==peer.id||room.match||room.peers.length!==room.capacity)return fail('A sala precisa estar completa para começar.');
      room.match=createBattle(room.peers);
      room.accounts=room.peers.map(p=>p.account?.id).filter(Boolean);
      room.ranked=!!publish&&new Set(room.accounts).size===room.capacity;
      room.result=room.ranked?'eligible':'casual';
      tell(room,{type:'started',ranking:room.result});
      tell(room,{type:'state',state:battleSnapshot(room.match)});
      return;
    }
    if(input.type!=='create'&&input.type!=='join')return;
    if(room)return fail('Saia da sala atual primeiro.');
    if(!starter(input.hero))return fail('Escolha um shinobi disponível na sua conta.');
    if(input.type==='create'){
      if(!limits.includes(input.capacity)||rooms.size>=MAX_ROOMS)return fail('Não foi possível criar a sala agora.');
      let code;
      do{code=roomCode();}while(rooms.has(code));
      peer.room={id:randomUUID(),code,capacity:input.capacity,host:peer.id,peers:[],createdAt:Date.now()};
      rooms.set(code,peer.room);
    }else{
      const code=typeof input.code==='string'?input.code.trim().toUpperCase():'';
      const target=rooms.get(code);
      if(!target||target.match||target.peers.length>=target.capacity)return fail('Sala indisponível ou cheia.');
      if(peer.account&&target.peers.some(p=>p.account?.id===peer.account.id))return fail('Esta conta já entrou na sala.');
      peer.room=target;
    }
    peer.hero=input.hero;
    peer.name=peer.account?.alias||(typeof input.name==='string'?input.name.trim().slice(0,20):'')||'Convidado';
    peer.room.peers.push(peer);
    lobby(peer.room);
  }
  let frames=0;
  const simulation=setInterval(()=>{
    frames++;
    const now=Date.now();
    for(const room of rooms.values()){
      if(room.endedAt&&now-room.endedAt>END_TTL||!room.match&&now-room.createdAt>WAIT_TTL){
        tell(room,{type:'expired'});
        room.peers.forEach(peer=>{peer.room=null;});
        rooms.delete(room.code);
        continue;
      }
      if(!room.match||room.endedAt)continue;
      tickBattle(room.match);
      if(frames%3===0||room.match.phase!=='playing')tell(room,{type:'state',state:battleSnapshot(room.match)});
      if(room.match.phase!=='playing')finish(room);
    }
  },1000/30);
  const heartbeat=setInterval(()=>{
    for(const peer of clients){
      if(!peer.alive){peer.socket.terminate();continue;}
      peer.alive=false;peer.socket.ping();
    }
  },15000);
  simulation.unref();heartbeat.unref();
  function upgrade(req,socket,head){
    if(req.url?.split('?')[0]!=='/coop/socket')return;
    let sameOrigin=false;
    try{
      const page=new URL(req.headers.origin);
      sameOrigin=origin?page.origin===origin:page.host===req.headers.host&&['http:','https:'].includes(page.protocol);
    }catch{/* origem ausente */}
    if(!sameOrigin||clients.size>=MAX_CONNECTIONS){socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');return;}
    sockets.handleUpgrade(req,socket,head,ws=>{
      const peer={socket:ws,id:randomUUID(),room:null,alive:true,account:null,ready:false,lastInput:0,commands:[]};
      clients.add(peer);
      ws.on('error',()=>ws.terminate());
      ws.on('pong',()=>{peer.alive=true;});
      ws.on('close',()=>{clients.delete(peer);remove(peer);});
      ws.on('message',(data,binary)=>{
        if(!peer.ready||binary)return;
        let input;
        try{input=JSON.parse(data.toString());}catch{return;}
        const now=Date.now();
        if(input?.type==='input'){
          if(now-peer.lastInput<20)return;
          peer.lastInput=now;
        }else{
          peer.commands=peer.commands.filter(t=>now-t<10000);
          if(peer.commands.length>=20)return;
          peer.commands.push(now);
        }
        command(peer,input);
      });
      void Promise.resolve().then(()=>accountFor(req.headers.cookie)).catch(()=>null).then(account=>{
        peer.account=account;peer.ready=true;send(peer,{type:'ready'});
      });
    });
  }
  server.on('upgrade',upgrade);
  let closed=false;
  const stop=()=>{
    if(closed)return;
    closed=true;
    clearInterval(simulation);clearInterval(heartbeat);
    server.off('upgrade',upgrade);
    for(const peer of clients)peer.socket.terminate();
    sockets.close();
  };
  server.once('close',stop);
  return stop;
}
