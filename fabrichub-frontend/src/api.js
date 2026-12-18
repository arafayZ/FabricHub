import { PALETTES } from './data/products.js'

// Backend ka address. Badalna ho to .env file mein VITE_API_URL likhein.
export const API = import.meta.env.VITE_API_URL || 'http://localhost:8080'

export class ApiError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

async function request(path, { method = 'GET', body } = {}) {
  const headers = {}
  const isForm = typeof FormData !== 'undefined' && body instanceof FormData
  if (body !== undefined && !isForm) headers['Content-Type'] = 'application/json'
  const token = localStorage.getItem('fh_token')
  if (token) headers.Authorization = 'Bearer ' + token

  let res
  try {
    res = await fetch(API + path, { method, headers, body: body === undefined ? undefined : isForm ? body : JSON.stringify(body) })
  } catch {
    throw new ApiError(0, 'Cannot reach the server. Please make sure the backend is running.')
  }
  let data = null
  try { data = await res.json() } catch { /* empty body */ }
  if (!res.ok) {
    // Token expire ho gaya: AuthContext user ko logout kar deta hai
    if (res.status === 401 && token) window.dispatchEvent(new Event('fh:unauthorized'))
    throw new ApiError(res.status, data?.error || 'Something went wrong (' + res.status + ')')
  }
  return data
}

export const withImage = p => ({
  ...p,
  c: PALETTES[p.id % PALETTES.length],
  image: p.image ? (/^https?:/.test(p.image) ? p.image : API + p.image) : null,
})

/* ---------- Products (public) ---------- */
// Backend band ho to null deta hai aur site demo data (data/products.js) dikhati hai.
export async function fetchProducts() {
  try {
    const list = await request('/api/products')
    if (!Array.isArray(list) || list.length === 0) return null
    return list.map(withImage)
  } catch {
    return null
  }
}

/* ---------- Auth ---------- */
export const loginApi = (role, email, password) => request('/api/auth/login', { method: 'POST', body: { role, email, password } })
export const signupApi = (name, email, password) => request('/api/auth/signup', { method: 'POST', body: { name, email, password } })

/* ---------- Customer: orders & wishlist ---------- */
export const createOrder = payload => request('/api/orders', { method: 'POST', body: payload })
export const myOrders = () => request('/api/orders/mine')
export const trackOrder = id => request('/api/orders/track/' + encodeURIComponent(id.trim()))
export const getWishlist = () => request('/api/wishlist')
export const toggleWishlist = productId => request(`/api/wishlist/${productId}/toggle`, { method: 'POST' })

/* ---------- Owner (business owner / reseller) ---------- */
export const ownerSummary = () => request('/api/owner/summary')
export const ownerReport = days => request(`/api/owner/reports?days=${days}`)
export const ownerOrders = () => request('/api/owner/orders')
export const advanceOrderApi = id => request(`/api/owner/orders/${encodeURIComponent(id)}/advance`, { method: 'PATCH' })
export const ownerProducts = async () => (await request('/api/owner/products')).map(withImage)
export const createProduct = body => request('/api/owner/products', { method: 'POST', body })
export const updateProduct = (id, body) => request(`/api/owner/products/${id}`, { method: 'PUT', body })
export const deleteProduct = id => request(`/api/owner/products/${id}`, { method: 'DELETE' })
export const setStock = (id, stock) => request(`/api/owner/products/${id}/stock`, { method: 'PATCH', body: { stock } })
export const importExcel = () => request('/api/owner/products/import-excel', { method: 'POST' })
export function uploadImage(id, file) {
  const form = new FormData()
  form.append('file', file)
  return request(`/api/owner/products/${id}/image`, { method: 'POST', body: form })
}
