-- v2401 (Tyler 12/25/2026: the shared event page showed the default for everyone; "Only Bad Golf avatars"): someone signed out sees which Bad Golf avatar a player picked,
-- never his saved picture. Only a number leaves the server, and only while the saved picture is still that avatar. Adds two columns and two functions; changes nothing else.
alter table public.profiles add column if not exists avatar_pick smallint check (avatar_pick between 1 and 999);
alter table public.profiles add column if not exists avatar_pick_md5 text;

create or replace function public.bg_set_avatar_pick(p_n int) returns boolean language plpgsql security definer set search_path to 'public', 'pg_temp' as $f$
begin
  if auth.uid() is null or p_n is null or p_n not between 1 and 999 then return false; end if;
  update public.profiles set avatar_pick = p_n, avatar_pick_md5 = md5(avatar) where id = auth.uid() and avatar is not null;
  return found;
end $f$;
revoke all on function public.bg_set_avatar_pick(int) from public, anon;
grant execute on function public.bg_set_avatar_pick(int) to authenticated;

-- same key check and same opt-out ("Show me on public event pages") as bg_event_page
create or replace function public.bg_event_page_pics(p_tid uuid, p_key text) returns jsonb language plpgsql stable security definer set search_path to 'public', 'pg_temp' as $f$
declare v_key text; v_logo text; v_picks jsonb;
begin
  select settings->>'pageKey' into v_key from public.tournaments where id = p_tid;
  if coalesce(length(v_key), 0) < 12 or p_key is distinct from v_key then return null; end if;
  select data->>(p_tid::text) into v_logo from public.games where code = 'shared:event-images';
  if v_logo is null or length(v_logo) > 400000 or v_logo !~ '^data:image/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$' then v_logo := null; end if;
  select coalesce(jsonb_object_agg(tp.display_name, pr.avatar_pick), '{}'::jsonb) into v_picks
    from public.tournament_players tp join public.profiles pr on pr.id = tp.user_id
   where tp.tournament_id = p_tid and coalesce(pr.public_events, true) and pr.avatar_pick is not null and pr.avatar_pick_md5 = md5(pr.avatar);
  return jsonb_build_object('logo', v_logo, 'picks', v_picks);
end $f$;
revoke all on function public.bg_event_page_pics(uuid, text) from public;
grant execute on function public.bg_event_page_pics(uuid, text) to anon, authenticated;

-- pictures saved before today that are a Bad Golf avatar (matched by picture, 32 of 63)
update public.profiles p set avatar_pick = v.n, avatar_pick_md5 = v.m
  from (values ('0d8cd7f8e6a53c97a0a7bfa869c1b56d', 25), ('d34a4de36a5d13b03c4b3ea0e9258e5f', 21), ('0c64716f3dc939631eb54a38fef06bb8', 22), ('101a576dcdcae17491dbe5b1ab2af418', 28), ('637b0f5dc2e66caa74b62005967cb883', 27), ('8c458c50289c73e1f23bba78553ba6e6', 24), ('db755ab42f008f78003e4f2fc2d85b8a', 45), ('0c50c3bc4c410abe4d0978c969e4f945', 8), ('6409442366687d054c8a75b7f256e4d2', 46), ('659458674eb43d8fbbaa580cb525b9ba', 40), ('4eb0870eada0cc89d3a8c535649c14a1', 51), ('4e655afd3c32ec039bd2c10fc48045d4', 68), ('53ac461f53b2464aa368931de8371e52', 1), ('eef83fd81f17bb96c31c4abacf974d9c', 83), ('bff141bf8de319a2aab773b63c7de7a1', 30), ('688a17d93c2d6fd5f5eea2ac8ac18613', 49), ('885e4bd08f9522d1e2dfb0e5a050d167', 12), ('9afad9b69cfcc5e078e1b4f144d54d3b', 38), ('6decabf4d9096701dc19ab913ee28489', 3), ('b528585183abf049145fd14cf68c1e61', 17), ('c1ece30fe4246a3361ec4842f6d0032c', 23), ('bda62fa684ac9c2068f2a72e2e46b86f', 54), ('801dc024226d1360e8cc73e233f24243', 37), ('3ad58cb3c93aef3c7fd9ec5dbe26a7ad', 43), ('163e557484da2c858dbb2f09d3379308', 39), ('6bef63e7322c0506cb4e51ab627a81fe', 50), ('a5b5db2dfb1b5f40f4fd05e4fda53c61', 47), ('5060f80783aa79691d9ac31a5564abf9', 84), ('e3a10642cb0e63ef010c4fccf70aa5cc', 154), ('af042ef754163c1c80e263b5cd38bee7', 56), ('165bace01a573f6a348a447e0195dfb0', 6), ('2407d898b38904f89b6e820dc1d47290', 59)) v(m, n)
 where p.avatar is not null and md5(p.avatar) = v.m;
