-- v2478 (12/30/2026): a guest's claim link can be opened again by the account that opened it first. APPLIED LIVE 12/30/2026.
CREATE OR REPLACE FUNCTION public.bg_claim_player(p_token text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  r        player_claims%rowtype;
  v_roster jsonb;
  v_entry  jsonb;
  v_again  boolean;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;

  select * into r from player_claims where token = p_token;
  if r.id is null then return jsonb_build_object('ok', false, 'reason', 'not_found'); end if;
  -- v2478: the account that opened this link may open it again ("Not me" tapped, app closed, answer lost)
  v_again := r.status = 'claimed' and r.claimed_by = auth.uid();
  if r.status <> 'pending' and not v_again then return jsonb_build_object('ok', false, 'reason', 'used'); end if;
  if r.owner_id = auth.uid() then return jsonb_build_object('ok', false, 'reason', 'self'); end if;

  -- Re-checked at REDEEM time, not just at mint time: the named player may have
  -- signed up in between, and their account must win over an older link.
  if not v_again and bg_name_is_registered(r.player_key) then
    return jsonb_build_object('ok', false, 'reason', 'already_owned');
  end if;

  select data into v_roster from games where code = 'roster:' || r.owner_id::text;
  if v_roster is null or jsonb_typeof(v_roster) <> 'array' then
    return jsonb_build_object('ok', false, 'reason', 'no_roster');
  end if;

  -- player_key is computed IDENTICALLY in the client (inviteGuestToClaim):
  -- name.toLowerCase().replace(/[^a-z0-9]/g,'')
  select e into v_entry
    from jsonb_array_elements(v_roster) e
   where lower(regexp_replace(coalesce(e->>'name', ''), '[^a-zA-Z0-9]', '', 'g')) = r.player_key
   limit 1;

  if v_entry is null then return jsonb_build_object('ok', false, 'reason', 'no_entry'); end if;
  if not v_again and coalesce(trim(v_entry->>'email'), '') <> '' then
    return jsonb_build_object('ok', false, 'reason', 'already_owned');
  end if;

  update player_claims
     set status = 'claimed', claimed_by = auth.uid(), claimed_at = now()
   where id = r.id and status = 'pending';
  if not found and not v_again then return jsonb_build_object('ok', false, 'reason', 'used'); end if;   -- somebody else was a moment quicker

  return jsonb_build_object('ok', true, 'player_name', r.player_name, 'entry', v_entry);
end;
$function$
;
