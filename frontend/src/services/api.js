// src/services/api.js
// All API calls to the MoodTunes backend

const BASE_URL = '/api'; // proxied via Vite to http://localhost:3000

// ── Token helpers ─────────────────────────────────────────────────────────────
export function saveToken(token) {
  localStorage.setItem('mt_token', token);
}

export function getToken() {
  return localStorage.getItem('mt_token');
}

export function clearToken() {
  localStorage.removeItem('mt_token');
}

// ── Core fetch wrapper ────────────────────────────────────────────────────────
async function request(path, options = {}) {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json', ...options.headers };

  // Attach JWT if available
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });
  const data = await res.json();

  // Token expired or invalid — clear it so user gets redirected to login
  if (res.status === 401) {
    clearToken();
    localStorage.removeItem('mt_user');
    window.dispatchEvent(new Event('auth:expired'));
  }

  if (!res.ok) throw new Error(data.error || data.message || 'Request failed');
  return data;
}

// ── Auth ──────────────────────────────────────────────────────────────────────
export const registerUser = (name, email, password) =>
  request('/users/register', { method: 'POST', body: JSON.stringify({ name, email, password }) });

export const loginUser = (email, password) =>
  request('/users/login', { method: 'POST', body: JSON.stringify({ email, password }) });

// ── Songs ─────────────────────────────────────────────────────────────────────
export const getSongs = (params = {}) => {
  const qs = new URLSearchParams(params).toString();
  return request(`/songs${qs ? '?' + qs : ''}`);
};

export const getSong = (id) => request(`/songs/${id}`);

export const createSong = (song) =>
  request('/songs', { method: 'POST', body: JSON.stringify(song) });

export const updateSong = (id, updates) =>
  request(`/songs/${id}`, { method: 'PATCH', body: JSON.stringify(updates) });

export const deleteSong = (id) => request(`/songs/${id}`, { method: 'DELETE' });

// ── Songs with audio (multipart) ──────────────────────────────────────────────
async function multipartRequest(path, method, formData) {
  const token = getToken();
  const headers = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${path}`, { method, headers, body: formData });
  const data = await res.json();

  if (res.status === 401) {
    clearToken();
    localStorage.removeItem('mt_user');
    window.dispatchEvent(new Event('auth:expired'));
  }

  if (!res.ok) throw new Error(data.error || data.message || 'Request failed');
  return data;
}

export const createSongWithAudio = (formData) =>
  multipartRequest('/songs', 'POST', formData);

export const updateSongWithAudio = (id, formData) =>
  multipartRequest(`/songs/${id}`, 'PATCH', formData);

export const uploadSongAudio = (id, formData) =>
  multipartRequest(`/songs/${id}/audio`, 'POST', formData);

export const deleteSongAudio = (id) =>
  request(`/songs/${id}/audio`, { method: 'DELETE' });

// ── Recommend ─────────────────────────────────────────────────────────────────
export const getMoods = () => request('/recommend');
export const getSongsByMood = (mood) => request(`/recommend/${mood}`);

// ── Favorites ─────────────────────────────────────────────────────────────────
export const getFavorites = (userId) => request(`/favorites/${userId}`);

export const addFavorite = (userId, songId) =>
  request('/favorites', { method: 'POST', body: JSON.stringify({ userId, songId }) });

export const removeFavorite = (favoriteId) =>
  request(`/favorites/${favoriteId}`, { method: 'DELETE' });
