import assert from 'node:assert/strict';

const { RANK_QA_ORIGIN, RANK_QA_EMAIL, RANK_QA_PASSWORD, RANK_QA_ALIAS, RANK_QA_CONFIRM_URL } = process.env;
function parseUrl(value,message) {
  try { return new URL(value ?? ''); }
  catch { throw new Error(message); }
}
const originError = 'Informe a origem HTTPS exata da homologação em RANK_QA_ORIGIN.';
const base = parseUrl(RANK_QA_ORIGIN,originError);
assert.ok(base.protocol==='https:'&&base.origin===RANK_QA_ORIGIN,originError);
const endpoint = new URL('/.netlify/functions/ranking',base);
let cookie;

function receiveCookie(response) {
  const header = response.headers.get('set-cookie');
  if (!header) return;
  assert.ok(/^__Host-sb_rank=[^;]*; Path=\/; Max-Age=\d+; HttpOnly; Secure; SameSite=Lax$/.test(header),
    'Cookie de sessão fora do formato esperado.');
  cookie = header.split(';',1)[0];
}

async function post(payload, {code=200,origin=base.origin}={}) {
  const response = await fetch(endpoint,{
    method:'POST',
    headers:{Origin:origin,'Content-Type':'application/json',...(cookie?{Cookie:cookie}:{})},
    body:JSON.stringify(payload),
    redirect:'error',
    signal:AbortSignal.timeout(12000),
  });
  assert.equal(response.status,code,`${payload.method??payload.action} · HTTP inesperado`);
  receiveCookie(response);
  return response.json();
}
const rpc = (method,args,options)=>post({action:'rpc',method,args},options);
const start = {p_map:'folha',p_difficulty:'Genin',p_hero:'naruto'};

await post({action:'session'},{code:403,origin:'https://origem-invalida.example'});
await rpc('sb_rank_start',start,{code:401});
const initial = await rpc('sb_rank_board',{p_map:'folha',p_difficulty:'Genin'});
assert.ok(Number.isInteger(initial.season)&&Array.isArray(initial.top)&&initial.top.length<=100,'Placar público inválido.');
for(const size of [2,3,4]) {
  const board = await rpc('sb_rank_team_board',{p_size:size});
  assert.ok(board.top.every(team=>team.members.length===size),'O placar misturou tamanhos de equipe.');
}
console.log('Placar público, filtros de equipe e recusa de início anônimo passaram.');

if(!RANK_QA_EMAIL&&!RANK_QA_PASSWORD&&!RANK_QA_CONFIRM_URL) process.exit(0);
assert.match(RANK_QA_ALIAS??'',/^QA_[a-zA-Z0-9_]{3,17}$/,'Use uma conta exclusiva de teste com apelido iniciado por QA_.');

if(RANK_QA_CONFIRM_URL) {
  const confirmation = parseUrl(RANK_QA_CONFIRM_URL,'Link de confirmação inválido.');
  assert.ok(confirmation.origin===base.origin&&confirmation.pathname===endpoint.pathname&&confirmation.searchParams.has('confirm'),
    'O link de confirmação deve apontar para o ambiente de homologação.');
  const response = await fetch(confirmation,{redirect:'manual',signal:AbortSignal.timeout(12000)});
  assert.equal(response.status,303,'Confirmação de e-mail sem redirecionamento esperado.');
  assert.ok(response.headers.get('location')===base.origin,'O redirecionamento saiu da origem de homologação.');
  receiveCookie(response);
} else {
  assert.ok(RANK_QA_EMAIL&&RANK_QA_PASSWORD,'Configure o e-mail e a senha da conta QA no ambiente.');
  await post({action:'login',email:RANK_QA_EMAIL,password:RANK_QA_PASSWORD});
}

const player = await post({action:'session'});
assert.ok(player?.id&&player.alias===RANK_QA_ALIAS,'Sessão não pertence à conta QA esperada.');
try {
  await rpc('sb_rank_register',{p_name:RANK_QA_ALIAS});
  await rpc('sb_rank_set_avatar',{p_hero:'naruto',p_frame:'jade'});
  const ticket = await rpc('sb_rank_start',start);
  assert.match(ticket,/^[0-9a-f-]{36}$/i);
  const live = await rpc('sb_rank_board',{p_map:'folha',p_difficulty:'Genin',p_ticket:ticket,p_live:1});
  assert.ok(live.projected?.points>=1,'Não houve projeção para uma partida ativa.');
  const result = {p_ticket:ticket,p_kills:1,p_elapsed:1,p_zone:1,p_level:1,p_victory:false,p_damage:1,
    p_build:{skills:{'Kunai Tática':1},items:{},pills:{},allies:[]}};
  assert.equal(await rpc('sb_rank_finish',result),'accepted');
  assert.equal(await rpc('sb_rank_finish',result),'accepted');
  const board = await rpc('sb_rank_board',{p_map:'folha',p_difficulty:'Genin',p_hero:'naruto'});
  assert.ok(board.mine?.place>=1&&board.mine.points>=1,'Resultado aceito não consta na classificação pessoal.');
  const profile = await rpc('sb_rank_profile',{p_id:player.id});
  assert.equal(profile.avatar,'naruto');
  assert.equal(profile.frame,'jade');
  assert.ok(profile.history?.some(m=>m.kills===1&&m.build?.skills?.['Kunai Tática']===1),
    'A partida de teste e a build não aparecem na ficha.');
  console.log('Conta QA, avatar, projeção, partida, reenvio e ficha passaram.');
} finally {
  await post({action:'logout'});
}
assert.equal(await post({action:'session'}),null);
