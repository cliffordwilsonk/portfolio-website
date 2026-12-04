/**
 * All site motion lives here.
 * - Runs on every page load, including navigations through Astro's <ClientRouter />.
 * - Everything is created inside gsap.matchMedia(), so it's reverted cleanly on
 *   navigation and never runs for people who ask for reduced motion.
 * - Starting states are set from JS only (gsap.from), so content is always visible
 *   if this script fails or motion is off.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { SplitText } from 'gsap/SplitText';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';

gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin, SplitText, MotionPathPlugin);

let mm: gsap.MatchMedia | null = null;

const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) =>
  Array.from(root.querySelectorAll<T>(sel));

/* ---------------- Theme toggle (circular "ink spill" reveal) ---------------- */
function setupThemeToggle() {
  const btn = document.getElementById('theme-toggle');
  if (!btn || btn.dataset.bound) return;
  btn.dataset.bound = '1';
  btn.addEventListener('click', (e) => {
    const root = document.documentElement;
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    const apply = () => {
      root.dataset.theme = next;
      localStorage.setItem('theme', next);
    };
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!document.startViewTransition || reduce) return apply();

    const x = e.clientX || innerWidth - 40;
    const y = e.clientY || 40;
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.classList.add('theme-transition');
    const t = document.startViewTransition(apply);
    t.ready.then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 650, easing: 'cubic-bezier(.7,0,.2,1)', pseudoElement: '::view-transition-new(root)' },
      );
    });
    t.finished.finally(() => root.classList.remove('theme-transition'));
  });
}

/* ---------------- Motion ---------------- */
function heroIntro() {
  const hero = document.querySelector('[data-hero]');
  if (!hero) return;
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

  const title = hero.querySelector('h1');
  if (title) {
    const split = SplitText.create(title, { type: 'words,chars', mask: 'words' });
    tl.from(split.chars, { yPercent: 110, rotate: 8, duration: 0.8, stagger: 0.025, onComplete: () => split.revert() });
  }
  tl.from($('[data-hero-fade]', hero), { y: 24, opacity: 0, duration: 0.6, stagger: 0.1 }, '-=0.45');

  const drawn = $('.hero-doodles .draw', hero);
  if (drawn.length) {
    tl.from(drawn, { drawSVG: 0, duration: 0.9, stagger: 0.06, ease: 'power2.inOut' }, 0.3);
    tl.from('.hero-doodles circle[fill]', { scale: 0, transformOrigin: '50% 50%', duration: 0.4, ease: 'back.out(3)' }, '-=0.3');
  }

  const note = hero.querySelector('[data-margin-note]');
  if (note) {
    tl.from(note, { opacity: 0, rotate: -12, scale: 0.8, duration: 0.6, ease: 'back.out(2)' }, '-=0.6');
    tl.from(note.querySelectorAll('.draw'), { drawSVG: 0, duration: 0.6 }, '<0.2');
  }

  // Doodles drift gently, and spread apart as you scroll away from the hero
  $('[data-float]', hero).forEach((el) => {
    const amt = Number(el.getAttribute('data-float'));
    gsap.to(el, { y: amt, duration: 2.6 + Math.random(), repeat: -1, yoyo: true, ease: 'sine.inOut', delay: 1.8 });
    // Convert a fixed pixel drift into yPercent so it doesn't fight the floating `y` tween
    const h = (el as unknown as SVGGraphicsElement).getBBox?.().height || 100;
    gsap.to(el, {
      yPercent: ((amt * -3) / h) * 100,
      ease: 'none',
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
    });
  });
  gsap.to('.doodle-atom', { rotate: 360, transformOrigin: '50% 50%', duration: 40, repeat: -1, ease: 'none' });
}

function headingReveals() {
  $('[data-reveal]').forEach((el) => {
    const split = SplitText.create(el, { type: 'lines', mask: 'lines' });
    gsap.from(split.lines, {
      yPercent: 100,
      duration: 0.9,
      stagger: 0.08,
      ease: 'power4.out',
      onComplete: () => split.revert(),
      scrollTrigger: { trigger: el, start: 'top 85%', once: true },
    });
  });
  // Hand-drawn underlines/circles that draw themselves when scrolled into view
  $('[data-scribble]').forEach((svg) => {
    gsap.from(svg.querySelectorAll('path'), {
      drawSVG: 0,
      duration: 0.9,
      ease: 'power2.inOut',
      scrollTrigger: { trigger: svg, start: 'top 85%', once: true },
    });
  });
}

function fomlaShowcase() {
  const section = document.querySelector('[data-fomla]');
  if (!section) return;
  const phones = $('[data-phone]', section);
  // Phones start stacked, then fan out as the section scrolls into view
  gsap.from(phones, {
    x: (i) => (1 - i) * 120,
    rotate: 0,
    y: 80,
    ease: 'none',
    scrollTrigger: { trigger: section, start: 'top 85%', end: 'center 55%', scrub: 0.8 },
  });
  // Count-up stats
  $('[data-count]', section).forEach((el) => {
    const target = Number(el.dataset.count);
    const suffix = el.dataset.suffix ?? '';
    const obj = { v: 0 };
    gsap.to(obj, {
      v: target,
      duration: 1.6,
      ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      onUpdate: () => (el.textContent = Math.round(obj.v).toLocaleString('en-GB') + suffix),
    });
  });
}

