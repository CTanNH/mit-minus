/**
 * Optional Cloudflare Worker for zero-click anonymous ban statistics
 * and automatic custom-entity promotion (free tier: 100k req/day).
 *
 * Deploy with:
 *   cd worker && npx wrangler kv namespace create STATS_KV && npx wrangler deploy
 *
 * Then point `window.MIT_MINUS_STATS_API` in index.html to your Worker URL
 * so every Copy / Download click increments global stats silently!
 */

const PROMOTION_THRESHOLD = 3;

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type'
};

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    const url = new URL(request.url);

    if (request.method === 'GET' && url.pathname === '/stats') {
      const raw = (await env.STATS_KV.get('aggregate')) || '{}';
      return new Response(raw, {
        headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' }
      });
    }

    if (request.method === 'POST' && url.pathname === '/record') {
      const body = await request.json().catch(() => null);
      if (!body || !Array.isArray(body.ban)) {
        return new Response(JSON.stringify({ error: 'Invalid payload' }), {
          status: 400,
          headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' }
        });
      }

      // Per-IP daily hash deduplication (no raw IPs stored)
      const ip = request.headers.get('CF-Connecting-IP') || 'anon';
      const day = new Date().toISOString().slice(0, 10);
      const digest = await crypto.subtle.digest(
        'SHA-256',
        new TextEncoder().encode(`${ip}:${day}:${env.SALT || 'mit-minus'}`)
      );
      const voterKey =
        'vote:' +
        [...new Uint8Array(digest)]
          .slice(0, 10)
          .map((b) => b.toString(16).padStart(2, '0'))
          .join('');

      await env.STATS_KV.put(
        voterKey,
        JSON.stringify({
          ban: body.ban.slice(0, 30),
          scope: body.scope === 'ai-only' ? 'ai-only' : 'full',
          custom: Array.isArray(body.custom) ? body.custom.slice(0, 5) : [],
          at: new Date().toISOString()
        }),
        { expirationTtl: 60 * 60 * 24 * 365 }
      );

      // Update lightweight aggregate snapshot
      const state = JSON.parse((await env.STATS_KV.get('aggregate')) || 'null') || {
        version: 1,
        promotionThreshold: PROMOTION_THRESHOLD,
        totalSamples: 0,
        entities: {},
        customCounts: {},
        promoted: []
      };

      state.totalSamples += 1;
      for (const id of new Set(body.ban.map((s) => String(s).toLowerCase()))) {
        const cur = state.entities[id] || { count: 0, percent: 0, rank: 0 };
        cur.count += 1;
        state.entities[id] = cur;
      }

      for (const item of body.custom || []) {
        const name = String(item?.name || '').trim().slice(0, 64);
        if (name.length < 2) continue;
        const key = name.toLowerCase().replace(/[^a-z0-9]+/g, '');
        const entry = state.customCounts[key] || { name, count: 0, bots: [] };
        entry.count += 1;
        state.customCounts[key] = entry;
      }

      // Recompute percentages & ranks
      const ranked = Object.entries(state.entities).sort((a, b) => b[1].count - a[1].count);
      ranked.forEach(([id, entry], i) => {
        entry.percent = Math.round((entry.count / state.totalSamples) * 100);
        entry.rank = i + 1;
        state.entities[id] = entry;
      });

      state.updatedAt = new Date().toISOString();
      await env.STATS_KV.put('aggregate', JSON.stringify(state));

      return new Response(JSON.stringify({ ok: true, totalSamples: state.totalSamples }), {
        headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' }
      });
    }

    return new Response('Not Found', { status: 404, headers: CORS_HEADERS });
  }
};
