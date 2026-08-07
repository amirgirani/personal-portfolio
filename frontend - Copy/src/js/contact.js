import { submitContact } from './api.js';
import { initCursor } from './cursor.js';
import { initUserMenu } from './user-menu.js';
import { initRipple } from './micro-interactions.js';
import { initLenis } from './lenis.js';

function initMobileNav() {
  const burger = document.querySelector('[data-js="nav-burger"]');
  const links = document.querySelector('[data-js="nav-links"]');
  if (!burger || !links) return;

  const close = () => {
    burger.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    links.classList.remove('is-open');
  };

  burger.addEventListener('click', () => {
    const open = burger.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', String(open));
    links.classList.toggle('is-open', open);
  });

  links.addEventListener('click', (e) => {
    if (e.target.closest('a')) close();
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.nav') && links.classList.contains('is-open')) close();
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

function initContactForm() {
  const form = document.querySelector('[data-js="contact-form"]');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'در حال ارسال...';

    const payload = {
      full_name: form.full_name.value.trim(),
      phone: form.phone.value.trim(),
      email: form.email.value.trim(),
      telegram_username: form.telegram_username.value.trim(),
      subject: form.subject.value.trim(),
      message: form.message.value.trim(),
    };

    try {
      await submitContact(payload);
      form.reset();
      showFormMessage(form, 'پیام شما با موفقیت ارسال شد. به زودی پاسخ می‌دهم!', 'success');
    } catch (err) {
      showFormMessage(form, 'خطا در ارسال پیام. دوباره تلاش کنید.', 'error');
      console.error(err);
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'ارسال پیام';
    }
  });
}

function init() {
  initCursor();
  initUserMenu();
  initMobileNav();
  initRipple();
  initLenis();
  initContactForm();
  const yearEl = document.querySelector('[data-js="year"]');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
