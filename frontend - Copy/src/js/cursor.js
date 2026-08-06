import gsap from 'gsap';

export function initCursor() {
  const cursor = document.querySelector('[data-js="cursor"]');
  if (!cursor) return;

  // غیرفعال روی موبایل/تاچ یا کاربرانی که حرکت کم را ترجیح می‌دهند
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchDevice = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  if (prefersReducedMotion || isTouchDevice) return;

  // ساخت ساختار دو لایه: نقطه داخلی + حلقه بیرونی
  if (!cursor.querySelector('.cursor__dot')) {
    cursor.innerHTML = '<span class="cursor__dot"></span><span class="cursor__ring"></span>';
  }

  const dot = cursor.querySelector('.cursor__dot');
  const ring = cursor.querySelector('.cursor__ring');

  // نقطه داخلی — دقیق و سریع
  gsap.set(dot, { xPercent: -50, yPercent: -50 });
  const dotX = gsap.quickTo(dot, 'x', { duration: 0.12, ease: 'power3.out' });
  const dotY = gsap.quickTo(dot, 'y', { duration: 0.12, ease: 'power3.out' });

  // حلقه بیرونی — نرم و دنبال‌کننده
  gsap.set(ring, { xPercent: -50, yPercent: -50 });
  const ringX = gsap.quickTo(ring, 'x', { duration: 0.45, ease: 'power3.out' });
  const ringY = gsap.quickTo(ring, 'y', { duration: 0.45, ease: 'power3.out' });

  window.addEventListener('mousemove', (e) => {
    dotX(e.clientX);
    dotY(e.clientY);
    ringX(e.clientX);
    ringY(e.clientY);
  });

  // بزرگ‌شدن حلقه روی المان‌های تعاملی
  const interactive = 'a, button, [data-js="service-details"], input, textarea, .faq__question';

  document.querySelectorAll(interactive).forEach((el) => {
    el.addEventListener('mouseenter', () => cursor.classList.add('cursor--hover'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('cursor--hover'));
  });

  // روی متن انتخاب‌شده حالت خواندن
  document.addEventListener('mouseover', (e) => {
    if (e.target.closest('p, h1, h2, h3, h4, li, span')) {
      cursor.classList.add('cursor--text');
    }
  });
  document.addEventListener('mouseout', (e) => {
    if (e.target.closest('p, h1, h2, h3, h4, li, span')) {
      cursor.classList.remove('cursor--text');
    }
  });

  // پنهان هنگام خروج از پنجره
  document.addEventListener('mouseleave', () => cursor.classList.add('cursor--hidden'));
  document.addEventListener('mouseenter', () => cursor.classList.remove('cursor--hidden'));
}
