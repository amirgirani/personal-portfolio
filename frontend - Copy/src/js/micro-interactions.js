/**
 * micro-interactions.js — ریزتعامل‌های سراسری
 * شامل: موج دکمه، لرزش خطای فرم، برجسته‌سازی لینک،
 *       افکت شمارنده، تاگل چک‌باکس، آیکون‌های دکمه، ریپل کارت
 */

// 1) افکت موج (Ripple) روی دکمه‌ها
export function initRipple() {
  document.querySelectorAll('.btn').forEach((btn) => {
    btn.addEventListener('click', function (e) {
      const rect = this.getBoundingClientRect();
      const ripple = document.createElement('span');
      const size = Math.max(rect.width, rect.height);
      ripple.className = 'ripple';
      ripple.style.width = ripple.style.height = `${size}px`;
      ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
      ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
      this.appendChild(ripple);
      setTimeout(() => ripple.remove(), 600);
    });
  });
}

// 2) لرزش فرم هنگام خطا
export function initFormShake() {
  document.querySelectorAll('form').forEach((form) => {
    form.addEventListener('submit', () => {
      form.classList.remove('is-shaking');
      void form.offsetWidth; // reflow برای ری‌استارت انیمیشن
      form.classList.add('is-shaking');
      setTimeout(() => form.classList.remove('is-shaking'), 500);
    });
  });
}

// 3) برجسته‌سازی لینک‌های ناوبری هنگام اسکرول
export function initScrollSpy() {
  const links = document.querySelectorAll('.nav__links a[href^="#"]');
  if (!links.length) return;
  const sections = Array.from(links).map((a) =>
    document.querySelector(a.getAttribute('href'))
  ).filter(Boolean);

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = `#${entry.target.id}`;
          links.forEach((l) => {
            l.classList.toggle('is-active', l.getAttribute('href') === id);
          });
        }
      });
    },
    { rootMargin: '-40% 0px -55% 0px' }
  );
  sections.forEach((s) => observer.observe(s));
}

// 4) شمارنده‌های آماری — انیمیشن شمارش
export function initCounters() {
  const counters = document.querySelectorAll('[data-js="counter"]');
  if (!counters.length) return;

  const animate = (el) => {
    const target = parseInt(el.dataset.count || el.textContent.replace(/[^\d]/g, ''), 10) || 0;
    const duration = 1200;
    const start = performance.now();
    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      el.textContent = Math.round(eased * target).toLocaleString('fa-IR');
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animate(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );
  counters.forEach((c) => observer.observe(c));
}

// 5) فلش‌های آکاردئون FAQ — چرخش نرم
export function initFaqArrows() {
  document.querySelectorAll('.faq__question').forEach((q) => {
    q.addEventListener('click', () => {
      const icon = q.querySelector('.faq__icon');
      if (icon) icon.classList.toggle('is-rotated');
    });
  });
}

// 6) دکمه‌های اجتماعی — پرش آیکون در هاور
export function initSocialBounce() {
  document.querySelectorAll('.hero__social a, .about__action').forEach((a) => {
    a.addEventListener('mouseenter', () => a.classList.add('is-bouncing'));
    a.addEventListener('mouseleave', () => a.classList.remove('is-bouncing'));
  });
}

// 7) دکمه ارسال فرم — حالت loading
export function initSubmitLoading() {
  document.querySelectorAll('form[data-js]').forEach((form) => {
    const btn = form.querySelector('button[type="submit"]');
    if (!btn) return;
    form.addEventListener('submit', () => {
      btn.classList.add('is-loading');
      btn.disabled = true;
      const original = btn.textContent;
      btn.dataset.original = original;
      btn.textContent = '...';
      setTimeout(() => {
        btn.classList.remove('is-loading');
        btn.disabled = false;
        if (btn.dataset.original) btn.textContent = btn.dataset.original;
      }, 2500);
    });
  });
}

// 8) تصاویر — زوم نرم در هاور
export function initImageZoom() {
  document.querySelectorAll('.project-card__media img, .blog-card img').forEach((img) => {
    img.addEventListener('mouseenter', () => img.classList.add('is-zoomed'));
    img.addEventListener('mouseleave', () => img.classList.remove('is-zoomed'));
  });
}
