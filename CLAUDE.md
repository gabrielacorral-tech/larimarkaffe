# LARIMAR – larimarkaffee.com

Web de LARIMAR: café de especialidad de Colombia para empresas en Alemania.
Dueño: Miguel Antonio Martinez Mejia. Diseño y desarrollo: Gaby Corral (estudio Tukuna).

## Con quién hablas

Miguel no es técnico. Háblale en español sencillo, con frases cortas y sin jerga.
Antes de cambiar algo, dile en una frase qué vas a hacer. Cuando termines, dile qué cambió y dónde lo verá.
Nunca le pidas contraseñas, claves ni tokens en el chat: esas cosas se ponen en Cloudflare como «Secret».

## Cómo está hecha

- Astro 5 (estático). Páginas en `src/pages/`, secciones en `src/components/`, textos y datos en `src/data/site.ts`, estilos y colores en `src/styles/global.css`.
- Los textos de la web están en **alemán y con «Sie»**. Escribe siempre en alemán correcto y con ese tono.
- `worker/index.js` es el Cloudflare Worker: sirve la web, recibe el formulario (`/api/anfrage`), lo guarda en D1 (`DB`), lo envía por Email Routing (`EMAIL`) y protege `/admin` con contraseña.
- `wrangler.jsonc` es la configuración del Worker `larimarkaffe-web`. No cambies `name`, los bindings ni `keep_vars`.

## Publicar

- Todo lo que llega a la rama `main` de GitHub se publica solo en larimarkaffee.com en 1–2 minutos (Cloudflare Workers Builds).
- Antes de publicar, ejecuta `npm run build` y comprueba que no da errores.
- Publica en `main` solo cuando Miguel lo diga («publícalo»). Si algo sale mal, se deshace volviendo al commit anterior.

## No tocar sin consultar a Gaby

- Registros DNS, Email Routing y Brevo en Cloudflare.
- Variables y secrets del Worker (`MAIL_TO`, `MAIL_FROM`, `TURNSTILE_SECRET`, `ADMIN_PASSWORD`, `CF_API_TOKEN`, `CF_ZONE_ID`).
- Impressum y Datenschutz: son textos legales. Si cambia algo de los datos o de los servicios usados, avisa de que conviene revisarlos.
