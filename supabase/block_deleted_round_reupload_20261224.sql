-- APPLIED LIVE 2026-12-24 (migration block_deleted_round_reupload_20261224). Record only.
-- A phone holding an old copy could upload a deleted round again. The server now skips that insert silently.
create table if not exists public.bg_deleted_rounds (code text primary key, deleted_at timestamptz not null default now());
alter table public.bg_deleted_rounds enable row level security;
revoke all on public.bg_deleted_rounds from anon, authenticated;

create or replace function public.bg_trg_note_deleted_round() returns trigger language plpgsql security definer set search_path to 'public' as $f$
begin
  begin
    if old.code is not null and position(':' in old.code) = 0 and old.code not like 't2chat-%' then
      insert into public.bg_deleted_rounds(code, deleted_at) values (old.code, now())
      on conflict (code) do update set deleted_at = excluded.deleted_at;
    end if;
  exception when others then null; end;
  return old;
end $f$;

create or replace function public.bg_trg_block_deleted_round() returns trigger language plpgsql security definer set search_path to 'public' as $f$
declare v_del timestamptz; v_made text;
begin
  begin
    if auth.uid() is null then return new; end if;                       -- server-side restore is allowed
    select deleted_at into v_del from public.bg_deleted_rounds where code = new.code;
    if v_del is null then return new; end if;
    if jsonb_typeof(new.data) is distinct from 'object' then return new; end if;
    v_made := new.data->>'createdAt';
    if v_made is null or v_made !~ '^[0-9]{12,14}$' then return new; end if;
    if to_timestamp(v_made::numeric / 1000) >= v_del then return new; end if;   -- a new round reusing the code
    if exists (select 1 from public.games g where g.code = new.code) then return new; end if;
    if not exists (select 1 from public.games g where g.code = 'shared:roster-tombstones'
                      and coalesce(public.bg__jsonb_norm(g.data)->'rounds', '[]'::jsonb) ? new.code) then return new; end if;
    return null;
  exception when others then return new; end;
end $f$;
revoke all on function public.bg_trg_note_deleted_round() from public, anon, authenticated;
revoke all on function public.bg_trg_block_deleted_round() from public, anon, authenticated;

create or replace trigger bg_a00_block_deleted_round before insert on public.games for each row
  when (position(':' in new.code) = 0) execute function public.bg_trg_block_deleted_round();
create or replace trigger trg_bg_note_deleted_round after delete on public.games for each row
  when (position(':' in old.code) = 0) execute function public.bg_trg_note_deleted_round();
-- (then seeded once from the existing tombstone list)
-- TO TURN OFF: drop trigger bg_a00_block_deleted_round on public.games;
