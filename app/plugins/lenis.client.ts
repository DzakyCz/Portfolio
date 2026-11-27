import Lenis from 'lenis';
import { gsap } from 'gsap';

export default defineNuxtPlugin(async (nuxtApp) => {
  // Touch devices already have excellent native scrolling that runs on the
  // compositor thread. Replacing it with JS-driven scrolling is the main reason
  // a page feels heavy on a phone, so smooth scroll is desktop-only here.
  const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (coarsePointer || reducedMotion) {
    // Consumers (modals) already guard with `if (lenis)`.
    nuxtApp.provide('lenis', null);
    return;
  }

  const lenis = new Lenis({
    // `duration` and `lerp` are alternative easing modes and Lenis uses `lerp`
    // for user-driven scrolling, so setting both has no effect. Only `lerp`.
    lerp: 0.4,
    // 1 keeps the smoothing without making a wheel notch travel less than native.
    wheelMultiplier: 1,
    infinite: false,
  });

  // Drive Lenis from GSAP's ticker instead of a second requestAnimationFrame
  // loop of our own. On desktop this loop has to exist for smooth scroll
  // regardless, so ScrollTrigger rides along on it for free.
  const tick = (time: number) => lenis.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  const { ScrollTrigger } = await import('gsap/ScrollTrigger');
  gsap.registerPlugin(ScrollTrigger);
  lenis.on('scroll', ScrollTrigger.update);

  nuxtApp.hook('app:unmounted', () => {
    gsap.ticker.remove(tick);
    lenis.destroy();
  });

  // Provide to app context if needed elsewhere (e.g., to pause on modals)
  nuxtApp.provide('lenis', lenis);
});
