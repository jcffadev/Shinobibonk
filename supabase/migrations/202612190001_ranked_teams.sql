begin;

create table sb_rank.team_matches (
  id uuid primary key,
  season integer not null,
  players uuid[] not null check (cardinality(players) between 2 and 4),
  region text not null check (region in ('folha','areia','pedra','nevoa')),
  difficulty text not null check (difficulty in ('Genin','Chunin','Jonin','Kage')),
  kills bigint not null check (kills between 0 and 1000000000),
  finished_at timestamptz not null default now()
);
alter table sb_rank.team_matches enable row level security;
create index sb_rank_team_season on sb_rank.team_matches(season, (cardinality(players)), region, difficulty);

-- Entrada do verificador da partida. A API pública não encaminha esta função.
create function public.sb_rank_record_verified_team(
  p_match uuid, p_players uuid[], p_map text, p_difficulty text, p_kills bigint
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare roster uuid[]; saved sb_rank.team_matches;
begin
  if coalesce(cardinality(p_players),0) not between 2 and 4 or array_ndims(p_players) <> 1
     or array_position(p_players,null) is not null then
    raise exception 'Equipe inválida.';
  end if;
  select array_agg(distinct member order by member) into roster from unnest(p_players) as member;
  if cardinality(roster) <> cardinality(p_players) then raise exception 'Equipe inválida.'; end if;

  -- O mesmo resultado pode ser reenviado, sem contar duas vezes.
  insert into sb_rank.team_matches(id,season,players,region,difficulty,kills)
    select p_match,sb_rank.season_at(now()),roster,p_map,p_difficulty,p_kills
    where (select count(*) from sb_rank.profiles where id=any(roster))=cardinality(roster)
    on conflict (id) do nothing;
  select * into saved from sb_rank.team_matches where id=p_match;
  if not found or (saved.players,saved.region,saved.difficulty,saved.kills)
    is distinct from (roster,p_map,p_difficulty,p_kills) then
    raise exception 'Resultado de equipe inválido ou divergente.';
  end if;
  return saved.id;
end $$;

create function public.sb_rank_team_board(p_map text default null,p_difficulty text default null,p_size integer default 2)
returns jsonb
language sql stable security definer set search_path = '' as $$
  with best as (
    select distinct on (m.players,m.region) m.*
    from sb_rank.team_matches m
    where m.season=sb_rank.season_at(now()) and cardinality(m.players)=p_size
      and (p_map is null or m.region=p_map) and (p_difficulty is null or m.difficulty=p_difficulty)
      and (select count(*) from sb_rank.profiles where id=any(m.players))=cardinality(m.players)
    order by m.players,m.region,m.kills desc,m.finished_at,m.id
  ), totals as (
    select players,sum(kills)::bigint as points from best group by players
  ), positions as (
    select *,row_number() over(order by points desc,players) as place from totals
  ), leaders as (
    select place,points,
      (select jsonb_agg(jsonb_build_object('id',p.id,'name',p.name,'avatar',p.avatar_id,'frame',p.avatar_frame)
        order by lower(p.name),p.id) from sb_rank.profiles p where p.id=any(positions.players)) as members
    from positions where place<=100
  )
  select jsonb_build_object(
    'season',sb_rank.season_at(now()),
    'endsAt',floor(extract(epoch from (timestamptz '2026-11-01 03:00:00+00' + sb_rank.season_at(now())*interval '28 days'))*1000),
    'total',(select count(*) from positions),
    'top',coalesce((select jsonb_agg(to_jsonb(l) order by l.place) from leaders l),'[]'::jsonb),
    'mine',(select jsonb_build_object('place',p.place,'points',p.points)
      from positions p where auth.uid()=any(p.players) order by p.place limit 1)
  )
$$;

revoke execute on function public.sb_rank_record_verified_team(uuid,uuid[],text,text,bigint) from public,anon,authenticated;
grant execute on function public.sb_rank_record_verified_team(uuid,uuid[],text,text,bigint) to service_role;
revoke execute on function public.sb_rank_team_board(text,text,integer) from public;
grant execute on function public.sb_rank_team_board(text,text,integer) to anon,authenticated;
commit;
