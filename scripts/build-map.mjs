// Builds the stylised Colombia → Berlin map (static SVG) from Natural Earth (world-atlas).
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { geoNaturalEarth1, geoPath, geoInterpolate } from 'd3-geo';
import { feature } from 'topojson-client';
const require = createRequire(import.meta.url);
const world = require('world-atlas/countries-110m.json');
const land = feature(world, world.objects.countries);

const W = 1000, H = 640;
const places = {
  santander: { name: 'Santander', sub: 'Finca Karare', lon: -73.05, lat: 6.99 },
  huila: { name: 'Huila', sub: 'Finca El Rincón', lon: -76.05, lat: 1.85 },
  berlin: { name: 'Berlin', sub: 'Frisch geröstet', lon: 13.40, lat: 52.52 },
};
const bbox = { type: 'Feature', geometry: { type: 'MultiPoint', coordinates: [[-92, -8], [28, 62], [-92, 62], [28, -8]] } };
const proj = geoNaturalEarth1().fitExtent([[10, 10], [W - 10, H - 10]], bbox).clipExtent([[-5, -5], [W + 5, H + 5]]);
const path = geoPath(proj).digits(0);

// clip land to the visible window to keep the file small
const inView = (f) => {
  const [[x0, y0], [x1, y1]] = path.bounds(f);
  return x1 > -50 && x0 < W + 50 && y1 > -50 && y0 < H + 50;
};
const colombia = land.features.find((f) => f.properties.name === 'Colombia');
const germany = land.features.find((f) => f.properties.name === 'Germany');
const others = land.features.filter((f) => f !== colombia && f !== germany && inView(f));

const pt = (p) => proj([p.lon, p.lat]).map((n) => +n.toFixed(1));
const route = (a, b) => {
  const i = geoInterpolate([a.lon, a.lat], [b.lon, b.lat]);
  const pts = Array.from({ length: 64 }, (_, k) => proj(i(k / 63)));
  // lift the great-circle into a gentle arc
  return 'M' + pts.map(([x, y], k) => {
    const lift = Math.sin((k / 63) * Math.PI) * 70;
    return `${x.toFixed(1)},${(y - lift).toFixed(1)}`;
  }).join('L');
};
const S = pt(places.santander), Hh = pt(places.huila), B = pt(places.berlin);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" class="mapa" role="img" aria-label="Karte: Kaffee aus Santander und Huila in Kolumbien reist nach Berlin">
<defs>
  <radialGradient id="landFade" cx="50%" cy="46%" r="56%"><stop offset="35%" stop-color="#fff"/><stop offset="96%" stop-color="#000"/></radialGradient>
  <mask id="landMask" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="url(#landFade)"/></mask>
</defs>
<g class="land" mask="url(#landMask)">${others.map((f) => `<path d="${path(f)}"/>`).join('')}</g>
<path class="land-hi colombia" d="${path(colombia)}"/>
<path class="land-hi germany" d="${path(germany)}"/>
<path class="route route-1" d="${route(places.santander, places.berlin)}"/>
<path class="route route-2" d="${route(places.huila, places.berlin)}"/>
${[['santander', S, 'end'], ['huila', Hh, 'end'], ['berlin', B, 'start']].map(([k, [x, y], anchor]) => `
<g class="pin pin-${k}" transform="translate(${x} ${y})">
  <circle class="pin-pulse" r="14"/><circle class="pin-dot" r="5"/>
  <text x="${anchor === 'end' ? -14 : 14}" y="-4" text-anchor="${anchor}" class="pin-name">${places[k].name}</text>
  <text x="${anchor === 'end' ? -14 : 14}" y="14" text-anchor="${anchor}" class="pin-sub">${places[k].sub}</text>
</g>`).join('')}
</svg>`;
fs.mkdirSync('src/assets/svg', { recursive: true });
fs.writeFileSync('src/assets/svg/mapa.svg', svg);
console.log('mapa.svg', (svg.length / 1024).toFixed(0) + 'KB', { S, Hh, B });
