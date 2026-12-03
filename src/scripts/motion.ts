// Scroll-Erzählung: Lenis (sanftes Scrollen) + GSAP ScrollTrigger + Canvas-Sequenzen.
// Läuft nur mit html.motion (also nicht bei prefers-reduced-motion).
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createSequence, type Sequence } from './sequence';

gsap.registerPlugin(ScrollTrigger);
const root = document.documentElement;
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const range = (p: number, a: number, b: number) => clamp((p - a) / (b - a));

function logoDraw() {
  const logo = document.querySelector<SVGSVGElement>('.hero .logo-draw');
  if (!logo) return;
  const strokes = logo.querySelectorAll('.logo-stroke path');
  const fill = logo.querySelector('.logo-fill');
  gsap.set(strokes, { strokeDasharray: 1, strokeDashoffset: 1 });
  gsap.set(fill, { opacity: 0 });
  gsap.timeline({ delay: 0.25 })
    .to(strokes, { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut', stagger: 0.12 })
    .to(fill, { opacity: 1, duration: 0.7, ease: 'power1.out' }, '-=0.5')
    .to(strokes, { opacity: 0, duration: 0.5 }, '<0.3');
}

function lazyLoad(seq: Sequence, trigger: Element, margin = '150% 0px') {
  const io = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) { seq.load(); io.disconnect(); }
  }, { rootMargin: margin });
  io.observe(trigger);
}

function seqIn(scope: Element, sel: string) {
  const el = scope.querySelector<HTMLCanvasElement>(`${sel} canvas[data-seq]`);
  if (!el) return null;
  return createSequence(el); // blendet das Standbild aus, sobald das erste Bild gezeichnet ist
}

const DESKTOP = '(min-width: 861px)';
const MOBILE = '(max-width: 860px)';

function hero() {
  const s = document.querySelector('[data-scene="hero"]');
  if (!s) return;
  const orbit = seqIn(s, '.seq-orbit');
  const mm = gsap.matchMedia();

  // Desktop: lange, angeheftete Szene – Tüte dreht sich, dann der Kaffee-Strahl
  mm.add(DESKTOP, () => {
    const pour = seqIn(s, '.seq-pour');
    const start = () => { orbit?.load(); setTimeout(() => pour?.load(), 600); };
    if (document.readyState === 'complete') start(); else addEventListener('load', start, { once: true });
    const m1 = s.querySelector('.m1'), m2 = s.querySelector('.m2'), m3 = s.querySelector('.m3');
    const pourEl = s.querySelector('.seq-pour'), orbitEl = s.querySelector('.seq-orbit');
    gsap.set([m2, m3], { autoAlpha: 0, y: 30 });
    const tl = gsap.timeline({ defaults: { ease: 'none' } })
      .to(m1, { autoAlpha: 0, y: -30, duration: 0.6 }, 1.4)
      .to(m2, { autoAlpha: 1, y: 0, duration: 0.6 }, 2.0)
      .to(m2, { autoAlpha: 0, y: -30, duration: 0.6 }, 4.0)
      .to(pourEl, { opacity: 1, duration: 0.45 }, 4.5)
      .to(orbitEl, { opacity: 0, duration: 0.3 }, 4.65)
      .to(m3, { autoAlpha: 1, y: 0, duration: 0.8 }, 6.6)
      .to({}, { duration: 0.6 }, 9.4);
    ScrollTrigger.create({
      trigger: s, start: 'top top', end: 'bottom bottom', scrub: true, animation: tl,
      onUpdate: (st) => { orbit?.setProgress(range(st.progress, 0, 0.47)); pour?.setProgress(range(st.progress, 0.47, 0.97)); },
    });
  });

  // Mobil: Bühne klebt, die Tüte dreht sich mit dem Scrollen (ohne Kaffee-Strahl), Texte wechseln
  mm.add(MOBILE, () => {
    const start = () => orbit?.load();
    if (document.readyState === 'complete') start(); else addEventListener('load', start, { once: true });
    const m1 = s.querySelector('.m1'), m2 = s.querySelector('.m2'), m3 = s.querySelector('.m3');
    gsap.set([m2, m3], { autoAlpha: 0, y: 20 });
    const tl = gsap.timeline({ defaults: { ease: 'none' } })
      .to(m1, { autoAlpha: 0, y: -20, duration: 0.5 }, 2.6)
      .to(m2, { autoAlpha: 1, y: 0, duration: 0.5 }, 3.1)
      .to(m2, { autoAlpha: 0, y: -20, duration: 0.5 }, 5.6)
      .to(m3, { autoAlpha: 1, y: 0, duration: 0.5 }, 6.1)
      .to({}, { duration: 1.5 }, 8.5);
    ScrollTrigger.create({
      trigger: s, start: 'top top', end: 'bottom bottom', scrub: true, animation: tl,
      onUpdate: (st) => orbit?.setProgress(st.progress),
    });
  });
}

