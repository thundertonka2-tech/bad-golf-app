-- v2361 (Tyler 12/23): trips.video = { path } in the private bucket trip-videos (100 MB; the trip's people watch, its admins add and remove) or { url };
-- trip_members.avatar = a picture for a guest. APPLIED LIVE 2026-12-23, self-test passed. Pattern repeats stay under 255 (server limit): lengths are their own check.
alter table public.trips add column if not exists video jsonb;
alter table public.trips drop constraint if exists trips_video_shape;
alter table public.trips add constraint trips_video_shape check (video is null or (jsonb_typeof(video) = 'object' and length(video::text) <= 1000 and (coalesce(video->>'path','') ~ '^[0-9a-f-]{36}/[A-Za-z0-9._-]{1,80}$' or coalesce(video->>'url','') ~ '^https://[^\s"''<>]+$')));
alter table public.trip_members add column if not exists avatar text;
alter table public.trip_members add constraint trip_members_avatar_shape check (avatar is null or (length(avatar) <= 12000 and (avatar ~ '^data:image/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$' or avatar ~ '^https://officialbadgolf\.com/avatars/[a-z0-9-]+\.(jpg|webp)$')));
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values ('trip-videos', 'trip-videos', false, 104857600, array['video/mp4','video/quicktime','video/webm']) on conflict (id) do nothing;
-- storage policies: select = trip_is_member(first folder), insert + delete = trip_is_admin(first folder)
