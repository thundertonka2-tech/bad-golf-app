-- v2360 (Tyler 12/23): trips.logo = { img: data url, m: badge settings }. Also: league and course picture logos could never be saved (a length
-- written inside the pattern, over the server's limit) -> the length is its own check. APPLIED LIVE 2026-12-23.
alter table public.trips add column if not exists logo jsonb;
alter table public.trips drop constraint if exists trips_logo_shape;
alter table public.trips add constraint trips_logo_shape check (logo is null or (jsonb_typeof(logo) = 'object' and length(logo::text) <= 70000 and (coalesce(logo->>'img','') ~ '^data:image/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$' or coalesce(logo->>'a','') ~ '^[a-z0-9-]{1,40}$')));   -- a = a logo shipped in assets/trip-logos
alter table public.leagues drop constraint if exists leagues_logo_shape;
alter table public.leagues add constraint leagues_logo_shape check (logo is null or (logo ? 'e' and length(logo->>'e') <= 8 and coalesce(logo->>'bg','') ~ '^[A-Za-z0-9(),\- .#]{0,40}$') or (logo ? 'img' and length(logo->>'img') <= 24100 and (logo->>'img') ~ '^data:image/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$'));
alter table public.course_logos drop constraint if exists course_logos_img_check;
alter table public.course_logos add constraint course_logos_img_check check (length(img) <= 24100 and img ~ '^data:image/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$');
