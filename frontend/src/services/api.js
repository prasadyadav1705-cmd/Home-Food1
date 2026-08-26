import axios from 'axios';

const API = axios.create({
  baseURL: '/api',
  withCredentials: true,
});

// Attach token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('hf_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally
API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('hf_token');
      localStorage.removeItem('hf_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// ── Auth ──────────────────────────────────────────────────
export const authAPI = {
  register:       (data) => API.post('/auth/register', data),
  login:          (data) => API.post('/auth/login', data),
  getMe:          ()     => API.get('/auth/me'),
  updateProfile:  (data) => API.put('/auth/profile', data),
  changePassword: (data) => API.put('/auth/change-password', data),
};

// ── Cooks ─────────────────────────────────────────────────
export const cookAPI = {
  getAll:          (params) => API.get('/cooks', { params }),
  getById:         (id)     => API.get(`/cooks/${id}`),
  register:        (data)   => API.post('/cooks/register', data),
  updateProfile:   (data)   => API.put('/cooks/profile', data),
  getMyProfile:    ()       => API.get('/cooks/my-profile'),
  toggleAvailability: ()    => API.put('/cooks/availability'),
  getDashboard:    ()       => API.get('/cooks/dashboard'),
};

// ── Menu ──────────────────────────────────────────────────
export const menuAPI = {
  getByCook: (cookId) => API.get(`/menu/cook/${cookId}`),
  getMy:     ()       => API.get('/menu/my'),
  add:       (data)   => API.post('/menu', data),
  update:    (id, data) => API.put(`/menu/${id}`, data),
  delete:    (id)     => API.delete(`/menu/${id}`),
};

// ── Orders ────────────────────────────────────────────────
export const orderAPI = {
  place:         (data) => API.post('/orders', data),
  getMy:         ()     => API.get('/orders/my'),
  getCook:       (params) => API.get('/orders/cook', { params }),
  getAll:        (params) => API.get('/orders/admin', { params }),
  updateStatus:  (id, status) => API.put(`/orders/${id}/status`, { status }),
  cancel:        (id, reason) => API.put(`/orders/${id}/cancel`, { reason }),
};

// ── Subscriptions ─────────────────────────────────────────
export const subAPI = {
  createPlan:  (data)   => API.post('/subscriptions/plans', data),
  getPlans:    (cookId) => API.get(`/subscriptions/plans/${cookId}`),
  subscribe:   (data)   => API.post('/subscriptions', data),
  getMy:       ()       => API.get('/subscriptions/my'),
  pause:       (id, days) => API.put(`/subscriptions/${id}/pause`, { days }),
  cancel:      (id)     => API.put(`/subscriptions/${id}/cancel`),
};

// ── Reviews ───────────────────────────────────────────────
export const reviewAPI = {
  add:          (data)   => API.post('/reviews', data),
  getByCook:    (cookId) => API.get(`/reviews/cook/${cookId}`),
  reply:        (id, reply) => API.put(`/reviews/${id}/reply`, { reply }),
};

// ── AI ────────────────────────────────────────────────────
export const aiAPI = {
  recommend:    (data) => API.post('/ai/recommend-meals', data),
  search:       (data) => API.post('/ai/smart-search', data),
  generateDesc: (data) => API.post('/ai/generate-description', data),
  summarize:    (data) => API.post('/ai/summarize-complaint', data),
};

// ── Admin ─────────────────────────────────────────────────
export const adminAPI = {
  getDashboard:     ()    => API.get('/admin/dashboard'),
  getPendingCooks:  ()    => API.get('/admin/cooks/pending'),
  approveCook:      (id)  => API.put(`/admin/cooks/${id}/approve`),
  rejectCook:       (id)  => API.put(`/admin/cooks/${id}/reject`),
  getUsers:         (params) => API.get('/admin/users', { params }),
  toggleUser:       (id)  => API.put(`/admin/users/${id}/toggle`),
  getComplaints:    ()    => API.get('/admin/complaints'),
  resolveComplaint: (id, note) => API.put(`/admin/complaints/${id}/resolve`, { adminNote: note }),
};

// ── User ─────────────────────────────────────────────────
export const userAPI = {
  toggleFav: (cookId) => API.post(`/users/favourites/${cookId}`),
  getFavs:   ()       => API.get('/users/favourites'),
};

export default API;
