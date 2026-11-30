/* Cloudflare Pages Function cho /api/reviews (hỗ trợ lưu KV nếu gắn binding REVIEWS_KV) */
const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff'
    }
  });

const cleanText = (val, maxLen) =>
  String(val || '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLen);

export async function onRequestGet({ env }) {
  try {
    if (env && env.REVIEWS_KV) {
      const raw = await env.REVIEWS_KV.get('reviews_list');
      const list = raw ? JSON.parse(raw) : [];
      return json(Array.isArray(list) ? list : []);
    }
    return json([]);
  } catch {
    return json([]);
  }
}

export async function onRequestPost({ request, env }) {
  try {
    const cl = Number(request.headers.get('content-length') || 0);
    if (cl > 32768) {
      return json({ error: 'Payload too large' }, 413);
    }
    const b = await request.json();
    if (!b || typeof b !== 'object' || Array.isArray(b)) {
      return json({ error: 'Invalid request body' }, 400);
    }
    const stars = Number(b.stars);
    if (!Number.isInteger(stars) || stars < 1 || stars > 5) {
      return json({ error: 'Invalid stars rating' }, 400);
    }
    const tags = Array.isArray(b.tags)
      ? b.tags.filter(t => typeof t === 'string').slice(0, 15).map(t => cleanText(t, 120)).filter(Boolean)
      : [];
    const note = typeof b.note === 'string' ? cleanText(b.note, 500) : '';
    const item = {
      id: typeof b.id === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(b.id) ? b.id : `rv-${Date.now()}`,
      stars,
      tags,
      note,
      ts: Number(b.ts) || Date.now()
    };

    if (env && env.REVIEWS_KV) {
      const raw = await env.REVIEWS_KV.get('reviews_list');
      const list = raw ? JSON.parse(raw) : [];
      const next = Array.isArray(list) ? list : [];
      next.unshift(item);
      if (next.length > 200) next.length = 200;
      await env.REVIEWS_KV.put('reviews_list', JSON.stringify(next));
    }

    return json(item, 201);
  } catch {
    return json({ error: 'Invalid request body' }, 400);
  }
}
