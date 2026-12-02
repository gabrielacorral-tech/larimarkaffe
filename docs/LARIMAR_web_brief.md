# LARIMAR · Web (MVP B2B) · Brief para código

> One-page con scroll narrativo, mucho movimiento e interacción (Higgsfield).
> Narra Miguel Martínez, el fundador, en primera persona. Trata al cliente de «Sie».
> Objetivo: que el visitante B2B **pida una degustación o el catálogo** a Miguel.
> Idioma: **alemán** (el inglés queda para la fase 2). Sin tienda online.
> Dominio: `larimarkaffee.com`

Los marcadores `{{…}}` son datos que todavía faltan (ver la sección 9).

---

## 1. Público y tono

- **Público:** oficinas, consultas médicas, hoteles, restaurantes y cafés, y tiendas en Berlín y Alemania.
- **Tono:** cercano, elegante y de confianza; transmite que es una empresa familiar. Frases cortas y nada de exageraciones.
- **Prioridad de cada escena:** primero contar la historia y después llevar al formulario. Hay un CTA visible siempre.

---

## 2. Identidad visual

### Colores

| Token | Hex | Uso |
|---|---|---|
| `--karare-dark` | `#8B1E1E` | Texto/acentos Castillo Karare |
| `--karare-mid` | `#C4553F` | **CTA principal** (terracota) |
| `--karare-light` | `#F0C2B2` | Fondo ficha Karare |
| `--tabi-dark` | `#4F1F4A` | Texto/acentos Tabi |
| `--tabi-mid` | `#8E5A8C` | |
| `--tabi-light` | `#D9C3E2` | Fondo ficha Tabi |
| `--caturra-dark` | `#9A5A12` | Texto/acentos Caturra |
| `--caturra-mid` | `#E8952E` | |
| `--caturra-light` | `#F7D6A8` | Fondo ficha Caturra |
| `--larimar-dark` | `#1F3C78` | Azul larimar: navegación, titulares |
| `--larimar-mid` | `#4E66A8` | |
| `--larimar-light` | `#D3DDEF` | Fondos suaves |
| `--kraft` | `#C8A57A` | Color de la bolsa, detalles |
| `--paper` | `#F7F3EE` | Fondo base |

Fondos con un **degradado suave del color de cada café más un grano vectorial fino** que se desvanece hacia abajo, como en las etiquetas.

### Tipografías (Google Fonts)

- **Instrument Sans** (500–600): etiquetas, navegación, botones y titulares cortos. Mayúsculas espaciadas solo en etiquetas pequeñas.
- **Figtree** (400–500): texto corrido.
- **Young Serif**: frases de firma («Un cafecito, bitte.», citas de Miguel).
- **Logo:** SVG propio `logo.svg`. No hay que recrearlo con una fuente.

### Elementos gráficos

- `rama.svg`: ilustración de la rama de café en línea fina.
- `montanas.svg`: ilustración de las montañas con amanecer.
- Sello circular «SPEZIALITÄTENKAFFEE / FILTER» con un amanecer dentro de las montañas (como en la etiqueta).
- Los botones son redondeados, en `--karare-mid`, con texto blanco en Instrument Sans 500 a 18 px.
- No usar cajas ni tarjetas con sombras: la separación se hace con líneas finas y espacio en blanco.

---

## 3. Assets

| Archivo | Estado |
|---|---|
| `logo.svg` | ✅ |
| `rama.svg`, `montanas.svg` | ✅ |
| Fotos de producto: Castillo Karare, Tabi, Caturra | ✅ (de Gaby) |
| Foto de Miguel (retrato cálido, mejor con una taza) | ✅ (de Gaby) |
| Vídeo de vapor y taza (hero) | generar en Higgsfield |
| Ilustración de Kaldi, las cabras y las bayas | generar en Higgsfield, con el estilo de línea de `rama.svg` |
| Transición piedra larimar → mar Caribe → montañas | generar en Higgsfield |
| Mapa Colombia → Berlín | SVG animado |

---

## 4. Navegación

Barra superior fija y transparente que se vuelve sólida al hacer scroll.
- Izquierda: logo.
- Derecha: `Kaffees` · `Für Unternehmen` · `Kontakt` · botón **Verkostung anfragen**, que lleva a `#anfrage`.
- En móvil: menú hamburguesa, con el botón siempre visible.

