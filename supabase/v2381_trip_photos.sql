-- v2381 (Tyler 12/24/2026): Trip photos. One shared album for a trip and its tourney: photos and 1-minute clips.
-- New files go in a PRIVATE bucket only the people on the trip can open. Adds only; no existing row is changed.

alter table public.event_photos drop constraint if exists event_photos_kind_check;
alter table public.event_photos add constraint event_photos_kind_check check (kind = any (array['t'::text, 'l'::text, 'trip'::text]));
alter table public.event_photos add column if not exists media text not null default 'photo';
alter table public.event_photos add column if not exists bucket text not null default 'event-photos';
alter table public.event_photos add column if not exists dur integer;
alter table public.event_photos add column if not exists taken_at timestamptz;
create index if not exists event_photos_event_idx on public.event_photos (event_id, kind) where removed_at is null;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('trip-media', 'trip-media', false, 157286400, array['image/jpeg', 'video/mp4', 'video/quicktime', 'video/webm'])
on conflict (id) do nothing;

-- who may see an album: the trip's people. A tourney's album also opens for everyone on the trip it belongs to.
create or replace function public._bg_photo_member(p_kind text, p_eid uuid)
returns boolean language sql stable security definer set search_path to 'public' as $function$
  select case p_kind
    when 't' then coalesce(public.tourney_is_member(p_eid), false) or coalesce(public._t2_can_manage(p_eid), false)
                  or exists (select 1 from public.trips tr where tr.tournament_id = p_eid and not coalesce(tr.deleted, false) and public.trip_is_member(tr.id))
    when 'l' then coalesce(public.league_is_member(p_eid), false) or coalesce(public.league_is_commissioner(p_eid), false)
    when 'trip' then coalesce(public.trip_is_member(p_eid), false)
    else false end or coalesce(public.bg_is_app_admin(), false);
$function$;

create or replace function public._bg_photo_manager(p_kind text, p_eid uuid)
returns boolean language sql stable security definer set search_path to 'public' as $function$
  select case p_kind
    when 't' then coalesce(public._t2_can_manage(p_eid), false)
                  or exists (select 1 from public.trips tr where tr.tournament_id = p_eid and not coalesce(tr.deleted, false) and public.trip_is_admin(tr.id))
    when 'l' then coalesce(public.league_is_commissioner(p_eid), false)
    when 'trip' then coalesce(public.trip_is_admin(p_eid), false)
    else false end or coalesce(public.bg_is_app_admin(), false);
$function$;

-- files: trip/<trip id>/<user id>/<name>
drop policy if exists "trip media insert member" on storage.objects;
create policy "trip media insert member" on storage.objects for insert to authenticated
  with check (bucket_id = 'trip-media' and split_part(name, '/', 1) = 'trip' and public._bg_photo_path_eid(name) is not null
              and public._bg_photo_member('trip', public._bg_photo_path_eid(name)) and split_part(name, '/', 3) = (select auth.uid())::text);
drop policy if exists "trip media select member" on storage.objects;
create policy "trip media select member" on storage.objects for select to authenticated
  using (bucket_id = 'trip-media' and public._bg_photo_path_eid(name) is not null and public._bg_photo_member('trip', public._bg_photo_path_eid(name)));
drop policy if exists "trip media delete owner or admin" on storage.objects;
create policy "trip media delete owner or admin" on storage.objects for delete to authenticated
  using (bucket_id = 'trip-media' and public._bg_photo_path_eid(name) is not null
         and (owner_id = (select auth.uid())::text or public._bg_photo_manager('trip', public._bg_photo_path_eid(name))));

