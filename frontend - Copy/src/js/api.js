// در حالت داکر، nginx درخواست‌ها را به بکاند پروکسی می‌کند (همان origin)
// در توسعه محلی، از متغیر VITE_API_URL یا localhost استفاده می‌شود
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

function getCookie(name) {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop().split(';').shift();
}

async function apiFetch(path, options = {}) {
  const csrftoken = getCookie('csrftoken');
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(csrftoken && { 'X-CSRFToken': csrftoken }),
      ...options.headers,
    },
  });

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

export const logoutUser = () => apiFetch('/auth/logout/', { method: 'POST' });

export const getMe = () => apiFetch('/users/me/');