---

## 5. Escenas (orden de scroll)

### Escena 1 · Willkommen `#start`
**Movimiento:** el logo se dibuja trazo a trazo y la «A» une la montaña con la «R». De fondo, un vídeo lento de vapor sobre una taza. Retrato de Miguel con un fundido suave.

**H1:** Willkommen bei LARIMAR.

**Texto:**
Ich bin Miguel Martínez. Ich komme aus der Dominikanischen Republik und lebe in Berlin. LARIMAR ist unser Familienunternehmen: Spezialitätenkaffee aus Kolumbien, frisch geröstet in Berlin. Für Büros, Praxen, Hotels, Restaurants und Geschäfte, die ihren Gästen einen besonderen Kaffee anbieten möchten.

**Firma (Young Serif):** Lebensfreude, die man schmeckt.

**Botones:** `Verkostung anfragen` (principal, va a `#anfrage`) · `Unsere Kaffees` (secundario, va a `#kaffees`)

---

### Escena 2 · Alles begann mit Neugier `#geschichte`
**Movimiento:** la ilustración de Kaldi con las cabras y las bayas rojas aparece por capas a medida que se hace scroll.

**H2:** Alles begann mit Neugier

**Texto:**
Vor über tausend Jahren sah der Hirte Kaldi in den Bergen Äthiopiens, wie seine Ziegen nach ein paar roten Beeren voller Energie herumsprangen. Er probierte sie selbst. So begann die Reise des Kaffees um die Welt.

---

### Escena 3 · Zwei Wurzeln, eine Tasse `#wurzeln`
**Movimiento:** la piedra larimar azul se transforma en el mar Caribe y después en las montañas de Colombia, usando el estilo de `montanas.svg`.

**H2:** Zwei Wurzeln, eine Tasse

**Texto:**
Auch wir haben mit einer Frage angefangen: Warum weiß man in Deutschland, wo so viel Kaffee getrunken wird, so wenig darüber, wer ihn anbaut und wie anders jede Bohne schmecken kann?

Unser Name kommt vom Larimar, einem Stein so blau wie die Karibik, den es nur in der Dominikanischen Republik gibt. Er verbindet unsere zwei Wurzeln: die dominikanische und die kolumbianische, das Land des Kaffees.

---

### Escena 4 · Von der Finca nach Berlin `#herkunft`
**Movimiento:** en el mapa se dibuja una línea desde Santander y Huila hasta Berlín, y la rama de café crece con el scroll. Las cifras aparecen una tras otra.

**H2:** Von der Finca nach Berlin

**Texto:**
Wir kennen die Menschen hinter jedem Kaffee: Julián Cote auf der Finca Karare in Santander und Familie Bautista auf der Finca El Rincón in Huila. Ihr Kaffee wächst auf 1.650 bis 1.950 Metern Höhe. In Berlin rösten wir ihn frisch, damit Sie in jeder Tasse schmecken, woher er kommt.

**Datos destacados (en grande):**
- 2 Familien-Fincas in Kolumbien
- Frisch geröstet in Berlin
- Ein fester Ansprechpartner

---

### Escena 5 · Unsere Kaffees `#kaffees`
**Movimiento:** cada bolsa gira levemente al hacer scroll. Al pasar el cursor o tocar, aparece el perfil de sabor. Cada ficha tiene el fondo del color de su café. En escritorio, las 3 fichas van en fila; en móvil, en carrusel.

**H2:** Unsere Kaffees
**Intro:** Drei Kaffees, drei Charaktere. Alle als ganze Bohne oder gemahlen erhältlich.

#### Castillo Karare · color Karare
- **Claim:** Ausgewogen und vollmundig, unser Allrounder für die Siebträgermaschine im Büro wie für den Filter.
- **Herkunft:** Piedecuesta, Santander · Finca Karare · 1.950 m
- **Produzent:** Julián Cote
- **Varietät · Aufbereitung:** Castillo · gewaschen
- **Geschmack:** Dunkle Schokolade, Panela, Haselnuss
- **Röstung:** Mittel (●●●○○)
- **Ideal für:** Espresso & Filter: Siebträger, Vollautomat, Mokkakanne, Handfilter
- **Packung:** 500 g

