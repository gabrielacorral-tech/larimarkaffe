// Cloudflare Worker: liefert die statische Seite (dist/) aus und verarbeitet
// das Formular unter POST /api/anfrage.
// Versand kostenlos über Cloudflare Email Routing (Binding "EMAIL", siehe wrangler.jsonc):
// Es kann nur an Adressen gesendet werden, die in Email Routing → Destination addresses verifiziert sind.
// Benötigte Variablen (Cloudflare → Worker → Settings → Variables and secrets):
//   MAIL_TO    – Empfänger (Miguels E-Mail; muss in Email Routing als Destination address verifiziert sein)
//   MAIL_FROM  – Absender auf larimarkaffee.com, z. B. "anfrage@larimarkaffee.com"
//   MAIL_NAME  – optional, Anzeigename des Absenders (Standard: "LARIMAR Website")
//   TURNSTILE_SECRET    – Secret des Turnstile-Widgets (Spamschutz)
// Datenbank: D1-Binding "DB" (wird beim ersten Deploy automatisch angelegt), Tabelle entsteht von selbst.
//   TURNSTILE_HOSTNAMES – optional, erlaubte Hostnamen, kommagetrennt
//                         (Standard: larimarkaffee.com,www.larimarkaffee.com)

import { EmailMessage } from 'cloudflare:email';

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

