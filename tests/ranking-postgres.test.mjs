import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';

const ids = Array.from({length:5},(_,i)=>`00000000-0000-4000-8000-00000000000${i+1}`);
const match = (n) => `10000000-0000-4000-8000-${String(n).padStart(12,'0')}`;
const build = { skills:{'Kunai Tática':1}, items:{}, pills:{}, allies:[] };

test('migrações PostgreSQL: conta, placar solo, equipes verificadas e permissões', async () => {
  const db = await PGlite.create();
  try {
    // Supabase fornece estes papéis e auth.uid() via PostgREST. As migrações são as de produção.
    await db.exec(`
      create role anon;
      create role authenticated;
      create role service_role;
      create schema auth;
      create table auth.users (id uuid primary key);
      create function auth.uid() returns uuid language sql stable as
        $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
      grant usage on schema auth to anon,authenticated,service_role;
    `);
    const migrations = new URL('../supabase/migrations/',import.meta.url);
    for (const file of (await readdir(migrations)).filter(name=>name.endsWith('.sql')).sort()) {
      await db.exec(await readFile(new URL(file,migrations),'utf8'));
    }
    const sql = async (statement, params=[]) => (await db.query(statement,params)).rows[0]?.result;
    const as = async (role,id='') => {
      await db.exec('reset role');
      await sql("select set_config('request.jwt.claim.sub',$1,false)",[id]);
      await db.exec('set role '+role);
    };
    for (const [i,id] of ids.entries()) {
      await db.exec('reset role');
      await sql('insert into auth.users values ($1)',[id]);
      await as('authenticated',id);
      await sql('select public.sb_rank_register($1)',[`Teste${i+1}`]);
    }
    await as('authenticated',ids[0]);
    await sql("select public.sb_rank_set_avatar('naruto','jade')");
    const ticket = await sql("select public.sb_rank_start('folha','Genin','naruto') as result");
    const finish = () => sql('select public.sb_rank_finish($1,1,3,1,1,false,1,$2) as result',[ticket,JSON.stringify(build)]);
    await as('authenticated',ids[1]);
    await assert.rejects(finish,/Partida classificada indisponível/);
    await as('authenticated',ids[0]);
    const live = await sql("select public.sb_rank_board(p_ticket=>$1,p_live=>1) as result",[ticket]);
    assert.equal(live.projected.points,1);
    assert.equal(live.top.length,0);
    assert.equal(await finish(),'accepted');
    assert.equal(await finish(),'accepted');
    const solo = await sql('select public.sb_rank_board() as result');
    assert.equal(solo.mine.points,1);
    assert.equal(solo.top[0].member.frame,'jade');
    assert.deepEqual(solo.top[0].featured.build,build);

    const record = (n,players,map,kills) => sql(
      "select public.sb_rank_record_verified_team($1,$2::uuid[],$3,'Genin',$4) as result",
      [match(n),players,map,kills],
    );
    const board = (size,map=null) => sql('select public.sb_rank_team_board($1,null,$2) as result',[map,size]);
    await assert.rejects(record(1,ids.slice(0,2),'folha',12),/permission denied/);
    await assert.rejects(sql('select * from sb_rank.team_matches'),/permission denied/);
    await as('anon');
    assert.deepEqual((await board(2)).top,[]);
    await assert.rejects(record(1,ids.slice(0,2),'folha',12),/permission denied/);

    await as('service_role');
    const duo = ids.slice(0,2);
    assert.equal(await record(1,duo,'folha',12),match(1));
    assert.equal(await record(1,[...duo].reverse(),'folha',12),match(1));
    await assert.rejects(record(1,duo,'folha',80),/divergente/);
    await assert.rejects(record(5,[ids[0],ids[0]],'folha',12),/Equipe inválida/);
    await assert.rejects(record(6,[ids[0],match(90)],'folha',12),/inválido/);
    await assert.rejects(record(7,ids,'folha',12),/Equipe inválida/);
    await record(2,duo,'folha',8);
    await record(3,duo,'areia',4);
    await record(4,ids.slice(0,3),'folha',30);
    await record(8,ids.slice(0,4),'folha',40);
    await record(9,ids.slice(1,3),'folha',10);

    await as('authenticated',ids[1]);
    const duos = await board(2);
    assert.equal(duos.total,2);
    assert.deepEqual(duos.mine,{place:1,points:16});
    assert.equal(duos.top[0].members[0].frame,'jade');
    assert.deepEqual(duos.top[0].members.map(p=>p.id),duo);
    assert.equal((await board(2,'folha')).top[0].points,12);
    assert.equal((await board(3)).top[0].points,30);
    assert.equal((await board(4)).top[0].points,40);

    await as('authenticated',ids[4]);
    assert.equal((await board(2)).mine,null);
    await as('anon');
    assert.equal((await board(2)).mine,null);
    assert.ok(!(await board(2)).top.some(entry=>'email' in entry.members[0]));

    await db.exec('reset role');
    await db.exec(`
      insert into auth.users
      select ('50000000-0000-4000-8000-'||lpad(i::text,12,'0'))::uuid from generate_series(1,101) i;
      insert into sb_rank.profiles(id,name)
      select id,'EquipeQA_'||row_number() over(order by id) from auth.users
      where id::text like '50000000-%';
    `);
    await as('service_role');
    for(let i=1;i<=101;i++) {
      const member='50000000-0000-4000-8000-'+String(i).padStart(12,'0');
      await record(100+i,[ids[4],member],'folha',100+i);
    }
    await as('authenticated',ids[0]);
    const deep = await board(2);
    assert.equal(deep.top.length,100);
    assert.equal(deep.total,103);
    assert.deepEqual(deep.mine,{place:102,points:16});
  } finally {
    await db.close();
  }
});
