/**
 * SolarCarPort storefront worker.
 *
 * Serves the prerendered Next export as static assets and owns the single
 * dynamic route, POST /api/anfrage, which validates a planning inquiry and
 * stores it in KV. Same contract as before: 400 on bad input, 405 on the wrong
 * method, 502 if the store fails, and never a 200 for something not stored.
 *
 * This replaces the Next route handler because a static export cannot host one,
 * and because it removes the need for any remote build.
 */

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const text = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

function validate(body) {
  const name = text(body.name, 80);
  const email = text(body.email, 160);
  const phone = text(body.phone, 40);
  const message = text(body.message, 2000);
  const category = text(body.category, 40) || null;
  const module = text(body.module, 160) || null;
  const spots =
    typeof body.spots === 'number' && Number.isFinite(body.spots)
      ? Math.min(Math.max(Math.floor(body.spots), 1), 500)
      : null;
  const kwp =
    typeof body.kwp === 'number' && Number.isFinite(body.kwp)
      ? Math.round(body.kwp * 100) / 100
      : null;
  const honeypot = text(body.website, 100).length > 0;

  const errors = {};
  if (name.length < 2) errors.name = 'Bitte Namen angeben (mindestens 2 Zeichen).';
  if (!EMAIL.test(email)) errors.email = 'Bitte eine gültige E-Mail-Adresse angeben.';
  if (message.length < 10) errors.message = 'Bitte kurz beschreiben, was Sie brauchen (mindestens 10 Zeichen).';
  if (body.consent !== true) errors.consent = 'Ohne Einwilligung in die Verarbeitung können wir nicht antworten.';

  return {
    ok: Object.keys(errors).length === 0,
    errors,
    value: { name, email, phone, message, category, module, spots, kwp, honeypot },
  };
}

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/api/anfrage') {
      if (request.method === 'GET') {
        return json({ ok: false, errors: { method: 'POST a JSON inquiry.' } }, 405);
      }
      if (request.method !== 'POST') {
        return new Response('Method Not Allowed', { status: 405, headers: { allow: 'POST' } });
      }

      let body;
      try {
        body = await request.json();
      } catch {
        return json({ ok: false, errors: { body: 'Expected a JSON object.' } }, 400);
      }
      if (typeof body !== 'object' || body === null) {
        return json({ ok: false, errors: { body: 'Expected a JSON object.' } }, 400);
      }

      const { ok, errors, value } = validate(body);
      if (value.honeypot) return json({ ok: true, recorded: false, id: null });

      if (!ok) return json({ ok: false, errors }, 400);

      const entry = {
        schema: 'starlight.inquiry.v1',
        id: crypto.randomUUID(),
        at: new Date().toISOString(),
        kind: 'planning-inquiry',
        source: 'solarcarport-storefront',
        category: value.category,
        spots: value.spots,
        kwp: value.kwp,
        module: value.module,
        name: value.name,
        email: value.email,
        phone: value.phone,
        message: value.message,
        qualified: value.spots !== null && value.message.length >= 10,
        country: request.headers.get('cf-ipcountry') ?? null,
      };

      try {
        await env.INQUIRIES.put(`inquiry:${entry.at}:${entry.id}`, JSON.stringify(entry));
        return json({ ok: true, recorded: true, id: entry.id, sink: 'kv' });
      } catch (err) {
        return json({ ok: false, reason: 'store-failed', detail: String(err) }, 502);
      }
    }

    if (url.pathname === '/api/health') {
      return json({ ok: true, service: 'solarcarport-storefront' });
    }

    return env.ASSETS.fetch(request);
  },
};
