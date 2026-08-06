import '../css/style.css';
import { getProjects, getServices, getService, getProject, submitContact, getBlogPosts } from './api.js';
import { initCursor } from './cursor.js';
import { initDecorMotion, initImageGlow } from './gsap.js';
import { initUserMenu } from './user-menu.js';
import { initLenis } from './lenis.js';
import {
  initRipple,
  initFormShake,
  initScrollSpy,
  initCounters,
  initFaqArrows,
  initSocialBounce,
  initSubmitLoading,
  initImageZoom,
  initCardTilt,
  initSpotlight,
  initFancyButtons,
} from './micro-interactions.js';

function init() {
  initCursor();
  initDecorMotion();
  initLenis();
  initContactForm();
  initFaqAccordion();
  initImageGlow();
  initCounters();
  initServiceModal();
  initProjectModal();
  initTimeline();
  initSkillsMarquee();
  initUserMenu();
  initMobileNav();
  // میکرو اینتراکشن‌ها (قبل از رندر کارت‌ها)
  initRipple();
  initFormShake();
  initScrollSpy();
  initFaqArrows();
  initSocialBounce();
  initSubmitLoading();
  initFancyButtons();
  // رندر کارت‌ها (async) — بعد از آن، اینتراکشن‌های وابسته به کارت
  renderProjects();
  renderServices();
  renderBlogPosts();
  const yearEl = document.querySelector('[data-js="year"]');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

// ============================================
// Helpers
// ============================================
function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function formatPrice(price) {
  if (!price) return '';
  return `از ${Number(price).toLocaleString('fa-IR')} تومان`;
}

// ============================================
// Projects — کارت‌های نمونه‌کار + مودال
// ============================================
async function renderProjects() {
  const container = document.querySelector('[data-js="projects-list"]');
  if (!container) return;

  try {
    const data = await getProjects();
    const projects = data.results || data;

    if (!projects.length) {
      container.innerHTML = `<p class="empty-state">هنوز پروژه‌ای منتشر نشده است.</p>`;
      return;
    }

    container.innerHTML = projects.map(project => `
      <article class="project-card" data-js="project-trigger" data-id="${project.id}" data-slug="${escapeHtml(project.slug)}" tabindex="0" role="button" aria-label="مشاهده ${escapeHtml(project.title)}">
        <div class="project-card__media">
          ${project.thumbnail
            ? `<img src="${project.thumbnail}" alt="${escapeHtml(project.title)}" loading="lazy" />`
            : `<div class="project-card__placeholder">${escapeHtml(project.title.charAt(0))}</div>`}
          ${project.is_featured ? '<span class="project-card__badge">ویژه</span>' : ''}
          <div class="project-card__overlay">
            <span class="project-card__view">مشاهده جزئیات <span aria-hidden="true">←</span></span>
          </div>
        </div>
        <div class="project-card__body">
          <div class="project-card__tags">
            ${(project.technologies || []).slice(0, 3).map(t =>
              `<span class="project-card__tag">${escapeHtml(t.name)}</span>`
            ).join('')}
          </div>
          <h3 class="project-card__title">${escapeHtml(project.title)}</h3>
          <p class="project-card__desc">${escapeHtml(project.short_description)}</p>
        </div>
      </article>
    `).join('');
  } catch (err) {
    container.innerHTML = `<p class="form-message form-message--error">خطا در بارگذاری پروژه‌ها.</p>`;
    console.error(err);
  }
  // بعد از رندر کارت‌ها، اینتراکشن‌های وابسته به کارت را فعال کن
  initImageZoom();
  initCardTilt();
  initSpotlight();
}

// ============================================
// Project Modal — جزئیات + لینک گیت‌هاب و لایو
// ============================================
function initProjectModal() {
  const modal = document.querySelector('[data-js="project-modal"]');
  const content = document.querySelector('[data-js="project-modal-content"]');
  if (!modal) return;

  const closeModal = () => {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  modal.querySelectorAll('[data-js="project-modal-close"]').forEach((el) =>
    el.addEventListener('click', closeModal)
  );

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  // کلیک روی کارت پروژه
  document.addEventListener('click', async (e) => {
    const card = e.target.closest('[data-js="project-trigger"]');
    if (!card) return;
    openProjectModal(card.dataset.slug);
  });

  // کیبورد (Enter) برای دسترسی‌پذیری
  document.addEventListener('keydown', async (e) => {
    if (e.key !== 'Enter') return;
    const card = e.target.closest('[data-js="project-trigger"]');
    if (!card) return;
    openProjectModal(card.dataset.slug);
  });

  async function openProjectModal(slug) {
    content.innerHTML = '<p class="modal__loading">در حال بارگذاری...</p>';
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    try {
      const project = await getProject(slug);
      const hasLinks = project.proj_url || project.github_url;
      content.innerHTML = `
        ${project.thumbnail ? `
          <div class="project-modal__media">
            <img src="${project.thumbnail}" alt="${escapeHtml(project.title)}" />
          </div>
        ` : ''}
        <div class="project-modal__header">
          <h3>${escapeHtml(project.title)}</h3>
          ${project.is_featured ? '<span class="project-modal__badge">ویژه</span>' : ''}
        </div>
        <div class="project-modal__tags">
          ${(project.technologies || []).map(t =>
            `<span class="project-card__tag">${escapeHtml(t.name)}</span>`
          ).join('')}
        </div>
        <p class="project-modal__desc">${escapeHtml(project.description || project.short_description)}</p>
        ${project.created_at ? `<p class="project-modal__date">تاریخ: ${new Date(project.created_at).toLocaleDateString('fa-IR')}</p>` : ''}
        <div class="project-modal__actions">
          ${project.github_url ? `
            <a href="${project.github_url}" target="_blank" rel="noopener" class="btn btn--ghost">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.438 9.8 8.207 11.387.6.113.82-.26.82-.577 0-.285-.01-1.04-.016-2.04-3.338.725-4.042-1.61-4.042-1.61-.546-1.387-1.333-1.757-1.333-1.757-1.089-.744.083-.729.083-.729 1.205.084 1.84 1.237 1.84 1.237 1.07 1.834 2.809 1.304 3.495.997.108-.775.42-1.305.762-1.605-2.665-.303-5.467-1.332-5.467-5.93 0-1.31.469-2.381 1.236-3.221-.124-.303-.536-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.29-1.552 3.297-1.23 3.297-1.23.655 1.652.243 2.873.12 3.176.77.84 1.235 1.911 1.235 3.221 0 4.61-2.807 5.624-5.48 5.921.43.372.823 1.102.823 2.222 0 1.606-.014 2.898-.014 3.293 0 .32.216.694.825.576C20.565 21.796 24 17.298 24 12c0-6.63-5.37-12-12-12z"/></svg>
              مشاهده در گیت‌هاب
            </a>
          ` : ''}
          ${project.proj_url ? `
            <a href="${project.proj_url}" target="_blank" rel="noopener" class="btn btn--primary">
              مشاهده پروژه لایو <span aria-hidden="true">←</span>
            </a>
          ` : ''}
        </div>
        ${!hasLinks ? '<p class="project-modal__nolink">لینکی برای این پروژه ثبت نشده است.</p>' : ''}
      `;
    } catch (err) {
      content.innerHTML = `<p class="form-message form-message--error">خطا در بارگذاری جزئیات پروژه.</p>`;
      console.error(err);
    }
  }
}

// ============================================
// Services — کارت جدید، بدون تصویر سنگین
// ============================================
async function renderServices() {
  const container = document.querySelector('[data-js="services-list"]');
  if (!container) return;

  try {
    const data = await getServices();
    const services = data.results || data;

    if (!services.length) {
      container.innerHTML = `<p class="empty-state">هنوز خدماتی ثبت نشده است.</p>`;
      return;
    }

    container.innerHTML = services.map(service => `
      <article class="service-card">
        <div class="service-card__icon" aria-hidden="true">
          ${service.icon
            ? `<img src="${service.icon}" alt="" loading="lazy" />`
            : `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="M2 2l7.586 7.586"/><circle cx="11" cy="11" r="2"/></svg>`}
        </div>
        <h3 class="service-card__title">${escapeHtml(service.title)}</h3>
        <p class="service-card__desc">${escapeHtml(service.short_description)}</p>
        <div class="service-card__footer">
          ${service.price
            ? `<span class="service-card__price">${formatPrice(service.price)}</span>`
            : '<span></span>'}
          <button class="service-card__link" data-js="service-details" data-slug="${escapeHtml(service.slug)}">
            مشاهده جزئیات <span aria-hidden="true">←</span>
          </button>
        </div>
      </article>
    `).join('');
  } catch (err) {
    container.innerHTML = `<p class="form-message form-message--error">خطا در بارگذاری خدمات.</p>`;
    console.error(err);
  }
  // بعد از رندر کارت‌های سرویس، اینتراکشن‌های وابسته را فعال کن
  initImageZoom();
  initCardTilt();
  initSpotlight();
}

// ============================================
// Blog preview
// ============================================
async function renderBlogPosts() {
  const container = document.querySelector('[data-js="blog-list"]');
  if (!container) return;

  try {
    const data = await getBlogPosts();
    const posts = data.results || data;

    if (!posts.length) {
      container.innerHTML = `<p class="empty-state">هنوز مقاله‌ای منتشر نشده است.</p>`;
      return;
    }

    container.innerHTML = posts.slice(0, 3).map(post => `
      <article class="post-card">
        <div class="post-card__media">
          ${post.thumbnail
            ? `<img src="${post.thumbnail}" alt="${escapeHtml(post.title)}" loading="lazy" />`
            : `<div class="post-card__placeholder">${escapeHtml(post.title.charAt(0))}</div>`}
        </div>
        <div class="post-card__body">
          <div class="post-card__meta">
            ${post.category ? `<span class="post-card__category">${escapeHtml(post.category.title)}</span>` : ''}
            <time class="post-card__date">${post.published_at ? new Date(post.published_at).toLocaleDateString('fa-IR') : ''}</time>
          </div>
          <h3 class="post-card__title">${escapeHtml(post.title)}</h3>
          <p class="post-card__excerpt">${escapeHtml(post.excerpt)}</p>
          <a href="/blog/${post.slug}" class="post-card__link">ادامه مطلب <span aria-hidden="true">←</span></a>
        </div>
      </article>
    `).join('');
  } catch (err) {
    container.innerHTML = `<p class="form-message form-message--error">خطا در بارگذاری مقالات.</p>`;
    console.error(err);
  }
}

// ============================================
// Contact Form
// ============================================
function initContactForm() {
  const form = document.querySelector('[data-js="contact-form"]');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'در حال ارسال...';

    const payload = {
      full_name: form.full_name.value,
      phone: form.phone.value,
      email: form.email.value,
      telegram_username: form.telegram_username.value,
      subject: form.subject.value,
      message: form.message.value,
    };

    try {
      await submitContact(payload);
      form.reset();
      showFormMessage(form, 'پیام شما با موفقیت ارسال شد.', 'success');
    } catch (err) {
      showFormMessage(form, 'خطا در ارسال پیام. دوباره تلاش کنید.', 'error');
      console.error(err);
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'ارسال پیام';
    }
  });
}

