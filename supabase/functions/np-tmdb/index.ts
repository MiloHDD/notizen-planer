// TMDB proxy for the Unser-Planer watchlist. The TMDB token stays server-side (secret TMDB_TOKEN).
// Only signed-in members of a planner space may use it.
const TOKEN = Deno.env.get('TMDB_TOKEN') ?? '';
const SB_URL = Deno.env.get('SUPABASE_URL') ?? '';
const SB_ANON = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
const SB_SERVICE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

async function member(auth: string): Promise<boolean> {
  if (!auth.startsWith('Bearer ')) return false;
  const u = await fetch(`${SB_URL}/auth/v1/user`, { headers: { Authorization: auth, apikey: SB_ANON } });
  if (!u.ok) return false;
  const user = await u.json();
  if (!user?.id) return false;
  const m = await fetch(`${SB_URL}/rest/v1/np_members?select=space_id&user_id=eq.${encodeURIComponent(user.id)}`, { headers: { apikey: SB_SERVICE, Authorization: `Bearer ${SB_SERVICE}` } });
  if (!m.ok) return false;
  const rows = await m.json();
  return Array.isArray(rows) && rows.length > 0;
}

async function tmdb(path: string, params: Record<string, string>) {
  const qs = new URLSearchParams({ language: 'de-DE', ...params });
  const headers: Record<string, string> = { accept: 'application/json' };
  if (/^[0-9a-f]{32}$/i.test(TOKEN)) qs.set('api_key', TOKEN); else headers.Authorization = `Bearer ${TOKEN}`;
  const r = await fetch(`https://api.themoviedb.org/3${path}?${qs}`, { headers });
  if (!r.ok) throw new Error(`tmdb ${r.status}`);
  return r.json();
}
const year = (d?: string) => (d && /^\d{4}/.test(d) ? d.slice(0, 4) : '');

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  if (!(await member(req.headers.get('Authorization') ?? ''))) return json({ error: 'unauthorized' }, 401);
  if (!TOKEN) return json({ error: 'not_configured' }, 503);
  let body: any = {};
  try { body = await req.json(); } catch { return json({ error: 'bad_request' }, 400); }
  try {
    if (body.action === 'search') {
      const q = String(body.q ?? '').trim().slice(0, 80);
      if (q.length < 2) return json({ results: [] });
      const r = await tmdb('/search/multi', { query: q, include_adult: 'false', region: 'DE' });
      const results = (r.results ?? []).filter((x: any) => x.media_type === 'movie' || x.media_type === 'tv').slice(0, 8).map((x: any) => ({
        id: x.id, type: x.media_type, title: x.title ?? x.name ?? '', original: x.original_title ?? x.original_name ?? '',
        year: year(x.release_date ?? x.first_air_date), poster: x.poster_path ?? null, genre_ids: x.genre_ids ?? [],
      }));
      return json({ results });
    }
    if (body.action === 'details') {
      const type = body.type === 'tv' ? 'tv' : 'movie';
      const id = Number(body.id);
      if (!Number.isInteger(id) || id <= 0) return json({ error: 'bad_id' }, 400);
      const d = await tmdb(`/${type}/${id}`, { append_to_response: 'watch/providers' });
      const de = d['watch/providers']?.results?.DE ?? {};
      const prov = (list: any[] = []) => list.slice(0, 6).map((p: any) => ({ name: p.provider_name, logo: p.logo_path }));
      return json({
        id, type, title: d.title ?? d.name ?? '', original: d.original_title ?? d.original_name ?? '',
        year: year(d.release_date ?? d.first_air_date), genres: (d.genres ?? []).map((g: any) => g.name).slice(0, 3),
        genre_ids: (d.genres ?? []).map((g: any) => g.id), country: d.origin_country ?? (d.production_countries ?? []).map((c: any) => c.iso_3166_1),
        runtime: type === 'movie' ? (d.runtime ?? null) : (d.episode_run_time?.[0] ?? null),
        seasons: type === 'tv' ? (d.number_of_seasons ?? null) : null, status: d.status ?? '',
        next_air: type === 'tv' ? (d.next_episode_to_air?.air_date ?? null) : null,
        vote: typeof d.vote_average === 'number' ? Math.round(d.vote_average * 10) / 10 : null,
        overview: String(d.overview ?? '').slice(0, 600), poster: d.poster_path ?? null,
        providers: { flatrate: prov(de.flatrate), rent: !!(de.rent?.length), buy: !!(de.buy?.length), link: de.link ?? null },
        fetched: new Date().toISOString().slice(0, 10),
      });
    }
    return json({ error: 'unknown_action' }, 400);
  } catch (e) {
    return json({ error: 'upstream', detail: String(e).slice(0, 120) }, 502);
  }
});
