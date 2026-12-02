// Cloudflare Pages Function: POST /api/anfrage
// Sendet die Formular-Anfrage per Resend an Miguel.
// Benötigte Umgebungsvariablen (Cloudflare Pages → Settings → Environment variables):
//   RESEND_API_KEY  – API-Key von resend.com (als Secret)
//   MAIL_TO         – Empfänger, z. B. Miguels E-Mail
//   MAIL_FROM       – verifizierter Absender, z. B. "LARIMAR Website <anfrage@larimarkaffee.com>"

const clean = (v, max = 2000) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

export async function onRequestPost({ request, env }) {
  let form;
  try { form = await request.formData(); } catch { return json({ ok: false, error: 'bad_request' }, 400); }

  // Honeypot: Bots füllen das versteckte Feld aus → so tun, als ob alles okay wäre
  if (clean(form.get('website'))) return json({ ok: true });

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
  if (!env.RESEND_API_KEY || !env.MAIL_TO || !env.MAIL_FROM) return json({ ok: false, error: 'not_configured' }, 500);

  const rows = [
    ['Name', data.name], ['Unternehmen', data.unternehmen], ['Branche', data.branche || '–'],
    ['E-Mail', data.email], ['Telefon', data.telefon || '–'], ['Interesse', data.interesse || '–'],
    ['Nachricht', data.nachricht || '–'], ['Datenschutz akzeptiert', data.datenschutz],
  ];
  const text = rows.map(([k, v]) => `${k}: ${v}`).join('\n');
  const html = `<h2 style="font-family:sans-serif">Neue Anfrage über larimarkaffee.com</h2><table style="font-family:sans-serif;border-collapse:collapse">${rows
    .map(([k, v]) => `<tr><td style="padding:6px 14px 6px 0;color:#666;vertical-align:top">${k}</td><td style="padding:6px 0;white-space:pre-wrap">${esc(v)}</td></tr>`).join('')}</table>`;

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env.MAIL_FROM,
      to: env.MAIL_TO.split(',').map((s) => s.trim()),
      reply_to: data.email,
      subject: `Anfrage: ${data.interesse || 'Kontakt'} – ${data.unternehmen}`,
      text,
      html,
    }),
  });
  if (!res.ok) return json({ ok: false, error: 'send_failed' }, 502);
  return json({ ok: true });
}
