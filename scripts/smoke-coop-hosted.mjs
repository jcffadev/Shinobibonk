import assert from 'node:assert/strict';
import {setTimeout as sleep} from 'node:timers/promises';
import {WebSocket} from 'ws';

const origin = process.env.COOP_QA_ORIGIN;
const site = new URL(origin ?? 'https://configure-coop-qa-origin.invalid');
const local = site.protocol === 'http:' && site.hostname === '127.0.0.1';
assert.ok((site.protocol === 'https:' || local) && site.origin === origin, 'Informe a origem HTTPS de teste em COOP_QA_ORIGIN.');

const health = await fetch(new URL('/coop/health', site), {signal: AbortSignal.timeout(15_000)});
assert.equal(health.status, 200, 'Servidor de salas indisponível. Confira o deploy e a visibilidade da prévia.');
assert.equal((await health.json()).ok, true);
const socketUrl = new URL('/coop/socket', site);
socketUrl.protocol = local ? 'ws:' : 'wss:';
const rankingUrl = new URL('/.netlify/functions/ranking', site);
const peers = [];
const sessions = [];
const accountData = ['A', 'B'].map(suffix => ({
  email: process.env['COOP_QA_EMAIL_' + suffix],
  password: process.env['COOP_QA_PASSWORD_' + suffix],
  alias: process.env['COOP_QA_ALIAS_' + suffix],
}));
const ranked = accountData.some(account => Object.values(account).some(Boolean));
if (ranked) assert.ok(!local, 'Use HTTPS para testar contas de ranking.');
if (ranked) assert.ok(accountData.every(account => account.email && account.password && /^QA_[a-zA-Z0-9_]{3,17}$/.test(account.alias ?? '')),
  'Configure os dados das duas contas de teste. O apelido deve começar por QA_.');

async function rank(payload, cookie) {
  const response = await fetch(rankingUrl, {
    method: 'POST',
    headers: {Origin: origin, 'Content-Type': 'application/json', ...(cookie ? {Cookie: cookie} : {})},
    body: JSON.stringify(payload), signal: AbortSignal.timeout(12_000), redirect: 'error',
  });
  assert.equal(response.status, 200, 'O ranking não respondeu à operação ' + payload.action + '.');
  return response;
}

async function login(account) {
  const response = await rank({action:'login', email:account.email, password:account.password});
  const cookie = response.headers.get('set-cookie')?.split(';')[0];
  if (cookie) sessions.push(cookie);
  const {player} = await response.json();
  assert.ok(cookie && player?.id && player.alias === account.alias, 'A sessão não corresponde à conta QA indicada.');
  await rank({action:'rpc',method:'sb_rank_register',args:{p_name:account.alias}},cookie);
  return {cookie, id:player.id};
}

function connect(cookie) {
  const socket = new WebSocket(socketUrl, {origin, handshakeTimeout: 15_000, headers: cookie ? {cookie} : {}});
  const peer = {socket, messages: [], send(message) {socket.send(JSON.stringify(message));}};
  socket.on('message', data => peer.messages.push(JSON.parse(data)));
  socket.on('error', error => {peer.error = error;});
  peers.push(peer);
  return peer;
}

async function waitFor(peer, predicate) {
  const until = Date.now() + 15_000;
  do {
    if (peer.error) throw peer.error;
    const message = peer.messages.findLast(predicate);
    if (message) return message;
    await sleep(50);
  } while (Date.now() < until);
  throw new Error('O cooperativo não enviou o estado esperado.');
}

function aim(player, frame) {
  const nearest = frame.enemies.map(enemy => ({enemy, distance:Math.hypot(enemy.x-player.x, enemy.z-player.z)}))
    .sort((a,b) => a.distance-b.distance)[0];
  if (!nearest) return {x:-player.x, z:-player.z};
  const {enemy, distance} = nearest;
  const direction = distance < 3.25 ? -1 : distance > 4 ? 1 : 0;
  const scale = direction / Math.max(1, distance);
  return {x:(enemy.x-player.x)*scale, z:(enemy.z-player.z)*scale, ultimate:distance<4.75, dash:distance<1.5};
}

try {
  const accounts = ranked ? [await login(accountData[0]), await login(accountData[1])] : [];
  if (ranked) assert.notEqual(accounts[0].id, accounts[1].id, 'Use duas contas QA distintas.');
  const host = connect(accounts[0]?.cookie);
  const guest = connect(accounts[1]?.cookie);
  await Promise.all(peers.map(peer => waitFor(peer, message => message.type === 'ready')));
  host.send({type:'create', hero:'naruto', capacity:2, name:'QA Coop A'});
  const room = await waitFor(host, message => message.type === 'room');
  assert.match(room.code, /^[A-Z2-9]{6}$/);
  guest.send({type:'join', code:room.code, hero:'sakura-academia', name:'QA Coop B'});
  const lobbies = await Promise.all(peers.map(peer => waitFor(peer, message => message.type==='room' && message.players.length===2)));
  assert.equal(lobbies[1].code, room.code);
  host.send({type:'start'});
  await Promise.all(peers.map(peer => waitFor(peer, message => message.type==='started' && message.ranking===(ranked?'eligible':'casual'))));
  const initial = (await waitFor(guest, message => message.type==='state')).state;
  const actor = initial.players.find(player => player.id===lobbies[0].me);
  host.send({type:'input', x:1, z:0});
  await waitFor(guest, message => message.type==='state' && message.state.players.some(player => player.id===actor.id && player.x>actor.x+.25));
  console.log('Sala, convite por código e movimento compartilhado passaram.');

  const deadline = Date.now() + 80_000;
  let result;
  while (Date.now() < deadline) {
    const frame = host.messages.findLast(message => message.type==='state')?.state;
    if (frame && frame.phase!=='playing') {result = frame; break;}
    if (frame) peers.forEach((peer,index) => peer.send({type:'input', ...aim(frame.players.find(player => player.id===lobbies[index].me),frame)}));
    await sleep(70);
  }
  assert.equal(result?.phase,'victory');
  assert.equal(result.kills,37);
  const remote = (await waitFor(guest, message => message.type==='state' && message.state.phase==='victory')).state;
  assert.deepEqual(remote,result);
  console.log('Dupla concluiu as três ondas e o Guardião. Os dois clientes receberam 37 abates.');
  if (ranked) {
    await waitFor(guest,message => message.type==='ranking' && message.result==='accepted');
    const board = await (await rank({action:'rpc',method:'sb_rank_team_board',args:{p_size:2}},accounts[0].cookie)).json();
    const team = board.top.find(row => accounts.every(account => row.members?.some(member => member.id===account.id)));
    assert.ok(team?.points>=37 || (board.mine?.place>100 && board.mine.points>=37), 'O resultado da dupla QA não apareceu no placar.');
    console.log('Login das duas contas QA e registro da dupla no ranking passaram.');
  }
} finally {
  for (const peer of peers) peer.socket.terminate();
  await Promise.allSettled(sessions.map(cookie => rank({action:'logout'},cookie)));
}
