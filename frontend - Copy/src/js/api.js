// در حالت داکر، nginx درخواست‌ها را به بکاند پروکسی می‌کند (همان origin)
// در توسعه محلی، از متغیر VITE_API_URL یا localhost استفاده می‌شود
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

function getCookie(name) {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop().split(';').shift();
}

// ---------- JWT: ذخیره و بازیابی توکن‌ها (localStorage) ----------
const ACCESS_KEY = 'portfolio_access';
const REFRESH_KEY = 'portfolio_refresh';

export function saveTokens({ access, refresh }) {
  if (access) localStorage.setItem(ACCESS_KEY, access);
  if (refresh) localStorage.setItem(REFRESH_KEY, refresh);
}

export function clearTokens() {
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
}

export function getAccessToken() {
  return localStorage.getItem(ACCESS_KEY);
}

async function refreshAccessToken() {
  const refresh = localStorage.getItem(REFRESH_KEY);
  if (!refresh) return false;

  const res = await fetch(`${BASE_URL}/auth/refresh/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh }),
  });
  if (!res.ok) return false;

  const data = await res.json();
  saveTokens(data);   // access جدید + refresh چرخانده‌شده
  return true;
}

async function apiFetch(path, options = {}) {
  const csrftoken = getCookie('csrftoken');
  const token = getAccessToken();
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
      ...(csrftoken && { 'X-CSRFToken': csrftoken }),
      ...options.headers,
    },
  });

  // اگر 401 بود و refresh داریم — یکبار توکن را رفرش کن و دوباره بفرست
  if (res.status === 401 && localStorage.getItem(REFRESH_KEY)) {
    const ok = await refreshAccessToken();
    if (ok) {
      const newToken = getAccessToken();
      const retry = await fetch(`${BASE_URL}${path}`, {
        ...options,
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(newToken && { 'Authorization': `Bearer ${newToken}` }),
          ...(csrftoken && { 'X-CSRFToken': csrftoken }),
          ...options.headers,
        },
      });
      if (retry.ok) {
        return retry.status === 204 ? null : retry.json();
      }
    }
  }

  if (!res.ok) {
    const errorData = await res.json().catch(() => null);
    throw { status: res.status, data: errorData };
  }

  return res.status === 204 ? null : res.json();
}

export const getProjects = (page = 1) => apiFetch(`/projects/?page=${page}`);
export const getProject = (slug) => apiFetch(`/projects/${slug}/`);

export const getServices = () => apiFetch('/services/');
export const getService = (slug) => apiFetch(`/services/${slug}/`);

export const getBlogPosts = (page = 1, params = {}) => {
  const qs = new URLSearchParams({ page: String(page), ...params }).toString();
  return apiFetch(`/blog/?${qs}`);
};
export const getBlogPost = (slug) => apiFetch(`/blog/${slug}/`);
export const getBlogCategories = () => apiFetch('/blog/categories/');

export const submitContact = (payload) =>
  apiFetch('/contact/create/', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const registerUser = (payload) =>
  apiFetch('/auth/register/', { method: 'POST', body: JSON.stringify(payload) });

export const loginUser = (payload) =>
  apiFetch('/auth/login/', { method: 'POST', body: JSON.stringify(payload) });

export const logoutUser = () => {
  const refresh = localStorage.getItem('portfolio_refresh');
  return apiFetch('/auth/logout/', {
    method: 'POST',
    body: JSON.stringify(refresh ? { refresh } : {}),
  });
};

export const getMe = () => apiFetch('/users/me/');