function flightPath() {
  // A paper plane that flies along a dashed trail as you scroll through the projects
  const wrap = document.querySelector('[data-flight]');
  if (!wrap) return;
  const path = wrap.querySelector<SVGPathElement>('.flight-path');
  const plane = wrap.querySelector('.flight-plane');
  if (!path || !plane) return;
  gsap.set(plane, { visibility: 'visible' });
  const st = { trigger: wrap, start: 'top 70%', end: 'bottom 60%', scrub: 1 };
  const mask = wrap.querySelector('.flight-mask');
  if (mask) gsap.from(mask, { drawSVG: 0, ease: 'none', scrollTrigger: st });
  gsap.to(plane, {
    ease: 'none',
    motionPath: { path, align: path, alignOrigin: [0.5, 0.5], autoRotate: true },
    scrollTrigger: st,
  });
}

function cardTilt() {
  if (!matchMedia('(pointer: fine)').matches) return;
  $('[data-tilt]').forEach((card) => {
    const rx = gsap.quickTo(card, 'rotationX', { duration: 0.5, ease: 'power3' });
    const ry = gsap.quickTo(card, 'rotationY', { duration: 0.5, ease: 'power3' });
    gsap.set(card, { transformPerspective: 900 });
    const move = (e: PointerEvent) => {
      const r = card.getBoundingClientRect();
      ry(((e.clientX - r.left) / r.width - 0.5) * 10);
      rx(((e.clientY - r.top) / r.height - 0.5) * -10);
    };
    const leave = () => { rx(0); ry(0); };
    card.addEventListener('pointermove', move);
    card.addEventListener('pointerleave', leave);
  });
}

function readingProgress() {
  const bar = document.querySelector('[data-progress]');
  const article = document.querySelector('[data-article]');
  if (!bar || !article) return;
  gsap.from(bar, {
    scaleX: 0,
    transformOrigin: 'left center',
    ease: 'none',
    scrollTrigger: { trigger: article, start: 'top 20%', end: 'bottom bottom', scrub: true },
  });
}

function galleryParallax() {
  $('[data-parallax]').forEach((el) => {
    const amt = Number(el.dataset.parallax) || 40;
    gsap.fromTo(el, { y: amt }, {
      y: -amt,
      ease: 'none',
      scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });
}

function scrollDoodles() {
  // Desktop margin doodles: they draw themselves in as they enter, then drift and turn as you scroll past
  if (!matchMedia('(min-width: 1024px)').matches) return;
  $<SVGSVGElement>('[data-scroll-doodle]').forEach((svg) => {
    const drift = Number(svg.dataset.drift) || 60;
    const rot = Number(svg.dataset.rotate) || 0;
    gsap.from(svg.querySelectorAll('path'), {
      drawSVG: 0,
      ease: 'none',
      stagger: 0.15,
      scrollTrigger: { trigger: svg, start: 'top 95%', end: 'top 50%', scrub: 0.6 },
    });
    gsap.fromTo(
      svg,
      { y: drift, rotation: rot - 14 },
      { y: -drift, rotation: rot + 14, ease: 'none', scrollTrigger: { trigger: svg, start: 'top bottom', end: 'bottom top', scrub: 1 } },
    );
  });
}

function timeline() {
  // About page: the red rail fills as you scroll, and each stop pops in as the fill reaches it
  const tl = document.querySelector('[data-timeline]');
  if (!tl) return;
  const fill = tl.querySelector('[data-timeline-fill]');
  if (fill) {
    gsap.from(fill, {
      scaleY: 0,
      ease: 'none',
      scrollTrigger: { trigger: tl, start: 'top 70%', end: 'bottom 60%', scrub: 0.6 },
    });
  }
  $('[data-timeline-item]', tl).forEach((item) => {
    gsap.from(item.firstElementChild, { scale: 0, rotate: -90, duration: 0.5, ease: 'back.out(3)', scrollTrigger: { trigger: item, start: 'top 70%', once: true } });
    gsap.from(Array.from(item.children).slice(1), { x: 30, opacity: 0, duration: 0.6, stagger: 0.06, ease: 'power3.out', scrollTrigger: { trigger: item, start: 'top 75%', once: true } });
  });
}

function photoDrop() {
  // About photo drops onto the page like a polaroid being taped in
  const photo = document.querySelector('[data-photo]');
  if (!photo) return;
  gsap.from(photo, { y: -60, rotate: -14, scale: 1.15, opacity: 0, duration: 0.9, delay: 0.3, ease: 'back.out(1.6)' });
}

function chipPop() {
  // Toolbox chips tumble in like stickers
  $('[data-chips]').forEach((list) => {
    gsap.from(list.children, {
      y: 20, scale: 0.6, rotate: () => gsap.utils.random(-14, 14), opacity: 0,
      duration: 0.5, stagger: 0.04, ease: 'back.out(2.5)',
      scrollTrigger: { trigger: list, start: 'top 88%', once: true },
    });
  });
}

function init() {
  setupThemeToggle();
  mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    heroIntro();
    headingReveals();
    fomlaShowcase();
    flightPath();
    cardTilt();
    readingProgress();
    galleryParallax();
    scrollDoodles();
    timeline();
    chipPop();
    photoDrop();
  });
  // Recalculate trigger positions once images have loaded and changed the layout
  $<HTMLImageElement>('img').forEach((img) => {
    if (!img.complete) img.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
  });
}

document.addEventListener('astro:page-load', init);
document.addEventListener('astro:before-swap', () => {
  mm?.revert();
  mm = null;
});
