// Splits the Kaldi line illustration into scroll-reveal layers (bg, shrub, goats, kaldi)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import fs from 'node:fs';
const src = fs.readFileSync(process.argv[2], 'utf8').replace(/<metadata>[\s\S]*?<\/metadata>/, '');
const out = process.argv[3];
const b = await chromium.launch();
const p = await b.newPage();
await p.setContent(`<body>${src}</body>`);
const res = await p.evaluate(() => {
  const svg = document.querySelector('svg');
  const vb = svg.viewBox.baseVal;
  const layers = { bg: [], shrub: [], goats: [], kaldi: [] };
  const toCss = (f) => {
    const m = f && f.match(/rgb\((\d+),(\d+),(\d+)\)/);
    if (!m) return f;
    const [r, g, bl] = m.slice(1).map(Number);
    return r > 230 && g > 225 ? 'paper' : 'ink';
  };
  for (const el of [...svg.querySelectorAll('path')]) {
    const bb = el.getBBox();
    if (bb.width > vb.width * 0.95 && bb.height > vb.height * 0.95) continue; // background
    const cx = bb.x + bb.width / 2, cy = bb.y + bb.height / 2;
    let layer = 'bg';
    if (cx > 1530) layer = 'kaldi';
    else if (cx > 880 && cx < 1450 && cy > 560) layer = 'goats';
    else if (cx <= 880 && cy > 600) layer = 'shrub';
    const kind = toCss(el.getAttribute('fill'));
    const d = el.getAttribute('d');
    const tr = el.getAttribute('transform');
    layers[layer].push({ d, kind, tr });
  }
  return { vb: [vb.x, vb.y, vb.width, vb.height], layers };
});
await b.close();
const paths = (arr) => arr.map(({ d, kind, tr }) =>
  `<path d="${d}"${tr ? ` transform="${tr}"` : ''} class="${kind}"/>`).join('');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${res.vb.join(' ')}" class="kaldi" role="img" aria-label="Der Hirte Kaldi beobachtet seine Ziegen, die nach roten Kaffeebeeren herumspringen">
${['bg', 'shrub', 'goats', 'kaldi'].map((k) => `<g class="layer layer-${k}">${paths(res.layers[k])}</g>`).join('\n')}
</svg>`;
fs.writeFileSync(out, svg);
console.log(Object.fromEntries(Object.entries(res.layers).map(([k, v]) => [k, v.length])), (svg.length / 1024).toFixed(0) + 'KB');
