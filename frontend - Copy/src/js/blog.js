import { getBlogPosts } from './api.js';
import { initCursor } from './cursor.js';
import { initUserMenu } from './user-menu.js';
import { initRipple } from './micro-interactions.js';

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
    if (isOpen) close();
    else {
      burger.classList.add('is-open');
      links.classList.add('is-open');
      burger.setAttribute('aria-expanded', 'true');
    }
  });
  links.querySelectorAll('a').forEach((a) => a.addEventListener('click', close));
  document.addEventListener('click', (e) => {
    if (!burger.contains(e.target) && !links.contains(e.target)) close();
  });
}

function init() {
  initCursor();
  initUserMenu();
  initMobileNav();
  initRipple();
  renderBlogList();
  const yearEl = document.querySelector('[data-js="year"]');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
}

async function renderBlogList() {
  const container = document.querySelector('[data-js="blog-list"]');
  if (!container) return;

  try {
    const data = await getBlogPosts();
    const posts = data.results || data;

    if (!posts.length) {
      container.innerHTML = '<p class="empty-state">هنوز مقاله‌ای منتشر نشده است.</p>';
      return;
    }

    container.innerHTML = `
      <div class="blog-page__grid">
        ${posts.map((post) => `
          <article class="post-card" data-js="post-card">
            <a href="/blog/${encodeURIComponent(post.slug)}" class="post-card__link" aria-label="خواندن ${escapeHtml(post.title)}">
              <div class="post-card__media">
                ${post.thumbnail
                  ? `<img src="${post.thumbnail}" alt="${escapeHtml(post.title)}" loading="lazy" />`
                  : '<div class="post-card__placeholder">✍️</div>'}
                ${post.category ? `<span class="post-card__category">${escapeHtml(post.category.title)}</span>` : ''}
              </div>
              <div class="post-card__body">
                <time class="post-card__date" datetime="${post.published_at || ''}">
                  ${formatDate(post.published_at)}
                </time>
                <h2 class="post-card__title">${escapeHtml(post.title)}</h2>
                <p class="post-card__excerpt">${escapeHtml(post.excerpt)}</p>
                <span class="post-card__readmore">ادامه مطلب ←</span>
              </div>
            </a>
          </article>
        `).join('')}
      </div>
    `;
  } catch (err) {
    container.innerHTML = '<p class="form-message form-message--error">خطا در بارگذاری مقالات.</p>';
    console.error(err);
  }
}

function formatDate(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleDateString('fa-IR', {
      year: 'numeric', month: 'long', day: 'numeric',
    });
  } catch {
    return '';
  }
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
