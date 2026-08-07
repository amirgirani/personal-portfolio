import { getBlogPost } from './api.js';
import { initCursor } from './cursor.js';
import { initUserMenu } from './user-menu.js';
import { initRipple } from './micro-interactions.js';
import { initLenis } from './lenis.js';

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
  initLenis();
  initReadingProgress();
  loadPost();
  const yearEl = document.querySelector('[data-js="year"]');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
}

// نوار پیشرفت خواندن
function initReadingProgress() {
  const bar = document.querySelector('[data-js="reading-progress"] span');
  if (!bar) return;
  const update = () => {
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    const pct = max > 0 ? (window.scrollY / max) * 100 : 0;
    bar.style.width = `${pct}%`;
  };
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('lenis-scroll', update);
  window.addEventListener('resize', update);
  update();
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
      <article class="post-page" itemscope itemtype="https://schema.org/Article">
        <header class="post-page__header">
          <nav class="post-page__breadcrumb" aria-label="مسیر">
            <a href="/">خانه</a>
            <span aria-hidden="true">/</span>
            <a href="/blog">مقالات</a>
            <span aria-hidden="true">/</span>
            <span aria-current="page">${escapeHtml(post.title)}</span>
          </nav>
          <span class="section-eyebrow">${post.category ? `<a href="/blog?category=${encodeURIComponent(post.category.slug)}" class="post-page__category-link">${escapeHtml(post.category.title)}</a>` : 'بلاگ'}</span>
          <h1 class="post-page__title" itemprop="headline">${escapeHtml(post.title)}</h1>
          <div class="post-page__meta">
            <time datetime="${post.published_at || ''}" itemprop="datePublished" class="post-page__date">
              ${formatDate(post.published_at)}
            </time>
            ${post.updated_at && post.updated_at !== post.published_at ? `
              <span class="post-page__meta-dot" aria-hidden="true">•</span>
              <span class="post-page__updated" title="آخرین به‌روزرسانی">به‌روزرسانی: ${formatDate(post.updated_at)}</span>
            ` : ''}
            ${post.category ? `<span class="post-page__meta-dot" aria-hidden="true">•</span><a href="/blog?category=${encodeURIComponent(post.category.slug)}" class="post-page__meta-category">${escapeHtml(post.category.title)}</a>` : ''}
            <span class="post-page__meta-dot" aria-hidden="true">•</span>
            <span class="post-page__reading-time">زمان مطالعه: ${readingTime(post.content)} دقیقه</span>
          </div>
        </header>

        ${post.thumbnail ? `
          <figure class="post-page__thumb" itemprop="image" itemscope itemtype="https://schema.org/ImageObject">
            <img src="${post.thumbnail}" alt="${escapeHtml(post.title)}" loading="eager" />
            <meta itemprop="url" content="${post.thumbnail}" />
          </figure>
        ` : ''}

        ${post.excerpt ? `
          <div class="post-page__tldr" aria-label="خلاصه مقاله">
            <span class="post-page__tldr-label">خلاصه سریع</span>
            <p class="post-page__tldr-text">${escapeHtml(post.excerpt)}</p>
          </div>
        ` : ''}

        <div class="post-page__content" itemprop="articleBody">
          ${renderContent(post.content)}
        </div>

        <div class="post-page__tags" aria-label="برچسب‌ها">
          <span class="post-page__tag">${post.category ? escapeHtml(post.category.title) : 'بلاگ'}</span>
          <span class="post-page__tag">فرانت‌اند</span>
          <span class="post-page__tag">طراحی وب</span>
        </div>

        <div class="post-page__author" itemprop="author" itemscope itemtype="https://schema.org/Person">
          <span class="post-page__author-avatar" aria-hidden="true">ا</span>
          <div class="post-page__author-body">
            <span class="post-page__author-role">نویسنده</span>
            <strong class="post-page__author-name" itemprop="name">امیر گرانی</strong>
            <p class="post-page__author-bio">توسعه‌دهنده فرانت‌اند و UI Engineer — درباره طراحی وب، تجربه کاربری و تکنولوژی‌های مدرن می‌نویسم.</p>
          </div>
        </div>

        <footer class="post-page__footer">
          <div class="post-page__footer-top">
            <div class="post-page__share">
              <span class="post-page__share-label">اشتراک‌گذاری این مقاله:</span>
              <a href="https://twitter.com/intent/tweet?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(window.location.href)}" target="_blank" rel="noopener" class="post-page__share-btn" aria-label="اشتراک در توییتر">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z"/></svg>
              </a>
              <a href="https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}" target="_blank" rel="noopener" class="post-page__share-btn" aria-label="اشتراک در لینکدین">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z"/><circle cx="4" cy="4" r="2"/></svg>
              </a>
              <a href="https://t.me/share/url?url=${encodeURIComponent(window.location.href)}&text=${encodeURIComponent(post.title)}" target="_blank" rel="noopener" class="post-page__share-btn" aria-label="اشتراک در تلگرام">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.5 4.5l-3 15.5c-.2 1-.8 1.2-1.6.8l-4.5-3.3-2.2 2.1c-.2.2-.4.4-.9.4l.3-4.6L17.5 7c.4-.3-.1-.5-.6-.2L7.2 13.2l-4.4-1.4c-1-.3-1-1 .2-1.4L20 3.1c.8-.3 1.5.2 1.5.9z"/></svg>
              </a>
            </div>
            <a href="/blog" class="btn btn--ghost btn--sm">← بازگشت به مقالات</a>
          </div>
          <div class="post-page__cta">
            <h3 class="post-page__cta-title">از این مقاله خوشت آمد؟</h3>
            <p class="post-page__cta-text">بیایید در مورد پروژه‌ات گفتگو کنیم — من همیشه برای ایده‌های جدید آماده‌ام.</p>
            <a href="/#contact" class="btn btn--primary">شروع گفتگو</a>
          </div>
        </footer>
      </article>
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

// زمان مطالعه — بر اساس تعداد کلمات (۲۰۰ کلمه در دقیقه)
function readingTime(content) {
  if (!content) return 1;
  const words = String(content).trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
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

  // JSON-LD: Article (rich snippet)
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: desc,
    image: post.thumbnail || undefined,
    datePublished: post.published_at || undefined,
    dateModified: post.updated_at || post.published_at || undefined,
    wordCount: (post.content || '').split(/\s+/).filter(Boolean).length,
    articleSection: post.category ? post.category.title : undefined,
    speakable: { "@type": "SpeakableSpecification", "cssSelector": [".post-page__tldr", ".post-page__content"] },
    author: { '@type': 'Person', name: 'امیر گرانی', url: site },
    publisher: { '@type': 'Person', name: 'امیر گرانی', url: site },
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    inLanguage: 'fa-IR',
  };
  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify(ld);
  document.head.appendChild(script);

  // JSON-LD: BreadcrumbList
  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'خانه', item: site + '/' },
      { '@type': 'ListItem', position: 2, name: 'مقالات', item: `${site}/blog` },
      { '@type': 'ListItem', position: 3, name: post.title, item: url },
    ],
  };
  const bcScript = document.createElement('script');
  bcScript.type = 'application/ld+json';
  bcScript.textContent = JSON.stringify(breadcrumb);
  document.head.appendChild(bcScript);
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
