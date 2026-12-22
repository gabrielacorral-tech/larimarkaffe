# LARIMAR · larimarkaffee.com

One-Page (Astro) mit Scroll-Erzählung: „Von der Bohne in die Tasse“. Sprache Deutsch, „Sie“.

## Lokal starten

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # statische Seite in dist/
npm run preview
```

## Aufbau

| Szene | Datei | Bewegung |
|---|---|---|
| Willkommen `#start` | `src/components/Hero.astro` | Logo zeichnet sich; Tüte dreht sich (Clip 1), öffnet sich, Bohnen werden Filterkaffee (Clip 2) – per Scroll gesteuert |
| Alles begann mit Neugier `#geschichte` | `Geschichte.astro` | Kaldi-Illustration erscheint in Ebenen |
| Zwei Wurzeln, eine Tasse `#wurzeln` | `Wurzeln.astro` | Larimar-Stein → Karibik → Kaffeeberge (Clip 3) |
| Von der Finca nach Berlin `#herkunft` | `Herkunft.astro` | Karte: Route Santander/Huila → Berlin, Kaffeezweig wächst, Zahlen |
| Unsere Kaffees `#kaffees` | `Kaffees.astro` | Echtes Produktfoto mit Zoom, drei Karten mit echten Etiketten, Geschmacksprofil bei Hover/Tippen |
| Für Ihr Unternehmen `#unternehmen` `#anfrage` | `Unternehmen.astro` | Formular |
| Kontakt `#kontakt` | `Kontakt.astro` | „Un cafecito, bitte.“ schreibt sich |

- Texte & Stammdaten: `src/data/site.ts` (fehlende Angaben stehen als `{{…}}`).
- Scroll-Logik: `src/scripts/motion.ts` (Lenis + GSAP ScrollTrigger), Canvas-Sequenzen: `src/scripts/sequence.ts`.
- `prefers-reduced-motion`: keine Animationen, Standbilder, alles untereinander.
- Schriften lokal (Fontsource), keine Cookies, kein Tracking.

## Clips → Einzelbilder

Originalclips (Higgsfield, Seedance 2.0) liegen in `assets-src/clips/`. Umwandeln in WebP-Sequenzen:

```bash
scripts/extract-frames.sh assets-src/clips/orbit-16x9.mp4 orbit-d 12 1280 60
scripts/extract-frames.sh assets-src/clips/orbit-9x16.mp4 orbit-m 8 640 58
scripts/extract-frames.sh assets-src/clips/chorro-16x9.mp4 pour-d 12 1280 60
scripts/extract-frames.sh assets-src/clips/chorro-9x16.mp4 pour-m 8 640 58
scripts/extract-frames.sh assets-src/clips/larimar-16x9.mp4 larimar-d 12 1280 58
scripts/extract-frames.sh assets-src/clips/larimar-16x9.mp4 larimar-m 8 405 62 "crop=ih*9/16:ih"
```

Karte neu erzeugen: `npm run map`.

## Hosting & Formular (Cloudflare Workers)

Die Seite läuft als Cloudflare Worker mit statischen Assets (`wrangler.jsonc`).
`worker/index.js` liefert `dist/` aus und verschickt Anfragen (`POST /api/anfrage`)
kostenlos über Cloudflare Email Routing (Binding `EMAIL`, kein Email Sending nötig). Empfänger in `MAIL_TO` müssen unter Email Routing → Destination addresses verifiziert sein.

Einrichtung im Cloudflare-Dashboard:

1. Workers & Pages → Create → Worker aus Git-Repo importieren.
   Build-Befehl `npm run build`, Deploy-Befehl `npx wrangler deploy`.
2. Variablen (Worker → Settings → Variables and secrets):
   - `MAIL_TO` – Empfänger; muss in Email Routing als *Destination address* verifiziert sein
   - `MAIL_FROM` – Absender auf der Domain, z. B. `anfrage@larimarkaffee.com`
   - `MAIL_NAME` – optional, Anzeigename (Standard „LARIMAR Website“)
3. Custom Domain `larimarkaffee.com` (und `www`) am Worker hinzufügen.

Email Routing muss für `larimarkaffee.com` aktiv sein. Im Free-Plan gehen Mails nur an
verifizierte Destination addresses. Spamschutz: Honeypot-Feld.

Lokal testen: `npm run build && npx wrangler dev` (Mails werden nur simuliert).

## Noch offen (vom Kunden)

E-Mail, Telefon/WhatsApp, Antwortzeit, Impressum-Daten (Firma, Adresse, USt-IdNr.), Hosting/Mail-Anbieter in der Datenschutzerklärung bestätigen, rechtliche Prüfung.

## Admin-Statistik (`/admin`)

Passwortgeschützte Seite mit Besucherzahlen aus Cloudflare (ohne Tracking-Skript, ohne Cookies).
Im Worker unter **Settings → Variables and secrets** anlegen:

- `ADMIN_PASSWORD` (Secret) – Passwort für den Login (Benutzername beliebig). Ohne diese Variable ist `/admin` ausgeschaltet (404).
- `CF_API_TOKEN` (Secret) – API-Token mit dem Recht **Zone → Analytics → Read** für larimarkaffee.com.
- `CF_ZONE_ID` (Text) – Zone-ID von larimarkaffee.com (Übersichtsseite der Domain, rechte Spalte).

## Anfragen-Datenbank (D1)

Jede Formular-Anfrage wird zusätzlich in der D1-Datenbank `larimarkaffe-anfragen` (Binding `DB`) gespeichert
und im Admin-Bereich unter **Anfragen** angezeigt (inkl. Löschen). Die Datenbank wird beim ersten Deploy
automatisch angelegt, die Tabelle beim ersten Zugriff. Einträge älter als 12 Monate werden automatisch gelöscht.
Falls die E-Mail nicht zugestellt werden kann, ist die Anfrage trotzdem gespeichert (Hinweis „E-Mail nicht zugestellt“).
