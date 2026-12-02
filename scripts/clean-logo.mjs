// Strips PDF clip groups from logo.svg and tightens the viewBox to the glyphs.
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const src = fs.readFileSync('assets-src/svg/logo.svg', 'utf8');
const paths = [...src.matchAll(/<path fill-rule="(\w+)" fill="currentColor"[^>]*d="([^"]+)"\/>/g)].map((m) => ({ rule: m[1], d: m[2] }));
const b = await chromium.launch(); const p = await b.newPage();
const svgBody = paths.map((x) => `<path fill-rule="${x.rule}" d="${x.d}"/>`).join('');
await p.setContent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2000 2000"><g id="g">${svgBody}</g></svg>`);
const bb = await p.evaluate(() => { const r = document.getElementById('g').getBBox(); return [r.x, r.y, r.width, r.height]; });
await b.close();
const pad = 2;
const vb = [bb[0] - pad, bb[1] - pad, bb[2] + pad * 2, bb[3] + pad * 2].map((n) => +n.toFixed(2));
const out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(' ')}" fill="currentColor">${svgBody}</svg>`;
fs.writeFileSync('src/assets/svg/logo.svg', out);
console.log('viewBox', vb.join(' '), paths.length, 'paths');
