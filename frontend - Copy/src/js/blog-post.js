import { getBlogPost } from './api.js';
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
  loadPost();
  const yearEl = document.querySelector('[data-js="year"]');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
}

async function loadPost() {
  const article = document.querySelector('[data-js="post-article"]');
  const loading = document.querySelector('[data-js="post-loading"]');
  if (!article) return;

  // استخراج slug از مسیر: /blog/<slug>
  const slug = window.location.pathname.split('/').filter(Boolean).pop();

  if (!slug || slug === 'blog-post.html') {
    article.innerHTML = '<p class="empty-state">مقاله‌ای یافت نشد.</p>';
    return;
  }

  try {
    const post = await getBlogPost(slug);

    // به‌روزرسانی SEO
    updateSeo(post);

    article.innerHTML = `
      <header class="post-page__header">
        <nav class="post-page__breadcrumb" aria-label="مسیر">
          <a href="/">خانه</a>
          <span aria-hidden="true">/</span>
          <a href="/blog">مقالات</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">${escapeHtml(post.title)}</span>
        </nav>
        <span class="section-eyebrow">${post.category ? escapeHtml(post.category.title) : 'بلاگ'}</span>
        <h1 class="post-page__title">${escapeHtml(post.title)}</h1>
        <div class="post-page__meta">
          <time datetime="${post.published_at || ''}">${formatDate(post.published_at)}</time>
          <span class="post-page__author">توسط امیر گرانی</span>
        </div>
      </header>

      ${post.thumbnail ? `
        <figure class="post-page__thumb">
          <img src="${post.thumbnail}" alt="${escapeHtml(post.title)}" />
        </figure>
      ` : ''}

      <div class="post-page__content">
        ${renderContent(post.content)}
      </div>

      <footer class="post-page__footer">
        <a href="/blog" class="btn btn--ghost">← بازگشت به مقالات</a>
        <a href="/#contact" class="btn btn--primary">شروع گفتگو</a>
      </footer>
    `;
  } catch (err) {
    if (loading) loading.style.display = 'none';
    article.innerHTML = `
      <div class="empty-state">
        <h2>مقاله‌ای یافت نشد</h2>
        <p>مقاله مورد نظر وجود ندارد یا حذف شده است.</p>
        <a href="/blog" class="btn btn--primary">مشاهده همه مقالات</a>
      </div>
    `;
  }
}

function renderContent(content) {
  if (!content) return '<p>محتوای این مقاله به‌زودی تکمیل می‌شود.</p>';
  // ساده: پاراگراف‌ها را جدا کن
  return String(content)
    .split(/\n{2,}/)
    .map((p) => `<p>${escapeHtml(p).replace(/\n/g, '<br />')}</p>`)
    .join('');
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

// ---------- SEO داینامیک ----------
function updateSeo(post) {
  const site = 'https://amirgorani.com';
  const url = `${site}/blog/${post.slug}/`;
  const title = `${post.title} | امیر گرانی`;
  const desc = post.excerpt || `مقاله ${post.title} — امیر گرانی`;

  document.title = title;
  setMeta('description', desc);
  setMeta('og:title', title);
  setMeta('og:description', desc);
  setMeta('og:url', url);
  setMeta('og:type', 'article');
  if (post.thumbnail) setMeta('og:image', post.thumbnail);
  setMeta('twitter:title', title);
  setMeta('twitter:description', desc);
  setMeta('twitter:image', post.thumbnail || '');

  // canonical
  let canon = document.querySelector('link[rel="canonical"]');
  if (!canon) {
    canon = document.createElement('link');
    canon.rel = 'canonical';
    document.head.appendChild(canon);
  }
  canon.href = url;

  // JSON-LD: Article
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: desc,
    image: post.thumbnail || undefined,
    datePublished: post.published_at || undefined,
    author: { '@type': 'Person', name: 'امیر گرانی', url: site },
    publisher: { '@type': 'Person', name: 'امیر گرانی', url: site },
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    inLanguage: 'fa-IR',
  };
  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify(ld);
  document.head.appendChild(script);
}

function setMeta(prop, content) {
  if (!content) return;
  let el = document.querySelector(`meta[property="${prop}"]`)
    || document.querySelector(`meta[name="${prop}"]`);
  if (!el) {
    el = document.createElement('meta');
    if (prop.startsWith('og:') || prop.startsWith('twitter:')) el.setAttribute('property', prop);
    else el.setAttribute('name', prop);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