#### Tabi · color Tabi
- **Claim:** Fruchtig und lebendig, für Gäste, die beim Kaffee gern etwas Neues entdecken.
- **Herkunft:** Pitalito, Huila · Finca El Rincón · 1.650 m
- **Produzent:** Familie Bautista
- **Varietät · Aufbereitung:** Tabi · {{Honey o Anaerob: por confirmar}}
- **Geschmack:** Reife Beeren, Panela, rote Früchte, Aprikose, Pfirsich, Kirsche
- **Röstung:** Hell (●●○○○)
- **Ideal für:** Filter: Handfilter, Filtermaschine, French Press
- **Packung:** 250 g

#### Caturra · color Caturra
- **Claim:** Rund und süß, ein Filterkaffee, der allen schmeckt.
- **Herkunft:** Pitalito, Huila · Finca El Rincón · 1.650 m
- **Produzent:** Familie Bautista
- **Varietät · Aufbereitung:** Caturra · gewaschen
- **Geschmack:** Karamell, Panela, Mandarine
- **Röstung:** Hell (●●○○○)
- **Ideal für:** Filter: Handfilter, Filtermaschine, French Press
- **Packung:** 250 g

**Botón bajo las fichas:** `Katalog & Preise anfordern`, que lleva a `#anfrage` con «Katalog & Preise» ya marcado.

---

### Escena 6 · LARIMAR für Ihr Unternehmen `#unternehmen` + `#anfrage`
**Movimiento:** tranquilo. Aquí lo importante es que el formulario se rellene sin esfuerzo.

**H2:** LARIMAR für Ihr Unternehmen

**Texto:**
Guter Kaffee sagt viel über einen Ort. Ob im Büro, im Wartezimmer, im Hotel oder im Restaurant: Wir beraten Sie persönlich und finden gemeinsam den Kaffee, der zu Ihnen und Ihren Gästen passt.

**Sectores (iconos de línea fina):** Büros · Arztpraxen · Hotels · Restaurants & Cafés · Einzelhandel

**H3:** Was Sie von uns bekommen
- Eine Verkostung, bei der Sie unsere Kaffees in Ruhe probieren
- Beratung zu Kaffee und Zubereitung für Ihre Maschine: Siebträger, Vollautomat oder Filter
- Frisch geröstet in Berlin, als ganze Bohne oder gemahlen
- Einen festen Ansprechpartner, der Sie kennt
- Katalog und Preise auf Anfrage

**H3 del formulario:** Verkostung oder Katalog anfragen

| Campo | Tipo | Obligatorio |
|---|---|---|
| Name | text | ✅ |
| Unternehmen | text | ✅ |
| Branche | select: Büro · Arztpraxis · Hotel · Restaurant / Café · Einzelhandel · Sonstiges | |
| E-Mail | email | ✅ |
| Telefon | tel | |
| Ich interessiere mich für | checkboxes: Verkostung · Katalog & Preise · Beratung | |
| Nachricht | textarea | |
| Datenschutz | checkbox: «Ich habe die [Datenschutzerklärung](/datenschutz) gelesen und stimme der Verarbeitung meiner Daten zu.» | ✅ |

- **Botón:** `Anfrage senden`
- **Mensaje de éxito:** Danke! Miguel meldet sich innerhalb von {{zwei}} Werktagen persönlich bei Ihnen.
- **Mensaje de error:** Das hat leider nicht geklappt. Bitte schreiben Sie uns direkt an {{E-Mail}}.
- **Envío a:** {{E-Mail de Miguel}}
- **Antispam:** honeypot o Turnstile, sin captcha visible.

---

### Escena 7 · Kontakt `#kontakt`
**Movimiento:** retrato de Miguel. Para cerrar, el «Un cafecito, bitte.» se escribe como a mano.

**H2:** Lassen Sie uns einen Kaffee trinken.

**Texto (cita de Miguel):**
Seit über zwölf Jahren arbeite ich im Vertrieb und im Kundenservice. Ich weiß, wie wichtig ein verlässlicher Partner ist. Für Details, Preise und Mengen bin ich persönlich für Sie da. Schreiben Sie mir oder rufen Sie an.

