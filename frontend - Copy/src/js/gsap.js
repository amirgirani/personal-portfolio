import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
export function initDecorMotion() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  gsap.to('.hero__decor-shape--1', {
    y: 30,
    x: 15,
    duration: 8,
    repeat: -1,
    yoyo: true,
    ease: 'sine.inOut',
  });

  gsap.to('.hero__decor-shape--2', {
    y: -25,
    x: -10,
    duration: 10,
    repeat: -1,
    yoyo: true,
    ease: 'sine.inOut',
  });
}
export function initImageGlow() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  gsap.to('[data-js="image-glow"]', {
    scale: 1.15,
    opacity: 0.35,
    duration: 4,
    repeat: -1,
    yoyo: true,
    ease: 'sine.inOut',
  });
}

gsap.registerPlugin(ScrollTrigger);

export function initCounters() {
  const counters = document.querySelectorAll('[data-js="counter"]');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  counters.forEach((el) => {
    const target = Number(el.dataset.target);
    const suffix = el.dataset.suffix || '';

    if (prefersReducedMotion) {
      el.textContent = target + suffix;
      return;
    }

    const counterObj = { value: 0 };

    gsap.to(counterObj, {
      value: target,
      duration: 1.5,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 85%', // وقتی ۸۵٪ پایینِ ویوپورت به المان رسید، اجرا میشه
        once: true,        // فقط یه بار اجرا بشه، نه هر بار اسکرول بالا/پایین
      },
      onUpdate: () => {
        el.textContent = Math.round(counterObj.value) + suffix;
      },
    });
  });
}