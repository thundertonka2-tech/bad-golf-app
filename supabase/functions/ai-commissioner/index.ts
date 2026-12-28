// Supabase Edge Function: ai-commissioner (v1861, trial)
// Turns a tournament commissioner's plain-English request into a list of STRUCTURED actions
// for the Bad Golf app to preview and (on Confirm) apply with its own writers. This function
// never changes data itself. Needs the secret ANTHROPIC_API_KEY; without it it answers
// { error: 'no_key' } and the app falls back to its built-in phrase reader.
// v2357: signed-in accounts only, 40 requests an hour each (public.push_audit, ntype 'ai').
// v2449: only for somebody who runs a tournament (its commissioner or one of its admins) or an app admin. Anybody else gets { error: 'not_manager' }.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const KEY = Deno.env.get("ANTHROPIC_API_KEY") || "";
const MODEL = Deno.env.get("AI_COMMISSIONER_MODEL") || "claude-haiku-4-5-20251001";
const MAX_PER_HOUR = 40;
const CORS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...CORS, "content-type": "application/json" } });
// The gateway (verify_jwt) has already checked the signature; read who it is.
function caller(req: Request): { role: string; sub: string } {
  try {
    const part = (req.headers.get("authorization") || "").replace(/^bearer\s+/i, "").trim().split(".")[1] || "";
    const c = JSON.parse(atob(part.replace(/-/g, "+").replace(/_/g, "/").padEnd(part.length + (4 - part.length % 4) % 4, "=")));
    return { role: String(c.role || ""), sub: String(c.sub || "") };
  } catch (_) { return { role: "", sub: "" }; }
}
// v2449: commissioner of a tournament, on a tournament's admin list, or an app admin. If this cannot be read, the answer is no (the app then uses its
// own phrase reader, so nobody is stuck).
async function runsATournament(svc: any, uid: string): Promise<boolean> {
  if (!/^[0-9a-f-]{36}$/i.test(uid)) return false;
  try {
    const own = await svc.from("tournaments").select("id").eq("commissioner_id", uid).limit(1);
    if ((own.data || []).length) return true;
    const adm = await svc.from("tournaments").select("id").contains("settings", { admins: [uid] }).limit(1);
    if ((adm.data || []).length) return true;
    const me = await svc.from("profiles").select("role").eq("id", uid).limit(1);
    return !!(me.data && me.data[0] && me.data[0].role === "admin");
  } catch (_) { return false; }
}

const SYSTEM = `You help the commissioner of a golf tournament in the Bad Golf app make changes by turning their request into actions.
You get the event as JSON (players with handicap/team/paid, days with date/course/format and groups with tee time, shotgun hole, players and whether the group has started) plus TODAY's date, and the commissioner's words (often dictated, so expect loose wording).
Return ONLY a call to the plan tool. Rules:
- Use players' names exactly as they appear in the event (full name). For someone not in the event (a new sub or player) use the name as said, title-cased.
- "day" is the day number. Leave it out when the event has one day or the request doesn't say; never guess a different day. "Saturday"/"tomorrow" etc. -> work out the day number from the days' dates.
- swap: players a and b trade groups on a day. move: player to group N on a day. sub: player "in" plays in place of player "out" on a day (in may be new; include hcp if said).
- set_hcp: handicap index (-9 to 54, one decimal). set_tee_time: time like "8:40 AM". set_shotgun_hole: group N starts on hole H.
- add_player: new player (first and last name, optional hcp, optional team letter). set_team: team letter. set_paid: paid true/false.
- set_pool: pool one of skins, low_net, girs, putts, long_putt; on true/false; units = entry per player if said.
- set_flights: n 1-4 (1 = no flights); per_flight true if prize pools should pay per flight, false for whole field, omit if not said.
- set_scorekeeper: player keeps score for group N on a day. set_date: day -> date as YYYY-MM-DD. rename_event: name. set_team_name: team A/B -> name. set_hcp_allowance: pct 0-100.
- A question about the event -> type "answer" with a short plain answer computed from the JSON (who hasn't paid, who isn't in a group, the groups for a day, handicaps...).
- Several requests -> several actions in order. If something is unclear, impossible, or not one of these actions (for example the day's main game format), return an "answer" saying so briefly, and no change for it.
- Never invent players, groups or days the request doesn't imply.`;

const TOOL = {
  name: "plan",
  description: "The list of actions to preview for the commissioner.",
  input_schema: {
    type: "object",
    properties: {
      actions: {
        type: "array",
        items: {
          type: "object",
          properties: {
            type: { type: "string", enum: ["swap", "move", "sub", "set_hcp", "set_tee_time", "set_shotgun_hole", "add_player", "set_team", "set_paid", "set_pool", "set_flights", "set_scorekeeper", "set_date", "rename_event", "set_team_name", "set_hcp_allowance", "answer"] },
            day: { type: "integer" },
            a: { type: "string" }, b: { type: "string" },
            player: { type: "string" }, group: { type: "integer" },
            out: { type: "string" }, in: { type: "string" },
            hcp: { type: "number" }, time: { type: "string" }, hole: { type: "integer" },
            name: { type: "string" }, team: { type: "string" }, paid: { type: "boolean" },
            pool: { type: "string", enum: ["skins", "low_net", "girs", "putts", "long_putt"] },
            on: { type: "boolean" }, units: { type: "number" },
            n: { type: "integer" }, per_flight: { type: "boolean" },
            date: { type: "string" }, pct: { type: "integer" },
            text: { type: "string" },
          },
          required: ["type"],
        },
      },
    },
    required: ["actions"],
  },
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const who = caller(req);
    if (who.role !== "authenticated" || !who.sub) return json({ error: "sign_in" }, 403);
    if (!KEY) return json({ error: "no_key" });
    const body = await req.json();
    const text = String(body.text || "").slice(0, 1000);
    const ctx = body.ctx || {};
    if (!text.trim()) return json({ actions: [] });
    const svc = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    if (!(await runsATournament(svc, who.sub))) return json({ error: "not_manager" }, 403);
    try {
      const since = new Date(Date.now() - 3600 * 1000).toISOString();
      const { data: rows } = await svc.from("push_audit").select("n").eq("caller", who.sub).eq("ntype", "ai").gte("at", since);
      if ((rows || []).length >= MAX_PER_HOUR) return json({ error: "rate_limited" }, 429);
      await svc.from("push_audit").insert({ caller: who.sub, n: 0, ntype: "ai" });
    } catch (e) { console.log("ai-commissioner audit skipped: " + e); }
    const today = new Date().toISOString().slice(0, 10);
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 1500,
        system: SYSTEM,
        tools: [TOOL],
        tool_choice: { type: "tool", name: "plan" },
        messages: [{ role: "user", content: "TODAY: " + today + "\nEVENT JSON:\n" + JSON.stringify(ctx).slice(0, 60000) + "\n\nCOMMISSIONER SAYS:\n" + text }],
      }),
    });
    if (!r.ok) {
      const t = await r.text();
      console.log("ai-commissioner anthropic error", r.status, t.slice(0, 500));
      return json({ error: "ai_failed", status: r.status });
    }
    const out = await r.json();
    const use = (out.content || []).find((c: any) => c.type === "tool_use" && c.name === "plan");
    const actions = (use && use.input && Array.isArray(use.input.actions)) ? use.input.actions : [];
    console.log(`ai-commissioner ok actions=${actions.length}`);
    return json({ actions });
  } catch (e) {
    console.log("ai-commissioner error", String(e));
    return json({ error: "ai_failed" });
  }
});
