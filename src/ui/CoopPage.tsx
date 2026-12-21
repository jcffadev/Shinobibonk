import { useEffect, useRef, useState } from 'react';
import { HERO_BY_ID } from '../game/heroes';
import { coopHeroes,coopEndpoint,type CoopBattle,type CoopHero,type CoopMessage,type CoopRanking,type CoopRoom,type CoopSize } from '../game/coop';
import { readSettings } from '../game/settings';
import { isHeroPlayable } from '../game/account';
import { teamOrder } from '../game/season';
import { mountCoopArena } from '../scene/coopArena';
import { Portrait } from './League';
import './coop.css';

const RANK_LABEL:Record<CoopRanking,string>={
  eligible:'Partida classificada',casual:'Partida casual',sending:'Enviando resultado',
  accepted:'Resultado registrado no ranking',unavailable:'Resultado indisponível',uncompleted:'Partida sem abates',
};

export function CoopPage({name,heroId,onBack}:{name:string;heroId:string;onBack:()=>void}){
  // 21/12/2026: todos os shinobis jogáveis na conta, na ordem dos times; começa com o selecionado no menu.
  const available=coopHeroes(isHeroPlayable).sort((a,b)=>teamOrder(a)-teamOrder(b));
  const [hero,setHero]=useState<CoopHero>(()=>available.includes(heroId)?heroId:available[0]??'naruto');
  const [size,setSize]=useState<CoopSize>(2);
  const [code,setCode]=useState('');
  const [nickname,setNickname]=useState(name);
  const [room,setRoom]=useState<CoopRoom>();
  const [battle,setBattle]=useState<CoopBattle>();
  const [ranking,setRanking]=useState<CoopRanking>('casual');
  const [connection,setConnection]=useState<'connecting'|'ready'|'closed'>('connecting');
  const [retry,reconnect]=useState(0);
  const [message,setMessage]=useState('');
  const socket=useRef<WebSocket|null>(null);
  const latest=useRef<CoopBattle|undefined>(undefined);
  const arena=useRef<HTMLDivElement>(null);
  const me=room?.me;

  useEffect(()=>{
    let ws:WebSocket;
    try{ws=new WebSocket(coopEndpoint());}
    catch{setConnection('closed');return;}
    socket.current=ws;
    setConnection('connecting');
    const closed=()=>setConnection('closed');
    const incoming=(event:MessageEvent<string>)=>{
      let packet:CoopMessage;
      try{packet=JSON.parse(event.data) as CoopMessage;}catch{return;}
      switch(packet.type){
        case 'ready':setConnection('ready');break;
        case 'room':setRoom(packet);setMessage('');break;
        case 'started':setRanking(packet.ranking);setMessage('');break;
        case 'state':latest.current=packet.state;setBattle(packet.state);break;
        case 'ranking':setRanking(packet.result);break;
        case 'error':setMessage(packet.message);break;
        case 'left':
        case 'expired':
          latest.current=undefined;setRoom(undefined);setBattle(undefined);
          setMessage(packet.type==='expired'?'A sala foi encerrada.':'');break;
      }
    };
    ws.addEventListener('message',incoming);
    ws.addEventListener('close',closed);
    return ()=>{
      ws.removeEventListener('message',incoming);
      ws.removeEventListener('close',closed);
      ws.close();socket.current=null;
    };
  },[retry]);

  const inBattle=!!battle;
  useEffect(()=>{
    if(!me||!inBattle||!arena.current)return;
    try{return mountCoopArena(arena.current,()=>latest.current,me);}
    catch{setMessage('A arena precisa de WebGL para exibir a partida.');}
  },[inBattle,me]);

  const send=(data:Record<string,unknown>)=>{
    if(socket.current?.readyState===WebSocket.OPEN)socket.current.send(JSON.stringify(data));
  };
  const playing=battle?.phase==='playing'&&connection==='ready';
  useEffect(()=>{
    if(!playing)return;
    const pressed=new Set<string>();
    let dash=false,ultimate=false;
    const valid=(key:string)=>{
      const {up,down,left,right,slide,ultimate}=readSettings().keys;
      return [up,down,left,right,slide,ultimate,'arrowup','arrowdown','arrowleft','arrowright'].includes(key);
    };
    const down=(e:KeyboardEvent)=>{
      const key=e.key.toLowerCase();
      if(!valid(key))return;
      e.preventDefault();pressed.add(key);
      if(!e.repeat){
        const keys=readSettings().keys;
        if(key===keys.slide)dash=true;
        if(key===keys.ultimate)ultimate=true;
      }
    };
    const up=(e:KeyboardEvent)=>{pressed.delete(e.key.toLowerCase());};
    const clear=()=>{pressed.clear();dash=false;ultimate=false;};
    const interval=window.setInterval(()=>{
      const keys=readSettings().keys;
      const held=(key:string,arrow:string)=>Number(pressed.has(key)||pressed.has(arrow));
      send({type:'input',x:held(keys.right,'arrowright')-held(keys.left,'arrowleft'),
        z:held(keys.down,'arrowdown')-held(keys.up,'arrowup'),dash,ultimate});
      dash=false;ultimate=false;
    },50);
    window.addEventListener('keydown',down);
    window.addEventListener('keyup',up);
    window.addEventListener('blur',clear);
    document.addEventListener('visibilitychange',clear);
    return ()=>{
      window.clearInterval(interval);
      window.removeEventListener('keydown',down);
      window.removeEventListener('keyup',up);
      window.removeEventListener('blur',clear);
      document.removeEventListener('visibilitychange',clear);
      send({type:'input',x:0,z:0});
    };
  },[playing]);

  const restart=()=>{setRoom(undefined);setBattle(undefined);latest.current=undefined;setMessage('');reconnect(n=>n+1);};
  const keys=readSettings().keys;
  const move=[keys.up,keys.left,keys.down,keys.right].join(' ').toUpperCase();
  const dash=keys.slide.toUpperCase(),ult=keys.ultimate.toUpperCase();
  const connected=connection==='ready';
  const choose=(kind:'create'|'join')=>{
    setMessage('');
    send({type:kind,hero,name:nickname,...(kind==='create'?{capacity:size}:{code})});
  };

  return <section className="coop-page">
    <header className="coop-header">
      <button type="button" className="button secondary-button" onClick={onBack}>← Voltar</button>
      <h1>Cooperativo</h1>
    </header>
    {connection==='connecting'&&<p role="status">Conectando à Vila da Folha…</p>}
    {connection==='closed'&&<div className="league-card coop-connection"><p role="alert">A conexão com o servidor da sala foi encerrada.</p><button className="button secondary-button" onClick={restart}>Conectar novamente</button></div>}
    {message&&<p role="status">{message}</p>}
    {!room?<div className="coop-options">
      <section className="league-card coop-choose"><h2>Seu shinobi</h2>
        <label>Nome na sala <input value={nickname} maxLength={20} onChange={event=>setNickname(event.target.value)}/></label>
        <div className="coop-shinobis">{available.map(id=><button type="button" key={id} aria-pressed={hero===id} onClick={()=>setHero(id)}>
          <Portrait id={id}/><span>{HERO_BY_ID[id].name}</span>
        </button>)}</div>
      </section>
      <form className="league-card coop-form" onSubmit={event=>{event.preventDefault();choose('create');}}>
        <h2>Criar sala</h2>
        <label>Equipe <select value={size} onChange={event=>setSize(Number(event.target.value) as CoopSize)}>
          <option value={2}>Dupla</option><option value={3}>Trio</option><option value={4}>Quarteto</option>
        </select></label>
        <button className="button primary-button" disabled={!connected}>Criar sala</button>
      </form>
      <form className="league-card coop-form" onSubmit={event=>{event.preventDefault();choose('join');}}>
        <h2>Entrar em sala</h2>
        <label>Código da sala <input value={code} onChange={event=>setCode(event.target.value.toUpperCase())}
          minLength={6} maxLength={6} pattern="[A-Z2-9]{6}" autoComplete="off" required /></label>
        <button className="button secondary-button" disabled={!connected}>Entrar por código</button>
      </form>
    </div>:!battle?<section className="league-card coop-lobby">
      <header><div><h2>Sala de missão</h2><span>Vila da Folha · Genin · {room.players.length}/{room.capacity}</span></div>
        <div className="coop-code"><output aria-label="Código da sala">{room.code}</output>
          <button type="button" className="button secondary-button" onClick={()=>void navigator.clipboard?.writeText(room.code)
            .then(()=>setMessage('Código copiado.')).catch(()=>setMessage('Selecione o código e copie.'))}>Copiar código</button></div>
      </header>
      <ul className="coop-roster" aria-label="Jogadores na sala">{room.players.map(player=><li key={player.id}>
        <Portrait id={player.hero}/><div><strong>{player.name}{player.id===me?' · Você':''}</strong>
          <small>{HERO_BY_ID[player.hero].name}{player.id===room.host?' · Anfitrião':''}</small></div>
      </li>)}</ul>
      <p>{room.ranking?'Com a equipe completa e autenticada, os abates valem para o ranking.':'Sala casual'}</p>
      <footer><button className="button secondary-button" disabled={!connected} onClick={()=>send({type:'leave'})}>Sair da sala</button>
        {room.host===me?<button className="button primary-button" disabled={!connected||room.players.length!==room.capacity}
          onClick={()=>send({type:'start'})}>Iniciar missão em equipe</button>:<span>Aguardando o anfitrião iniciar.</span>}</footer>
    </section>:<section className="league-card coop-match">
      <div className="coop-match-head">
        <div><h2>Defesa da Vila da Folha</h2><small>{RANK_LABEL[ranking]}</small></div>
        <div className="coop-stats"><strong>{battle.wave===4?'Guardião':battle.wave?('Horda '+battle.wave+'/3'):'Preparação'}</strong>
          <span>{battle.kills} abates</span><span>{Math.floor(battle.time)} s</span></div>
      </div>
      <div className="coop-arena" ref={arena}/>
      <ul className="coop-roster" aria-label="Vida da equipe">{battle.players.map(player=><li key={player.id}
        data-x={player.x.toFixed(2)} data-z={player.z.toFixed(2)} data-player={player.id}>
        <Portrait id={player.hero}/><div><strong>{player.name}{player.id===me?' · Você':''}</strong>
          <meter min={0} max={player.maxHp} value={player.hp} aria-label={'Vida de '+player.name}/>
          <small>{player.connected?Math.ceil(player.hp)+' / '+player.maxHp+' HP':'Desconectado'}</small></div>
      </li>)}</ul>
      {battle.phase==='playing'?<p className="coop-keys"><kbd>{move}</kbd> mover <kbd>{dash}</kbd> esquivar <kbd>{ult}</kbd> especial · ataque automático no alcance</p>:
        <footer><h3>{battle.phase==='victory'?'Missão concluída':'Equipe derrotada'}</h3>
          <button className="button secondary-button" onClick={()=>send({type:'leave'})}>Voltar às salas</button></footer>}
    </section>}
  </section>;
}
