import { gsap } from 'gsap';

/**
 * GSAP core only.
 *
 * ScrollTrigger is deliberately NOT registered here. Registering it keeps
 * gsap.ticker awake for the whole session — a permanent requestAnimationFrame
 * loop — which is pure cost on a phone, where this site has no smooth-scroll
 * ticker running anyway. It is imported on demand by the desktop code paths
 * that actually need it (see the Lenis plugin and the experience timeline).
 *
 * GSAP core's own ticker sleeps while no tween is active, so the hero entrance
 * costs a loop only while it plays.
 */
export default defineNuxtPlugin((nuxtApp) => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  gsap.defaults({ ease: 'power3.out', duration: 0.7 });

  nuxtApp.provide('gsap', gsap);
  nuxtApp.provide('reducedMotion', reducedMotion);
});
