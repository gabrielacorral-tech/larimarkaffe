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

## Formular (Cloudflare Pages)

`functions/api/anfrage.js` verschickt Anfragen über [Resend](https://resend.com). In Cloudflare Pages setzen:

- `RESEND_API_KEY` (Secret)
- `MAIL_TO` – Miguels E-Mail
- `MAIL_FROM` – verifizierter Absender, z. B. `LARIMAR Website <anfrage@larimarkaffee.com>`

Build-Befehl `npm run build`, Ausgabeordner `dist`. Spamschutz: Honeypot-Feld.

## Noch offen (vom Kunden)

E-Mail, Telefon/WhatsApp, Antwortzeit, Impressum-Daten (Firma, Adresse, USt-IdNr.), Hosting/Mail-Anbieter in der Datenschutzerklärung bestätigen, rechtliche Prüfung.
