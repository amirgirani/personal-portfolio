/**
 * lenis.js — اسکرول نرم (Lenis)
 * راه‌اندازی سبک و بهینه با احترام به prefers-reduced-motion
 */
import Lenis from 'lenis';

export function initLenis() {
  // روی موبایل/تاچ یا reduced-motion، اسکرول نرم فعال نمی‌شود (پیش‌فرض مرورگر)
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchDevice = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  if (prefersReducedMotion || isTouchDevice) return null;

  const lenis = new Lenis({
    duration: 1.1,          // مدت نرمی اسکرول (کمتر = سریع‌تر)
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // ease-out نرم
    smoothWheel: true,      // اسکرول ماوس نرم
    wheelMultiplier: 0.9,   // حساسیت ماوس (کمتر = سبک‌تر)
    touchMultiplier: 1.4,   // حساسیت تاچ
    infinite: false,
  });

  // حلقه رندر با requestAnimationFrame — سبک و بهینه
  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);

  // ---------- هماهنگی با اسکرول‌های داخلی ----------
  // اسکرول به انکر (لینک‌های #) از طریق lenis — نرم
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return;
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        lenis.scrollTo(target, { offset: -80, duration: 1.2 });
      }
    });
  });

  // رویدادهای سفارشی برای دیگر بخش‌ها (timeline fill و ...)
  lenis.on('scroll', () => {
    window.dispatchEvent(new CustomEvent('lenis-scroll'));
  });

  return lenis;
}
