// Supabase Edge Function: send-wager-push - RETIRED (v2352, 2026-12-23)
// Replaced by `send-push` in July. Nothing calls it any more; this answers quietly so an old phone shows no error.
// Deployed with verify_jwt = true. Reads nothing, sends nothing, needs no secrets.
const CORS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
Deno.serve((req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  return new Response(JSON.stringify({ sent: {}, skipped: "retired" }), { status: 200, headers: { ...CORS, "Content-Type": "application/json" } });
});