function showFormMessage(form, text, type) {
  let msg = form.querySelector('.form-message');
  if (!msg) {
    msg = document.createElement('p');
    form.prepend(msg);
  }
  msg.className = `form-message form-message--${type}`;
  msg.textContent = text;
}

// ============================================
// FAQ Accordion
// ============================================
function initFaqAccordion() {
  const items = document.querySelectorAll('[data-js="faq-list"] .faq__item');

  items.forEach((item) => {
    const question = item.querySelector('[data-js="faq-toggle"]');
    question.addEventListener('click', () => {
      const isOpen = item.classList.contains('is-open');
      items.forEach((i) => {
        i.classList.remove('is-open');
        const q = i.querySelector('[data-js="faq-toggle"]');
        if (q) q.setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('is-open');
        question.setAttribute('aria-expanded', 'true');
      }
    });
  });
}

// ============================================
// Service Modal — طراحی جدید
// ============================================
function initServiceModal() {
  const modal = document.querySelector('[data-js="service-modal"]');
  const content = document.querySelector('[data-js="modal-content"]');
  if (!modal) return;

  const closeModal = () => {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  modal.querySelectorAll('[data-js="modal-close"]').forEach((el) =>
    el.addEventListener('click', closeModal)
  );

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  document.addEventListener('click', async (e) => {
    const trigger = e.target.closest('[data-js="service-details"]');
    if (!trigger) return;

    content.innerHTML = '<p class="modal__loading">در حال بارگذاری...</p>';
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    try {
      const service = await getService(trigger.dataset.slug);
      content.innerHTML = `
        <div class="modal__header">
          <div class="modal__icon">${service.icon ? `<img src="${service.icon}" alt="" />` : '✦'}</div>
          <h3>${escapeHtml(service.title)}</h3>
        </div>
        <p class="modal__desc">${escapeHtml(service.short_description)}</p>
        <div class="modal__divider"></div>
        <div class="modal__body-text">
          ${service.description ? escapeHtml(service.description) : ''}
        </div>
        ${service.price ? `
          <div class="modal__price">
            <span class="modal__price-label">هزینه پایه</span>
            <span class="modal__price-value">${formatPrice(service.price)}</span>
          </div>
        ` : ''}
        <div class="modal__footer">
          <a href="#contact" class="btn btn--primary" data-js="modal-cta">شروع همکاری</a>
        </div>
      `;
      // بستن مودال وقتی روی CTA کلیک شد
      content.querySelector('[data-js="modal-cta"]').addEventListener('click', closeModal);
    } catch (err) {
      content.innerHTML = `<p class="form-message form-message--error">خطا در بارگذاری جزئیات.</p>`;
    }
  });
}

// ============================================
// Timeline — انیمیشن اسکرول (خط پر می‌شود + آیتم‌ها ظاهر می‌شوند)
// ============================================
function initTimeline() {
  const steps = document.querySelectorAll('.timeline__step');
  const fill = document.querySelector('[data-js="timeline-fill"]');
  const timeline = document.querySelector('.timeline');
  if (!steps.length || !timeline) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion) {
    steps.forEach((s) => s.classList.add('is-visible'));
    if (fill) fill.style.height = '100%';
    return;
  }

  // IntersectionObserver برای ظاهر شدن آیتم‌ها
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.25 }
  );

  steps.forEach((s) => observer.observe(s));
  // پر شدن خط هنگام اسکرول
  if (fill) {
    const updateFill = () => {
      const rect = timeline.getBoundingClientRect();
      const total = rect.height;
      const passed = Math.min(Math.max(-rect.top, 0), total);
      fill.style.height = `${(passed / total) * 100}%`;
    };

    window.addEventListener('scroll', updateFill, { passive: true });
    // هماهنگی با Lenis (اسکرول نرم)
    window.addEventListener('lenis-scroll', updateFill);
    updateFill();
  }
}

