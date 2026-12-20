import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {randomBytes} from 'node:crypto';
import {existsSync} from 'node:fs';
import {delimiter, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const [projectRef, siteName, mode] = process.argv.slice(2);
assert.match(projectRef ?? '', /^[a-z0-9]{20}$/, 'Informe o Project Ref do Supabase de homologação.');
assert.match(siteName ?? '', /^[a-z0-9][a-z0-9-]*$/, 'Informe o nome do projeto Netlify.');
assert.ok(mode === undefined || mode === '--check', 'Use --check para validar a configuração sem publicar.');

const root = fileURLToPath(new URL('../', import.meta.url));
const alias = 'coop-teste';
const origin = 'https://' + alias + '--' + siteName + '.netlify.app';
const base = 'https://' + projectRef + '.supabase.co';
const packageRoots = [join(root, 'node_modules'), ...(process.env.PATH ?? '').split(delimiter).map(path => resolve(path, '..'))];
function findCli(override, path, label) {
  const found = override || packageRoots.map(directory => join(directory, path)).find(existsSync);
  assert.ok(found && existsSync(found), 'CLI do ' + label + ' indisponível. Use o comando npx do guia de homologação.');
  return found;
}
const supabase = findCli(process.env.SHINOBI_SUPABASE_CLI, 'supabase/dist/supabase.js', 'Supabase');
const netlify = findCli(process.env.SHINOBI_NETLIFY_CLI, 'netlify-cli/bin/run.js', 'Netlify');

function runCli(entry, args, failure, options = {}) {
  const result = spawnSync(process.execPath, [entry, ...args], {cwd:root, encoding:'utf8', ...options});
  if (result.error || result.status !== 0) throw new Error(failure);
  return result.stdout ?? '';
}

function parseResponse(raw,label) {
  try { return JSON.parse(raw); }
  catch { throw new Error('Resposta inválida da CLI do ' + label + '.'); }
}

const sites = parseResponse(runCli(netlify, ['sites:list', '--json'],
  'Não foi possível consultar os projetos. Autorize a CLI do Netlify antes de publicar.'), 'Netlify');
const site = sites.find(entry => entry.name === siteName);
assert.ok(site, 'O projeto Netlify indicado não existe na conta autorizada.');

const {keys} = parseResponse(runCli(supabase, ['projects','api-keys','--remote=' + projectRef,'--reveal','--output-format','json'],
  'Não foi possível ler as chaves. Autorize a CLI do Supabase e confirme o Project Ref de homologação.'), 'Supabase');
const publishable = keys.find(key => key.type === 'publishable')?.api_key;
const service = keys.find(key => key.type === 'secret')?.api_key;
assert.ok(/^sb_publishable_[A-Za-z0-9_-]{20,}$/.test(publishable ?? ''), 'Chave publicável indisponível.');
assert.ok(/^sb_secret_[A-Za-z0-9_-]{20,}$/.test(service ?? ''), 'Chave privada indisponível.');

const health = await fetch(new URL('/rest/v1/rpc/sb_rank_team_board',base),{
  method:'POST',headers:{apikey:publishable,'Content-Type':'application/json'},body:'{"p_size":2}',
  signal:AbortSignal.timeout(12_000),
});
assert.equal(health.status,200,'O placar de equipes ainda não está acessível no Supabase de teste.');
assert.ok(Array.isArray((await health.json()).top));
console.log('Supabase e Netlify de homologação confirmados.');

const buildEnv = {...process.env,CI:'true',VITE_RANKING_ONLINE:'1',VITE_RANKING_TEAMS:'1'};
for (const key of ['RANK_SESSION_SECRET','COOP_RANK_SERVICE_KEY','RANK_SUPABASE_KEY','SUPABASE_ACCESS_TOKEN']) delete buildEnv[key];
if (mode === '--check') {
  runCli(netlify, ['build','--offline','--context','deploy-preview'],
    'O build de homologação falhou.', {env:buildEnv,stdio:'inherit'});
  console.log('Build de homologação validado.');
} else {
  const secret = process.env.RANK_SESSION_SECRET ?? randomBytes(32).toString('hex');
  assert.ok(/^[a-f0-9]{64}$/i.test(secret),'RANK_SESSION_SECRET deve ter 64 caracteres hexadecimais.');
  const args=[
    'deploy','--site',site.id,'--alias',alias,'--context','deploy-preview',
    '--message','Homologação cooperativa com ranking Supabase',
    '--env','RANK_PUBLIC_ORIGIN='+origin,
    '--env','RANK_SUPABASE_URL='+base,
    '--env','RANK_SUPABASE_KEY='+publishable,
    '--secret-env','RANK_SESSION_SECRET='+secret,
    '--secret-env','COOP_RANK_SERVICE_KEY='+service,
    '--json',
  ];
  const output=runCli(netlify,args,'O deploy da prévia falhou. Confira os logs do projeto no painel Netlify.',{env:buildEnv,maxBuffer:8*1024*1024});
  let deploy;
  try { deploy=JSON.parse(output); }
  catch { throw new Error('A CLI não retornou a confirmação de publicação. Confira o deploy no painel.'); }
  assert.ok(deploy.deploy_url && new URL(deploy.deploy_url).protocol==='https:', 'A CLI não retornou a URL da prévia.');
  console.log('Prévia publicada em '+origin);
}
