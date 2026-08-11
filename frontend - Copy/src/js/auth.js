import { loginUser, registerUser, saveTokens } from './api.js';
import { initCursor } from './cursor.js';
import { initUserMenu } from './user-menu.js';
import { initLenis } from './lenis.js';

function init() {
  initCursor();
  initPasswordToggles();
  initLoginForm();
  initSignupForm();
  initUserMenu();
  initLenis();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

// ============================================
// نمایش / مخفی کردن رمز عبور
// ============================================
function initPasswordToggles() {
  document.querySelectorAll('[data-js="password-toggle"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = btn.closest('.auth-password').querySelector('input');
      const isHidden = input.type === 'password';
      input.type = isHidden ? 'text' : 'password';
      btn.classList.toggle('is-visible', isHidden);
      btn.setAttribute('aria-label', isHidden ? 'مخفی کردن رمز عبور' : 'نمایش رمز عبور');
    });
  });
}

// ============================================
// پیام خطا / موفقیت
// ============================================
function showMessage(form, text, type = 'error') {
  const msg = form.querySelector('[data-js="form-message"]');
  msg.hidden = false;
  msg.className = `form-message form-message--${type}`;
  msg.textContent = text;
}

function clearMessage(form) {
  const msg = form.querySelector('[data-js="form-message"]');
  msg.hidden = true;
}

// ============================================
// لاگین
// ============================================
function initLoginForm() {
  const form = document.querySelector('[data-js="login-form"]');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearMessage(form);

    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'در حال ورود...';

    const payload = {
      email: form.email.value.trim(),
      password: form.password.value,
    };

    try {
      const res = await loginUser(payload);
      saveTokens(res.tokens);            // save access + refresh
      window.location.href = '/';
    } catch (err) {
      const data = err.data || {};
      const msg =
        data.non_field_errors?.[0] ||
        data.email?.[0] ||
        data.password?.[0] ||
        'ورود ناموفق بود. دوباره تلاش کنید.';
      showMessage(form, msg);
      submitBtn.disabled = false;
      submitBtn.textContent = 'ورود';
    }
  });
}

// ============================================
// ثبت‌نام
// ============================================
function initSignupForm() {
  const form = document.querySelector('[data-js="signup-form"]');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearMessage(form);

    const password = form.password.value;
    const passwordConfirm = form.password_confirm.value;

    // اعتبارسنجی سمت کلاینت
    if (password !== passwordConfirm) {
      showMessage(form, 'رمز عبور و تکرار آن یکسان نیستند.');
      return;
    }

    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'در حال ساخت حساب...';

    const payload = {
      first_name: form.first_name.value.trim(),
      last_name: form.last_name.value.trim(),
      email: form.email.value.trim(),
      phone: form.phone.value.trim(),
      password,
      password_confirm: passwordConfirm,
    };

    try {
      const res = await registerUser(payload);
      saveTokens(res.tokens);            // ثبتنام موفق = لاگین خودکار
      window.location.href = '/';
    } catch (err) {
      const data = err.data || {};
      // جمع کردن خطاهای فیلدها
      const errors = [];
      for (const key of ['email', 'phone', 'first_name', 'last_name', 'password', 'password_confirm', 'non_field_errors']) {
        if (data[key]) {
          const label = {
            email: 'ایمیل',
            phone: 'شماره تماس',
            first_name: 'نام',
            last_name: 'نام خانوادگی',
            password: 'رمز عبور',
            password_confirm: 'تکرار رمز عبور',
          }[key] || '';
          errors.push(`${label ? label + ': ' : ''}${Array.isArray(data[key]) ? data[key][0] : data[key]}`);
        }
      }
      showMessage(form, errors[0] || 'ثبت‌نام ناموفق بود. دوباره تلاش کنید.');
      submitBtn.disabled = false;
      submitBtn.textContent = 'ساخت حساب';
    }
  });
}
