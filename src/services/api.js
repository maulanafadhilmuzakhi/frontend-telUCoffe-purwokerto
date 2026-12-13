const BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');

export class ApiServiceError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.name = 'ApiServiceError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

// Token CSRF disimpan di memori, bukan localStorage. Selalu di-refresh setelah
// /auth/csrf dan setelah login/register/logout karena token diikat ke sesi.
let csrfToken = null;

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

function rememberCsrf(data) {
  if (data?.csrfToken) csrfToken = data.csrfToken;
}

async function request(path, { method = 'GET', body } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (!SAFE_METHODS.has(method) && csrfToken) headers['x-csrf-token'] = csrfToken;

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      credentials: 'include',
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiServiceError(0, 'NETWORK_ERROR', 'Tidak dapat terhubung ke backend. Periksa koneksi atau CORS.');
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const { code, message, details } = data.error || {};
    throw new ApiServiceError(response.status, code || 'API_ERROR', message || 'Request gagal.', details);
  }
  return data;
}

export const CoffeeApiService = {
  baseUrl: BASE_URL,

  async initCsrf() {
    const data = await request('/auth/csrf');
    rememberCsrf(data);
    return data.csrfToken;
  },

  async me() {
    return (await request('/auth/me')).user;
  },

  async login(email, password) {
    const data = await request('/auth/login', { method: 'POST', body: { email, password } });
    rememberCsrf(data);
    return data.user;
  },

  async register({ fullName, email, password, inviteCode }) {
    const data = await request('/auth/register', { method: 'POST', body: { fullName, email, password, inviteCode } });
    rememberCsrf(data);
    return data.user;
  },

  async logout() {
    const data = await request('/auth/logout', { method: 'POST' });
    // Backend mengembalikan token CSRF baru yang terikat session anonymous.
    rememberCsrf(data);
  },

  async fetchIngredients() {
    return request('/ingredients');
  },

  async fetchMenus() {
    return request('/menus');
  },

  async fetchForecast() {
    return request('/forecast');
  },

  async fetchOrders() {
    return request('/orders');
  },

  async submitTransaction(payload) {
    return request('/transactions', { method: 'POST', body: payload });
  },

  async restockIngredient(ingredientId, amount) {
    return request(`/ingredients/${encodeURIComponent(ingredientId)}/restock`, {
      method: 'POST',
      body: { amount },
    });
  },

  async updateOrderStatus(orderId, status) {
    return request(`/orders/${encodeURIComponent(orderId)}/status`, {
      method: 'PATCH',
      body: { status },
    });
  },
};
