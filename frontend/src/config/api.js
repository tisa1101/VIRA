// Centralized API configuration
// Set VITE_API_BASE_URL in your .env for production
// In dev, Vite proxy handles /api/* → http://127.0.0.1:8000
const isDev = import.meta.env.DEV

function normalizeApiBase(url) {
  if (!url) return ''
  const trimmed = url.trim().replace(/\/+$/, '')
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) return trimmed
  return `https://${trimmed}`
}

export const API_BASE = isDev
  ? '' // use Vite proxy in dev (avoids CORS)
  : normalizeApiBase(import.meta.env.VITE_API_BASE_URL || 'https://vira-backend-f3p8.onrender.com')

// Retry transient 502/503/504/network failures (Render free-tier cold starts)
export async function fetchWithRetry(url, options = {}, retries = 2, delayMs = 3000) {
  let lastErr
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, options)
      if ((res.status === 502 || res.status === 503 || res.status === 504) && attempt < retries) {
        await new Promise(r => setTimeout(r, delayMs))
        continue
      }
      return res
    } catch (err) {
      lastErr = err
      if (attempt < retries) {
        await new Promise(r => setTimeout(r, delayMs))
        continue
      }
    }
  }
  throw lastErr
}

export const api = {
  post: async (path, body, options = {}) => {
    const res = await fetch(`${API_BASE}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: options.signal,
      body: JSON.stringify(body),
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Request failed' }))
      throw new Error(err.detail || `HTTP ${res.status}`)
    }
    return res.json()
  },

  postForm: async (path, formData, options = {}) => {
    const res = await fetch(`${API_BASE}${path}`, {
      method: 'POST',
      signal: options.signal,
      body: formData,
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Request failed' }))
      throw new Error(err.detail || `HTTP ${res.status}`)
    }
    return res.json()
  },

  get: async (path, options = {}) => {
    const res = await fetch(`${API_BASE}${path}`, {
      signal: options.signal,
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Request failed' }))
      throw new Error(err.detail || `HTTP ${res.status}`)
    }
    return res.json()
  },

  delete: async (path, options = {}) => {
    const res = await fetch(`${API_BASE}${path}`, {
      method: 'DELETE',
      signal: options.signal,
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Request failed' }))
      throw new Error(err.detail || `HTTP ${res.status}`)
    }
    return res.json()
  },
}