function geschichte() {
  const s = document.querySelector('[data-scene="geschichte"]');
  if (!s || !matchMedia(DESKTOP).matches) return; // mobil: ohne Animation
  const L = (k: string) => s.querySelector(`.layer-${k}`);
  const tl = gsap.timeline({ defaults: { ease: 'power2.out' } })
    .fromTo(L('bg'), { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 1 }, 0)
    .fromTo(L('shrub'), { autoAlpha: 0, scale: 0.85, transformOrigin: '30% 100%' }, { autoAlpha: 1, scale: 1, duration: 1 }, 0.8)
    .fromTo(L('goats'), { autoAlpha: 0, y: 70, rotate: -4, transformOrigin: '50% 100%' }, { autoAlpha: 1, y: 0, rotate: 0, duration: 1.1, ease: 'back.out(1.6)' }, 1.6)
    .fromTo(L('kaldi'), { autoAlpha: 0, x: 60 }, { autoAlpha: 1, x: 0, duration: 1 }, 2.5)
    .to({}, { duration: 0.8 });
  ScrollTrigger.create({ trigger: s, start: 'top 60%', end: 'bottom bottom', scrub: 0.6, animation: tl });
}

function wurzeln() {
  const s = document.querySelector('[data-scene="wurzeln"]');
  if (!s) return;
  const seq = seqIn(s, '.seq');
  if (seq) lazyLoad(seq, s);
  const w1 = s.querySelector('.w1'), w2 = s.querySelector('.w2');
  gsap.set([w1, w2], { autoAlpha: 0, y: 24 });
  const tl = gsap.timeline({ defaults: { ease: 'none' } })
    .to(w1, { autoAlpha: 1, y: 0, duration: 0.5 }, 0.4)
    .to(w1, { autoAlpha: 0, y: -24, duration: 0.5 }, 4.3)
    .to(w2, { autoAlpha: 1, y: 0, duration: 0.5 }, 5.0)
    .to({}, { duration: 0.2 }, 9.8);
  ScrollTrigger.create({
    trigger: s, start: 'top top', end: 'bottom bottom', scrub: true, animation: tl,
    onUpdate: (st) => seq?.setProgress(st.progress),
  });
}

function herkunft() {
  const s = document.querySelector('[data-scene="herkunft"]');
  if (!s) return;
  const routes = s.querySelectorAll<SVGPathElement>('.route');
  routes.forEach((r) => { const len = r.getTotalLength(); gsap.set(r, { strokeDasharray: len, strokeDashoffset: len }); });
  const pins = s.querySelectorAll('.pin');
  const berlin = s.querySelector('.pin-berlin');
  const ramaPaths = s.querySelectorAll<SVGPathElement>('.rama-main path:not(.occ)');
  gsap.set(ramaPaths, { strokeDasharray: 1, strokeDashoffset: 1 });
  gsap.set(pins, { autoAlpha: 0, scale: 0.6, transformOrigin: 'center', transformBox: 'fill-box' });

  const tl = gsap.timeline({ defaults: { ease: 'none' } })
    .to([...pins].filter((p) => p !== berlin), { autoAlpha: 1, scale: 1, duration: 0.3, stagger: 0.15 }, 0)
    .to(routes, { strokeDashoffset: 0, duration: 1.6, stagger: 0.15 }, 0.3)
    .to(berlin, { autoAlpha: 1, scale: 1, duration: 0.3 }, 1.9)
    .to(ramaPaths, { strokeDashoffset: 0, duration: 2, stagger: 0.01 }, 0);
  ScrollTrigger.create({ trigger: s.querySelector('.map'), start: 'top 85%', end: 'bottom 45%', scrub: 0.5, animation: tl });

  gsap.from(s.querySelectorAll('[data-fact]'), {
    autoAlpha: 0, y: 40, duration: 0.9, ease: 'power3.out', stagger: 0.18,
    scrollTrigger: { trigger: s.querySelector('.facts'), start: 'top 85%' },
  });
}

function kaffees() {
  // jede Tüte schwebt beim Scrollen leicht und dreht sich ein wenig
  document.querySelectorAll<HTMLElement>('[data-coffee]').forEach((c, i) => {
    const bag = c.querySelector('[data-bag]');
    gsap.fromTo(bag, { y: 60, rotate: i % 2 ? 3 : -3, autoAlpha: 0.4 }, {
      y: -20, rotate: i % 2 ? -1.5 : 1.5, autoAlpha: 1, ease: 'none',
      scrollTrigger: { trigger: c, start: 'top 95%', end: 'center 40%', scrub: 0.6 },
    });
  });
}

function reveals() {
  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 88%',
    once: true,
    onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08, overwrite: true }),
  });
  const write = document.querySelector('[data-write]');
  if (write) {
    // Wort für Wort, schnell – wie geschrieben
    gsap.to(write.querySelectorAll('.w'), {
      opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.45, ease: 'power2.out', stagger: 0.22,
      scrollTrigger: { trigger: write, start: 'top 85%' },
    });
  }

}

export function initMotion() {
  if (!root.classList.contains('motion')) return;
  const lenis = new Lenis({ lerp: 0.11, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  // Anker-Links sanft scrollen
  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((a) =>
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href')!;
      const target = id.length > 1 ? document.querySelector(id) : null;
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target as HTMLElement, { offset: -8, duration: 1.4 });
      history.replaceState(null, '', id);
    }),
  );

  hero();
  geschichte();
  wurzeln();
  herkunft();
  kaffees();
  reveals();
  addEventListener('load', () => ScrollTrigger.refresh());
}


