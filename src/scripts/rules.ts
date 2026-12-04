/**
 * Exercise-book alignment: nudges each paragraph down (0 to one ruled line) so its text
 * sits exactly on the ruled lines drawn on <body>. Text inside uses line-height = --rule-gap,
 * so once the first line is on a rule, every following line is too.
 * Without JS the page still works; text just floats between lines.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const SELECTOR = 'main p:not(.hand), main .prose-book > ul, main .prose-book > ol, main dd[data-on-lines]';
const SIT = 3; // px the baseline sits above the rule, like handwriting resting on a line

function ruleGap() {
  return parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--rule-gap')) || 24;
}

// Exact (sub-pixel) position from the top of the document. Static transforms count, since
// they move the text over the rules; any temporary GSAP `y` animation on the element doesn't.
function docTop(el: HTMLElement) {
  const animY = Number(gsap.getProperty(el, 'y')) || 0;
  return el.getBoundingClientRect().top + scrollY - animY;
}

// Distance from an element's border-box top to the baseline of its first line of text
function baselineOffset(el: HTMLElement) {
  const host = (el.matches('ul, ol') ? el.querySelector('li') : el) as HTMLElement | null;
  if (!host) return null;
  const probe = document.createElement('span');
  probe.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
  host.prepend(probe);
  const off = probe.getBoundingClientRect().top - el.getBoundingClientRect().top;
  probe.remove();
  return off;
}

function targets() {
  return Array.from(document.querySelectorAll<HTMLElement>(SELECTOR)).filter(
    (el) => !el.closest('[data-fomla], .bg-card, [data-no-snap]') && el.offsetParent !== null,
  );
}

export function snapToRules() {
  const G = ruleGap();
  const els = targets();
  // Reset previous nudges, then work top to bottom so each nudge is measured after the ones above it.
  // Padding, not margin: a first child's margin would collapse into its parent's and be lost.
  // No transition on padding: with reduced motion, global.css gives every property a tiny
  // transition, so the old padding would be read back below and the nudges would pile up.
  els.forEach((el) => {
    el.style.transition = 'none';
    el.style.paddingTop = '';
  });
  for (const el of els) {
    const base = baselineOffset(el);
    if (base === null) continue;
    const baseline = docTop(el) + base;
    const want = G - SIT; // rules sit at the bottom of each G-tall band
    const delta = (((want - (baseline % G)) % G) + G) % G;
    if (delta > 0.5) {
      const pt = parseFloat(getComputedStyle(el).paddingTop) || 0;
      el.style.paddingTop = `${pt + delta}px`;
    }
  }
}

let raf = 0;
function schedule() {
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(() => {
    snapToRules();
    ScrollTrigger.refresh();
  });
}

// Re-snap whenever the page's layout size changes: fonts or images loading, headings
// re-wrapping after their reveal animation, window resizes. Snapping itself leaves the
// size unchanged on a repeat pass, so this doesn't loop.
let ro: ResizeObserver | null = null;
let lastW = 0;
let lastH = 0;
document.addEventListener('astro:page-load', () => {
  schedule();
  document.fonts?.ready.then(schedule);
  ro?.disconnect();
  const main = document.querySelector('main');
  if (!main) return;
  ro = new ResizeObserver(([entry]) => {
    const { width, height } = entry!.contentRect;
    if (Math.abs(width - lastW) < 1 && Math.abs(height - lastH) < 1) return;
    lastW = width;
    lastH = height;
    schedule();
  });
  ro.observe(main);
});
