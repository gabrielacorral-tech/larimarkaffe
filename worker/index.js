// Cloudflare Worker: liefert die statische Seite (dist/) aus und verarbeitet
// das Formular unter POST /api/anfrage.
// Versand über Cloudflare Email Service (Binding "EMAIL", siehe wrangler.jsonc).
// Benötigte Variablen (Cloudflare → Worker → Settings → Variables and secrets):
//   MAIL_TO    – Empfänger (Miguels E-Mail; muss in Email Routing als Destination address verifiziert sein)
//   MAIL_FROM  – Absender auf larimarkaffee.com, z. B. "anfrage@larimarkaffee.com"
//   MAIL_NAME  – optional, Anzeigename des Absenders (Standard: "LARIMAR Website")
//   TURNSTILE_SECRET    – Secret des Turnstile-Widgets (Spamschutz)
//   TURNSTILE_HOSTNAMES – optional, erlaubte Hostnamen, kommagetrennt
//                         (Standard: larimarkaffee.com,www.larimarkaffee.com)

const clean = (v, max = 2000) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

const DEFAULT_HOSTNAMES = 'larimarkaffee.com,www.larimarkaffee.com';

// Cloudflare Turnstile serverseitig prüfen. Schlägt im Zweifel fehl (fail closed).
async function turnstileOk(token, request, env) {
  const hostnames = new Set((env.TURNSTILE_HOSTNAMES || DEFAULT_HOSTNAMES).split(',').map((h) => h.trim()).filter(Boolean));
  if (!env.TURNSTILE_SECRET || typeof token !== 'string' || !token || token.length > 2048 || hostnames.size === 0) return false;
  try {
    const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      signal: AbortSignal.timeout(10_000),
      body: new URLSearchParams({
        secret: env.TURNSTILE_SECRET,
        response: token,
        remoteip: request.headers.get('CF-Connecting-IP') || '',
      }),
    });
    if (!r.ok) throw new Error(`siteverify ${r.status}`);
    const result = await r.json();
    return result.success === true && result.action === 'anfrage' && hostnames.has(result.hostname);
  } catch (err) {
    console.error('turnstile_failed', err && err.message);
    return false;
  }
}

async function anfrage(request, env) {
  let form;
  try { form = await request.formData(); } catch { return json({ ok: false, error: 'bad_request' }, 400); }

  // Honeypot: Bots füllen das versteckte Feld aus → so tun, als ob alles okay wäre
  if (clean(form.get('website'))) return json({ ok: true });

  if (!(await turnstileOk(form.get('cf-turnstile-response'), request, env))) {
    return json({ ok: false, error: 'forbidden' }, 403);
  }

  const data = {
    name: clean(form.get('name'), 200),
    unternehmen: clean(form.get('unternehmen'), 200),
    branche: clean(form.get('branche'), 100),
    email: clean(form.get('email'), 200),
    telefon: clean(form.get('telefon'), 60),
    interesse: form.getAll('interesse').map((v) => clean(v, 60)).filter(Boolean).join(', '),
    nachricht: clean(form.get('nachricht'), 5000),
    datenschutz: form.get('datenschutz') ? 'ja' : 'nein',
  };
  if (!data.name || !data.unternehmen || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) || data.datenschutz !== 'ja') {
    return json({ ok: false, error: 'invalid' }, 422);
  }
  if (!env.EMAIL || !env.MAIL_TO || !env.MAIL_FROM) return json({ ok: false, error: 'not_configured' }, 500);

  const rows = [
    ['Name', data.name], ['Unternehmen', data.unternehmen], ['Branche', data.branche || '–'],
    ['E-Mail', data.email], ['Telefon', data.telefon || '–'], ['Interesse', data.interesse || '–'],
    ['Nachricht', data.nachricht || '–'], ['Datenschutz akzeptiert', data.datenschutz],
  ];
  const text = rows.map(([k, v]) => `${k}: ${v}`).join('\n');
  const html = `<h2 style="font-family:sans-serif">Neue Anfrage über larimarkaffee.com</h2><table style="font-family:sans-serif;border-collapse:collapse">${rows
    .map(([k, v]) => `<tr><td style="padding:6px 14px 6px 0;color:#666;vertical-align:top">${k}</td><td style="padding:6px 0;white-space:pre-wrap">${esc(v)}</td></tr>`).join('')}</table>`;

  try {
    await env.EMAIL.send({
      from: { email: env.MAIL_FROM, name: env.MAIL_NAME || 'LARIMAR Website' },
      to: env.MAIL_TO.split(',').map((s) => s.trim()).filter(Boolean),
      replyTo: { email: data.email, name: data.name },
      subject: `Anfrage: ${data.interesse || 'Kontakt'} – ${data.unternehmen}`,
      text,
      html,
    });
  } catch (err) {
    console.error('send_failed', err && err.message);
    return json({ ok: false, error: 'send_failed' }, 502);
  }
  return json({ ok: true });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/anfrage') {
      if (request.method !== 'POST') return new Response('Method Not Allowed', { status: 405, headers: { Allow: 'POST' } });
      return anfrage(request, env);
    }
    return env.ASSETS.fetch(request);
  },
};
