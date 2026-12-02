// Canvas frame-sequence player for scroll-scrubbed clips.
// Markup: <canvas data-seq data-d="orbit-d" data-dn="97" data-m="orbit-m" data-mn="49" data-fit="cover" data-shift="0.18">
// Frames live in /seq/<name>/0001.webp … ; mobile sets are used on portrait/narrow screens.

export type Sequence = {
  el: HTMLCanvasElement;
  setProgress: (p: number) => void;
  load: () => void;
};

const isMobile = () => matchMedia('(max-width: 760px), (max-aspect-ratio: 4/5)').matches;
const pad = (n: number) => String(n).padStart(4, '0');

export function createSequence(el: HTMLCanvasElement): Sequence {
  const mobile = isMobile() && el.dataset.m;
  const name = mobile ? el.dataset.m! : el.dataset.d!;
  const count = Number(mobile ? el.dataset.mn : el.dataset.dn);
  const fit = (mobile ? el.dataset.fitM : null) || el.dataset.fit || 'cover';
  const shift = mobile ? 0 : Number(el.dataset.shift || 0);
  const ctx = el.getContext('2d', { alpha: true })!;
  const frames: (HTMLImageElement | null)[] = new Array(count).fill(null);
  let current = -1;
  let wanted = 0;
  let started = false;
  let raf = 0;

  const src = (i: number) => `/seq/${name}/${pad(i + 1)}.webp`;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = el.getBoundingClientRect();
    const w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
    if (el.width !== w || el.height !== h) { el.width = w; el.height = h; current = -1; draw(); }
  };

  const nearestLoaded = (i: number) => {
    if (frames[i]) return i;
    for (let d = 1; d < count; d++) {
      if (i - d >= 0 && frames[i - d]) return i - d;
      if (i + d < count && frames[i + d]) return i + d;
    }
    return -1;
  };

  function draw() {
    raf = 0;
    const i = nearestLoaded(wanted);
    if (i < 0 || i === current) return;
    const img = frames[i]!;
    const cw = el.width, ch = el.height;
    // cover + optional shift: zoom just enough that the shifted image still fills the canvas
    const s = fit === 'contain'
      ? Math.min(cw / img.width, ch / img.height)
      : Math.max(cw / img.width, ch / img.height, (cw * (1 + 2 * Math.abs(shift))) / img.width);
    const w = img.width * s, h = img.height * s;
    ctx.clearRect(0, 0, cw, ch);
    ctx.drawImage(img, (cw - w) / 2 + shift * cw, (ch - h) / 2, w, h);
    if (current < 0) el.parentElement?.classList.add('is-live');
    current = i;
  }
  const schedule = () => { if (!raf) raf = requestAnimationFrame(draw); };

  const loadFrame = (i: number) => new Promise<void>((res) => {
    if (frames[i]) return res();
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => { frames[i] = img; if (Math.abs(i - wanted) <= Math.abs(current - wanted) || current < 0) { current = -1; schedule(); } res(); };
    img.onerror = () => res();
    img.src = src(i);
  });

  // Load order: coarse pass (every 8th) first so scrubbing works early, then fill in.
  async function load() {
    if (started) return;
    started = true;
    const order: number[] = [];
    for (const step of [8, 4, 2, 1]) for (let i = 0; i < count; i += step) if (!order.includes(i)) order.push(i);
    const conn = (navigator as any).connection;
    const parallel = conn?.saveData ? 2 : 6;
    let k = 0;
    const worker = async () => { while (k < order.length) await loadFrame(order[k++]); };
    await Promise.all(Array.from({ length: parallel }, worker));
  }

  // Poster first, immediately.
  loadFrame(0);
  resize();
  new ResizeObserver(resize).observe(el);

  return {
    el,
    load,
    setProgress(p: number) {
      const i = Math.round(Math.min(1, Math.max(0, p)) * (count - 1));
      if (i !== wanted) { wanted = i; schedule(); }
    },
  };
}