// Einfache MIME-Nachricht (Text + HTML, UTF-8) für EmailMessage bauen
const b64 = (str) => {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/.{76}/g, '$&\r\n');
};
const encWord = (str) => `=?UTF-8?B?${b64(str).replace(/\r\n/g, '')}?=`;
const addr = (email) => String(email).replace(/[\r\n<>"]/g, '');
function mime({ from, fromName, to, replyTo, subject, text, html }) {
  const boundary = `b_${crypto.randomUUID()}`;
  const domain = addr(from).split('@')[1] || 'larimarkaffee.com';
  return [
    `From: ${encWord(fromName)} <${addr(from)}>`,
    `To: <${addr(to)}>`,
    `Reply-To: <${addr(replyTo)}>`,
    `Subject: ${encWord(subject)}`,
    `Date: ${new Date().toUTCString()}`,
    `Message-ID: <${crypto.randomUUID()}@${domain}>`,
    'MIME-Version: 1.0',
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    '',
    `--${boundary}`,
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    b64(text),
    `--${boundary}`,
    'Content-Type: text/html; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    b64(html),
    `--${boundary}--`,
    '',
  ].join('\r\n');
}

// ---------- Datenbank (Cloudflare D1, Binding "DB"): jede Anfrage wird zusätzlich gespeichert ----------
const KEEP_DAYS = 365; // Anfragen werden nach 12 Monaten automatisch gelöscht
let dbReady = false;
async function ensureDb(env) {
  if (!env.DB) return false;
  if (!dbReady) {
    await env.DB.exec(
      'CREATE TABLE IF NOT EXISTS anfragen (id INTEGER PRIMARY KEY AUTOINCREMENT, created_at TEXT NOT NULL, name TEXT, unternehmen TEXT, branche TEXT, email TEXT, telefon TEXT, interesse TEXT, nachricht TEXT, mail_ok INTEGER DEFAULT 0)',
    );
    dbReady = true;
  }
  return true;
}
async function saveAnfrage(env, data) {
  try {
    if (!(await ensureDb(env))) return null;
    await env.DB.prepare(`DELETE FROM anfragen WHERE created_at < datetime('now', '-${KEEP_DAYS} days')`).run();
    const r = await env.DB.prepare(
      'INSERT INTO anfragen (created_at, name, unternehmen, branche, email, telefon, interesse, nachricht) VALUES (datetime(\'now\'), ?, ?, ?, ?, ?, ?, ?)',
    ).bind(data.name, data.unternehmen, data.branche, data.email, data.telefon, data.interesse, data.nachricht).run();
    return r.meta.last_row_id;
  } catch (err) {
    console.error('db_failed', err && err.message);
    return null;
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
  const savedId = await saveAnfrage(env, data);
  if (!env.EMAIL || !env.MAIL_TO || !env.MAIL_FROM) {
    return savedId ? json({ ok: true }) : json({ ok: false, error: 'not_configured' }, 500);
  }

  const rows = [
    ['Name', data.name], ['Unternehmen', data.unternehmen], ['Branche', data.branche || '–'],
    ['E-Mail', data.email], ['Telefon', data.telefon || '–'], ['Interesse', data.interesse || '–'],
    ['Nachricht', data.nachricht || '–'], ['Datenschutz akzeptiert', data.datenschutz],
  ];
  const text = rows.map(([k, v]) => `${k}: ${v}`).join('\n');
  const html = `<h2 style="font-family:sans-serif">Neue Anfrage über larimarkaffee.com</h2><table style="font-family:sans-serif;border-collapse:collapse">${rows
    .map(([k, v]) => `<tr><td style="padding:6px 14px 6px 0;color:#666;vertical-align:top">${k}</td><td style="padding:6px 0;white-space:pre-wrap">${esc(v)}</td></tr>`).join('')}</table>`;

  try {
    const recipients = env.MAIL_TO.split(',').map((x) => x.trim()).filter(Boolean);
    for (const to of recipients) {
      const raw = mime({
        from: env.MAIL_FROM, fromName: env.MAIL_NAME || 'LARIMAR Website', to,
        replyTo: data.email, subject: `Anfrage: ${data.interesse || 'Kontakt'} – ${data.unternehmen}`, text, html,
      });
      await env.EMAIL.send(new EmailMessage(env.MAIL_FROM, to, raw));
    }
  } catch (err) {
    console.error('send_failed', err && err.message);
    // Gespeichert ist gespeichert: Miguel sieht die Anfrage dann im Admin-Bereich
    return savedId ? json({ ok: true }) : json({ ok: false, error: 'send_failed' }, 502);
  }
  if (savedId) {
    try { await env.DB.prepare('UPDATE anfragen SET mail_ok = 1 WHERE id = ?').bind(savedId).run(); } catch {}
  }
  return json({ ok: true });
}

// ---------- Admin: Statistiken aus Cloudflare (ohne Tracking-Skript, ohne Cookies) ----------
// Variablen: ADMIN_PASSWORD (Secret), CF_API_TOKEN (Secret, Recht „Zone → Analytics → Read“),
//            CF_ZONE_ID (Zone-ID von larimarkaffee.com, steht auf der Übersichtsseite der Domain)

const noindex = { 'X-Robots-Tag': 'noindex, nofollow', 'Cache-Control': 'no-store' };

async function sha256(text) {
  return crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
}

async function adminAuthorized(request, env) {
  const header = request.headers.get('Authorization') || '';
  if (!header.startsWith('Basic ')) return false;
  let password = '';
  try { password = atob(header.slice(6)).split(':').slice(1).join(':'); } catch { return false; }
  const [a, b] = await Promise.all([sha256(password), sha256(env.ADMIN_PASSWORD)]);
  return crypto.subtle.timingSafeEqual(a, b);
}

const STATS_QUERY = `query ($zone: String!, $from: Date!, $to: Date!) {
  viewer { zones(filter: { zoneTag: $zone }) {
    httpRequests1dGroups(limit: 100, filter: { date_geq: $from, date_leq: $to }, orderBy: [date_ASC]) {
      dimensions { date }
      sum { requests pageViews threats countryMap { clientCountryName requests } }
      uniq { uniques }
    }
  } }
}`;

async function adminStats(url, env) {
  if (!env.CF_API_TOKEN || !env.CF_ZONE_ID) return json({ ok: false, error: 'not_configured' }, 500);
  const days = Math.min(Math.max(parseInt(url.searchParams.get('days') || '7', 10) || 7, 1), 30);
  const to = new Date();
  const from = new Date(to.getTime() - (days - 1) * 86400000);
  const iso = (d) => d.toISOString().slice(0, 10);
  let data;
  try {
    const r = await fetch('https://api.cloudflare.com/client/v4/graphql', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.CF_API_TOKEN}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: STATS_QUERY, variables: { zone: env.CF_ZONE_ID, from: iso(from), to: iso(to) } }),
    });
    data = await r.json();
  } catch (err) {
    console.error('stats_failed', err && err.message);
    return json({ ok: false, error: 'upstream' }, 502);
  }
  if (data.errors && data.errors.length) {
    console.error('stats_failed', JSON.stringify(data.errors));
    return json({ ok: false, error: 'upstream', detail: data.errors[0].message }, 502);
  }
  const groups = data?.data?.viewer?.zones?.[0]?.httpRequests1dGroups || [];
  const byDate = new Map(groups.map((g) => [g.dimensions.date, g]));
  const countries = new Map();
  const series = [];
  for (let i = 0; i < days; i++) {
    const date = iso(new Date(from.getTime() + i * 86400000));
    const g = byDate.get(date);
    series.push({
      date,
      visitors: g?.uniq?.uniques || 0,
      pageViews: g?.sum?.pageViews || 0,
      requests: g?.sum?.requests || 0,
      threats: g?.sum?.threats || 0,
    });
    for (const c of g?.sum?.countryMap || []) countries.set(c.clientCountryName, (countries.get(c.clientCountryName) || 0) + c.requests);
  }
  const total = (k) => series.reduce((s, d) => s + d[k], 0);
  return json({
    ok: true,
    days,
    series,
    totals: { visitors: total('visitors'), pageViews: total('pageViews'), requests: total('requests'), threats: total('threats') },
    countries: [...countries].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([code, requests]) => ({ code, requests })),
  });
}

