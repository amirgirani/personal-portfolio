/**
 * cursor.js — کرسر سفارشی دو لایه (بدون وابستگی به GSAP)
 * نقطه داخلی: دقیق و سریع | حلقه بیرونی: نرم و دنبال‌کننده
 */

export function initCursor() {
  const cursor = document.querySelector('[data-js="cursor"]');
  if (!cursor) return;

  // غیرفعال روی موبایل/تاچ یا کاربرانی که حرکت کم را ترجیح می‌دهند
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchDevice = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  if (prefersReducedMotion || isTouchDevice) return;

  // ساخت ساختار دو لایه
  if (!cursor.querySelector('.cursor__dot')) {
    cursor.innerHTML = '<span class="cursor__dot"></span><span class="cursor__ring"></span>';
  }

  const dot = cursor.querySelector('.cursor__dot');
  const ring = cursor.querySelector('.cursor__ring');

  // موقعیت فعلی و هدف — با rAF حلقه نرم
  let targetX = window.innerWidth / 2;
  let targetY = window.innerHeight / 2;
  let dotX = targetX;
  let dotY = targetY;
  let ringX = targetX;
  let ringY = targetY;

  // نقطه در ابتدا مخفی — با اولین حرکت موس ظاهر می‌شود
  let started = false;

  const onMove = (e) => {
    targetX = e.clientX;
    targetY = e.clientY;
    if (!started) {
      started = true;
      cursor.classList.add('cursor--visible');
      dotX = dotY = ringX = ringY = targetX;
      dot.style.transform = `translate(${targetX}px, ${targetY}px) translate(-50%, -50%)`;
      ring.style.transform = `translate(${targetX}px, ${targetY}px) translate(-50%, -50%)`;
    }
  };

  // حلقه رندر — با requestAnimationFrame (سبک‌تر از GSAP)
  let rafId = null;
  const loop = () => {
    // نقطه: سریع (lerp 0.5)
    dotX += (targetX - dotX) * 0.5;
    dotY += (targetY - dotY) * 0.5;
    // حلقه: نرم (lerp 0.18)
    ringX += (targetX - ringX) * 0.18;
    ringY += (targetY - ringY) * 0.18;

    dot.style.transform = `translate(${dotX}px, ${dotY}px) translate(-50%, -50%)`;
    ring.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%, -50%)`;

    rafId = requestAnimationFrame(loop);
  };

  window.addEventListener('mousemove', onMove, { passive: true });
  rafId = requestAnimationFrame(loop);

  // ---- حالت‌ها ----
  // روی المان‌های تعاملی: حلقه بزرگ و پررنگ
  const interactiveSelector =
    'a, button, [data-js="service-details"], [data-js="project-trigger"], input, textarea, select, .faq__question, .blog-page__cat, .post-card';

  document.addEventListener('mouseover', (e) => {
    const target = e.target;
    if (target.closest && target.closest(interactiveSelector)) {
      cursor.classList.add('cursor--hover');
    } else if (target.closest && target.closest('p, h1, h2, h3, h4, li, span')) {
      cursor.classList.add('cursor--text');
    }
  });

  document.addEventListener('mouseout', (e) => {
    const target = e.target;
    if (target.closest && target.closest(interactiveSelector)) {
      cursor.classList.remove('cursor--hover');
    } else if (target.closest && target.closest('p, h1, h2, h3, h4, li, span')) {
      cursor.classList.remove('cursor--text');
    }
  });

  // پنهان هنگام خروج از پنجره
  document.documentElement.addEventListener('mouseleave', () => cursor.classList.add('cursor--hidden'));
  document.documentElement.addEventListener('mouseenter', () => cursor.classList.remove('cursor--hidden'));
}