— Miguel Martínez, Gründer von LARIMAR

**Contacto:**
- E-Mail: {{E-Mail}}
- Telefon / WhatsApp: {{Telefon}}
- Instagram: [@larimarkaffee](https://instagram.com/larimarkaffee), con icono
- TikTok: [@larimarkaffee](https://tiktok.com/@larimarkaffee), con icono

**Cierre (Young Serif, grande):** „Un cafecito, bitte.“
**Debajo:** LARIMAR · Lebensfreude, die man schmeckt.

---

## 6. Footer

Logo · `Impressum` (`/impressum`) · `Datenschutz` (`/datenschutz`) · © 2026 LARIMAR · iconos de Instagram y TikTok

---

## 7. Páginas legales (obligatorias en Alemania)

- `/impressum`: {{razón social}}, Inh. Miguel Antonio Martinez Mejia, {{dirección legal}}, {{E-Mail}}, {{Telefon}}, {{USt-IdNr. o Steuernummer}}.
- `/datenschutz`: declaración de privacidad conforme al RGPD (DSGVO), que cubra el formulario, el hosting y, si los hay, las fuentes y las analíticas.
- **Cookies:** si no hay analíticas ni embeds, no hace falta banner. Las fuentes de Google van alojadas en el propio servidor (self-hosted).

---

## 8. Requisitos técnicos

- **Rendimiento:** comprimir vídeos y animaciones (WebM/MP4 < 3 MB en el hero, con imagen poster). Imágenes en WebP/AVIF con lazy-load.
- **Accesibilidad:** respetar `prefers-reduced-motion`; en ese caso se muestran imágenes fijas en vez de animaciones. Foco de teclado visible, contraste AA y texto alternativo en todas las imágenes.
- **Móvil primero:** la mayoría de visitas de la feria entrarán desde el QR, es decir, desde el móvil.
- **SEO:**
  - `<title>`: LARIMAR · Spezialitätenkaffee aus Kolumbien, geröstet in Berlin
  - `meta description`: Familienunternehmen aus Berlin: Spezialitätenkaffee aus Kolumbien für Büros, Praxen, Hotels und Gastronomie. Verkostung und Katalog auf Anfrage.
  - `lang="de"`, Open Graph con imagen del producto y favicon del logo.
- **QR:** las etiquetas y el A4 enlazan a `https://larimarkaffee.com`, así que la home tiene que cargar rápido en móvil.

---

## 9. Pendiente del cliente

- [x] Tabi: Honey
- [x] E-mail miguel@larimarkaffee.com · Tel./WhatsApp 0176 23852541
- [x] Degustación: Miguel visita el local del cliente (¿gratis? sin confirmar)
- [ ] Tiempo de respuesta: ¿2 días laborables?
- [x] Formatos B2B: 1 kg, 5 kg, 10 kg · Entrega en toda Alemania
- [~] Impressum: dirección del etiqueta (c/o POSTFLEX, Greven); Steuernummer solicitada, aún no asignada
- [x] Familia: solo «Familienunternehmen», sin nombres
- [ ] ¿Inglés para la feria o en la fase 2?

---

## 10. Fuera de este MVP (no mostrar)

LARIMAR Wellness (Vital, Calma) · Kaffeekultur (blog educativo) · tienda online. Se añadirán más adelante como secciones o páginas nuevas.

---

## 11. Decisiones tomadas (2 dic 2026)

- **Tratamiento:** «Sie», pero con tono amigable y cercano (la guía de marca usa «du»; en la web B2B se mantiene «Sie»).
- **Hero:** la bolsa Castillo Karare girando (clip Higgsfield) sustituye al vídeo de vapor; al seguir el scroll, la bolsa se abre y los granos se convierten en un chorro de **café de filtro** (no espresso ni leche: la marca es Filterkaffee).
- **Escena 3 (opción c):** transición piedra larimar → mar Caribe → montañas (clip Higgsfield). El chorro ya no va aquí.
- **Logo:** color café `#38211A` o el oscuro de cada café (token `--cafe`).
- **Tabi:** proceso Honey (confirmado por la etiqueta).
- **Clips:** Seedance 2.0 std, 720p, 8 s, sin audio; 16:9 y 9:16.