async function adminAnfragen(request, env, url) {
  if (!(await ensureDb(env).catch(() => false))) return json({ ok: false, error: 'not_configured' }, 500);
  if (request.method === 'DELETE') {
    // Nur von der eigenen Admin-Seite aus erlauben
    const origin = request.headers.get('Origin');
    if (origin && origin !== url.origin) return json({ ok: false, error: 'forbidden' }, 403);
    const id = parseInt(url.searchParams.get('id') || '', 10);
    if (!id) return json({ ok: false, error: 'invalid' }, 422);
    await env.DB.prepare('DELETE FROM anfragen WHERE id = ?').bind(id).run();
    return json({ ok: true });
  }
  if (request.method !== 'GET') return json({ ok: false, error: 'method' }, 405);
  const { results } = await env.DB.prepare(
    'SELECT id, created_at, name, unternehmen, branche, email, telefon, interesse, nachricht, mail_ok FROM anfragen ORDER BY id DESC LIMIT 200',
  ).all();
  return json({ ok: true, anfragen: results });
}

async function admin(request, env, url) {
  // Ohne Passwort ist der Admin-Bereich ausgeschaltet
  if (!env.ADMIN_PASSWORD) return env.ASSETS.fetch(new Request(new URL('/__admin-aus', url), request));
  if (!(await adminAuthorized(request, env))) {
    return new Response('Anmeldung erforderlich', {
      status: 401,
      headers: { 'WWW-Authenticate': 'Basic realm="LARIMAR Admin", charset="UTF-8"', ...noindex },
    });
  }
  const res = url.pathname === '/admin/api/stats' ? await adminStats(url, env)
    : url.pathname === '/admin/api/anfragen' ? await adminAnfragen(request, env, url)
    : await env.ASSETS.fetch(request);
  const out = new Response(res.body, res);
  for (const [k, v] of Object.entries(noindex)) out.headers.set(k, v);
  return out;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/admin' || url.pathname.startsWith('/admin/')) return admin(request, env, url);
    if (url.pathname === '/api/anfrage') {
      if (request.method !== 'POST') return new Response('Method Not Allowed', { status: 405, headers: { Allow: 'POST' } });
      return anfrage(request, env);
    }
    return env.ASSETS.fetch(request);
  },
};