create or replace function public.bg_media_add(p_trip uuid, p_path text, p_media text, p_day integer, p_hole integer, p_w integer, p_h integer, p_dur integer, p_taken timestamptz)
returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare uid uuid := auth.uid(); n int; nm text; nid uuid; cap int; pre text;
begin
  if uid is null then return jsonb_build_object('ok', false, 'reason', 'signin'); end if;
  if p_trip is null or p_media is null or p_media not in ('photo', 'video') then return jsonb_build_object('ok', false, 'reason', 'bad'); end if;
  if not exists (select 1 from public.trips where id = p_trip and not coalesce(deleted, false)) then return jsonb_build_object('ok', false, 'reason', 'bad'); end if;
  if not public._bg_photo_member('trip', p_trip) then return jsonb_build_object('ok', false, 'reason', 'not_member'); end if;
  pre := 'trip/' || p_trip || '/' || uid || '/';
  if p_path is null or left(p_path, length(pre)) <> pre or substr(p_path, length(pre) + 1) !~ '^[a-z0-9-]+[.](jpg|mp4|mov|webm)$' then
    return jsonb_build_object('ok', false, 'reason', 'bad_path');
  end if;
  if not exists (select 1 from storage.objects o where o.bucket_id = 'trip-media' and o.name = p_path) then return jsonb_build_object('ok', false, 'reason', 'no_file'); end if;
  if p_media = 'video' and coalesce(p_dur, 0) > 62 then return jsonb_build_object('ok', false, 'reason', 'long'); end if;
  cap := case when p_media = 'video' then 60 else 500 end;
  perform pg_advisory_xact_lock(hashtext('bg_media:' || p_trip));
  select count(*) into n from public.event_photos where kind = 'trip' and event_id = p_trip and media = p_media and removed_at is null;
  if n >= cap then return jsonb_build_object('ok', false, 'reason', 'cap', 'count', n); end if;
  select nullif(trim(display_name), '') into nm from public.profiles where id = uid;
  if exists (select 1 from public.trip_silent_admins s where s.trip_id = p_trip and s.user_id = uid) then nm := null; end if;
  insert into public.event_photos (kind, event_id, day, hole, path, url, w, h, uploaded_by, uploader_name, media, bucket, dur, taken_at)
  values ('trip', p_trip, p_day, case when p_hole between 1 and 36 then p_hole end, p_path, '', p_w, p_h, uid, nm, p_media, 'trip-media', p_dur,
          case when p_taken between now() - interval '3 years' and now() + interval '1 day' then p_taken end)
  returning id into nid;
  return jsonb_build_object('ok', true, 'id', nid, 'count', n + 1);
end $function$;
revoke all on function public.bg_media_add(uuid, text, text, integer, integer, integer, integer, integer, timestamptz) from public, anon;
grant execute on function public.bg_media_add(uuid, text, text, integer, integer, integer, integer, integer, timestamptz) to authenticated;

create or replace function public.bg_photo_remove(p_id uuid)
returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare r public.event_photos;
begin
  select * into r from public.event_photos where id = p_id;
  if r.id is null or r.removed_at is not null then return jsonb_build_object('ok', true, 'gone', true); end if;
  if r.uploaded_by is distinct from auth.uid() and not public._bg_photo_manager(r.kind, r.event_id) then
    return jsonb_build_object('ok', false, 'reason', 'not_allowed');
  end if;
  update public.event_photos set removed_at = now(), removed_by = auth.uid() where id = p_id;
  return jsonb_build_object('ok', true, 'path', r.path, 'bucket', r.bucket);
end $function$;

-- deleting an account also removes that person's trip files
create or replace function public.bg_user_storage_paths(p_uid uuid)
returns table(bucket text, path text) language sql stable security definer set search_path to 'public', 'storage' as $function$
  select o.bucket_id::text, o.name::text
    from storage.objects o
   where o.bucket_id in ('feedback-screenshots', 'event-photos', 'trip-media')
     and (o.owner_id = p_uid::text
          or (o.bucket_id = 'feedback-screenshots' and split_part(o.name, '/', 1) = p_uid::text)
          or (o.bucket_id in ('event-photos', 'trip-media') and split_part(o.name, '/', 3) = p_uid::text));
$function$;

-- deleting a trip clears its album rows (the app removes the files just before)
create or replace function public.bg_trg_trip_photos_purge()
returns trigger language plpgsql security definer set search_path to 'public' as $function$
begin
  delete from public.event_photos where kind = 'trip' and event_id = old.id;
  return old;
end $function$;
drop trigger if exists trg_bg_trip_photos_purge on public.trips;
create trigger trg_bg_trip_photos_purge after delete on public.trips for each row execute function public.bg_trg_trip_photos_purge();

-- only the people on the trip: the public event page stops showing the album of a tourney that belongs to a trip
do $p$
declare d text := pg_get_functiondef('public.bg_event_page(uuid,text)'::regprocedure); n text;
begin
  if position('v2381' in d) = 0 then
    n := replace(d, 'where e.kind = ''t'' and e.event_id = p_tid and e.removed_at is null',
                    'where e.kind = ''t'' and e.event_id = p_tid and e.removed_at is null and not exists (select 1 from public.trips x where x.tournament_id = p_tid and not coalesce(x.deleted, false)) /* v2381 */');
    if n = d then raise exception 'bg_event_page looks different than expected, stopping. Nothing was changed.'; end if;
    execute n;
  end if;
end $p$;