// ============================================
// Skills Marquee — زیرنویس متحرک (شروع با رسیدن به بخش)
// ============================================
function initSkillsMarquee() {
  const marquee = document.querySelector('[data-js="skills-marquee"]');
  if (!marquee) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion) {
    marquee.classList.add('is-running');
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          marquee.classList.add('is-running');
        } else {
          marquee.classList.remove('is-running');
        }
      });
    },
    { threshold: 0.15 }
  );

  observer.observe(marquee);
}

// ============================================
// Mobile Nav — منوی همبرگری
// ============================================
function initMobileNav() {
  const burger = document.querySelector('[data-js="nav-burger"]');
  const links = document.querySelector('.nav__links');
  if (!burger || !links) return;

  const close = () => {
    burger.classList.remove('is-open');
    links.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
  };

  burger.addEventListener('click', () => {
    const isOpen = links.classList.contains('is-open');
    if (isOpen) {
      close();
    } else {
      burger.classList.add('is-open');
      links.classList.add('is-open');
      burger.setAttribute('aria-expanded', 'true');
    }
  });

  // بستن با کلیک روی هر لینک
  links.querySelectorAll('a').forEach((a) => a.addEventListener('click', close));

  // بستن با کلیک بیرون
  document.addEventListener('click', (e) => {
    if (!burger.contains(e.target) && !links.contains(e.target)) close();
  });
}
