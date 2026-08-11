import { getMe, logoutUser } from './api.js';
import { clearTokens } from './api.js';

/**
 * منوی حساب کاربری:
 * - اگر کاربر لاگین باشد، به‌جای دکمه‌های ورود/ثبت‌نام، دکمه حساب + منوی دراپ‌داون
 * - دسکتاپ: هاور باز می‌شود | موبایل: کلیک
 */
export async function initUserMenu() {
  const navAuth = document.querySelector('[data-js="nav-auth"]');
  if (!navAuth) return;

  let user = null;
  try {
    const res = await getMe();
    user = res.data || res;
  } catch {
    // 401 → لاگین نیست؛ دکمه‌های عادی می‌مانند
    return;
  }

  if (!user) return;

  // ساخت منوی حساب
  const displayName = [user.first_name, user.last_name].filter(Boolean).join(' ') || user.email;
  const contact = user.phone || user.email;
  const avatarLetter = (user.first_name || user.email || '؟').charAt(0);

  navAuth.innerHTML = `
    <div class="user-menu" data-js="user-menu">
      <button class="user-menu__trigger" type="button" aria-haspopup="true" aria-expanded="false" data-js="user-menu-trigger">
        <span class="user-menu__avatar" aria-hidden="true">${escapeHtml(avatarLetter)}</span>
        <span class="user-menu__name">${escapeHtml(displayName)}</span>
        <svg class="user-menu__chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
      </button>
      <div class="user-menu__dropdown" data-js="user-menu-dropdown" hidden>
        <div class="user-menu__head">
          <span class="user-menu__avatar user-menu__avatar--lg" aria-hidden="true">${escapeHtml(avatarLetter)}</span>
          <div class="user-menu__identity">
            <strong>${escapeHtml(displayName)}</strong>
            <small>${escapeHtml(contact)}</small>
          </div>
        </div>
        <div class="user-menu__divider"></div>
        <button type="button" class="user-menu__item user-menu__item--logout" data-js="user-menu-logout">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
          <span>خروج از حساب</span>
        </button>
      </div>
    </div>
  `;

  const menu = navAuth.querySelector('[data-js="user-menu"]');
  const trigger = navAuth.querySelector('[data-js="user-menu-trigger"]');
  const dropdown = navAuth.querySelector('[data-js="user-menu-dropdown"]');
  const logoutBtn = navAuth.querySelector('[data-js="user-menu-logout"]');

  const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;

  let closeTimer = null;

  const open = () => {
    clearTimeout(closeTimer);
    dropdown.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
    menu.classList.add('is-open');
  };
  const close = () => {
    // تأخیر کوتاه: اگر کاربر دوباره هاور کند، بسته نمی‌شود
    closeTimer = setTimeout(() => {
      dropdown.hidden = true;
      trigger.setAttribute('aria-expanded', 'false');
      menu.classList.remove('is-open');
    }, 150);
  };

  if (isTouch) {
    // موبایل: کلیک
    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      dropdown.hidden ? open() : close();
    });
    document.addEventListener('click', (e) => {
      if (!menu.contains(e.target)) close();
    });
  } else {
    // دسکتاپ: هاور
    menu.addEventListener('mouseenter', open);
    menu.addEventListener('mouseleave', close);
    trigger.addEventListener('click', () => (dropdown.hidden ? open() : close()));
  }

  // خروج از حساب
  logoutBtn.addEventListener('click', async () => {
    try {
      await logoutUser();
    } catch {
      // حتی اگر logout خطا بدهد، کاربر را به صفحه اصلی می‌فرستیم
    }
    clearTokens();   // پاک کردن access + refresh از localStorage
    window.location.href = '/';
  });
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
