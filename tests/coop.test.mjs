import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readdir,readFile} from 'node:fs/promises';
import {setTimeout as sleep} from 'node:timers/promises';
import {WebSocket} from 'ws';
import {PGlite} from '@electric-sql/pglite';
import {applyControls,createBattle,tickBattle} from '../server/coopBattle.mjs';
import {attachCoop} from '../server/coopRooms.mjs';

const heroes=['naruto','sakura-academia','sasuke-academia','naruto'];
const aim=(p,world)=>{
  const near=world.enemies.map(e=>({e,d:Math.hypot(p.x-e.x,p.z-e.z)})).sort((a,b)=>a.d-b.d)[0];
  if(!near)return {x:-p.x,z:-p.z};
  const {e,d}=near;
  const direction=d<3.25?-1:d>4?1:0;
  return {x:direction*(e.x-p.x)/Math.max(1,d),z:direction*(e.z-p.z)/Math.max(1,d),ultimate:d<4.75,dash:d<1.5};
};

test('simulação cooperativa de 2 a 4 jogadores encerra as três hordas e o guardião',()=>{
  for(const [count,kills] of [[2,37],[3,49],[4,61]]){
    const state=createBattle(heroes.slice(0,count).map((hero,id)=>({hero,id,name:hero})),()=>.5);
    for(let frame=0;frame<2400&&state.phase==='playing';frame++){
      for(const player of state.players)applyControls(state,player.id,aim(player,state));
      tickBattle(state);
    }
    assert.equal(state.phase,'victory',String(count));
    assert.equal(state.kills,kills);
    assert.ok(state.players.some(p=>p.hp>0));
  }
});

test('sala pelo WebSocket usa as contas e os abates do servidor para registrar o resultado', {timeout:65000},async()=>{
  const db=await PGlite.create();
  const server=createServer();
  const published=[];
  const ids={'qa-a':'c0000000-0000-4000-8000-000000000001','qa-b':'c0000000-0000-4000-8000-000000000002'};
  const stop=attachCoop(server,{
    accountFor:async cookie=>Object.hasOwn(ids,cookie)?({id:ids[cookie],alias:cookie}):null,
    publish:async result=>{
      const row=await db.query("select public.sb_rank_record_verified_team($1,$2::uuid[],'folha','Genin',$3) as id",
        [result.id,result.players,result.kills]);
      assert.equal(row.rows[0].id,result.id);
      published.push(result);
    },
  });
  const clients=[];
  let address;
  function client(name){
    const socket=new WebSocket('ws://'+address+'/coop/socket',{origin:'http://'+address,headers:{cookie:name}});
    const peer={socket,packets:[],send:payload=>socket.send(JSON.stringify(payload))};
    socket.on('message',raw=>peer.packets.push(JSON.parse(raw.toString())));
    clients.push(peer);return peer;
  }
  async function wait(peer,check,timeout=3000){
    const until=Date.now()+timeout;
    do{
      const packet=peer.packets.findLast(check);
      if(packet)return packet;
      await sleep(20);
    }while(Date.now()<until);
    assert.fail('O servidor não enviou a mensagem esperada.');
  }
  try{
    await db.exec(`
      create role anon; create role authenticated; create role service_role;
      create schema auth; create table auth.users (id uuid primary key);
      create function auth.uid() returns uuid language sql stable as $$ select null::uuid $$;
    `);
    const migrations=new URL('../supabase/migrations/',import.meta.url);
    for(const file of (await readdir(migrations)).filter(n=>n.endsWith('.sql')).sort()){
      await db.exec(await readFile(new URL(file,migrations),'utf8'));
    }
    for(const [name,id] of Object.entries(ids)){
      await db.query('insert into auth.users values($1)',[id]);
      await db.query('insert into sb_rank.profiles(id,name) values($1,$2)',[id,name]);
    }
    await db.exec('set role service_role');
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    address='127.0.0.1:'+server.address().port;
    const a=client('qa-a'),b=client('qa-b');
    await Promise.all(clients.map(p=>wait(p,m=>m.type==='ready')));
    a.send({type:'create',hero:heroes[0],capacity:2});
    const room=await wait(a,m=>m.type==='room');
    a.send({type:'start'});
    await wait(a,m=>m.type==='error');
    b.send({type:'join',code:room.code,hero:heroes[1]});
    const models=await Promise.all(clients.map(p=>wait(p,m=>m.type==='room'&&m.players.length===2)));
    assert.equal(models[0].code,models[1].code);
    assert.equal(models[0].ranking,true);
    a.send({type:'start'});
    assert.equal((await wait(a,m=>m.type==='started')).ranking,'eligible');
    a.send({type:'result',kills:9999});
    const deadline=Date.now()+54000;
    while(Date.now()<deadline&&!published.length){
      const frame=a.packets.findLast(m=>m.type==='state')?.state;
      if(frame?.phase==='playing'){
        for(let i=0;i<clients.length;i++){
          const actor=frame.players.find(p=>p.id===models[i].me);
          clients[i].send({type:'input',...aim(actor,frame)});
        }
      }
      await sleep(50);
    }
    const aResult=(await wait(a,m=>m.type==='state'&&m.state.phase!=='playing')).state;
    const bResult=(await wait(b,m=>m.type==='state'&&m.state.phase!=='playing')).state;
    assert.deepEqual(aResult,bResult);
    assert.equal(aResult.phase,'victory');
    assert.equal(aResult.kills,37);
    assert.equal(published.length,1);
    assert.deepEqual(published[0].players,[ids['qa-a'],ids['qa-b']]);
    assert.equal(published[0].kills,37);
    await wait(b,m=>m.type==='ranking'&&m.result==='accepted');
    await db.exec('reset role; set role anon');
    const board=(await db.query('select public.sb_rank_team_board() as board')).rows[0].board;
    assert.equal(board.top[0].points,37);
    assert.deepEqual(board.top[0].members.map(p=>p.id),[ids['qa-a'],ids['qa-b']]);
  }finally{
    stop();
    if(server.listening)await new Promise(resolve=>server.close(resolve));
    await db.close();
  }
});
