import api, { API_BASE_URL } from './api';

export const authService = {
  login: async (credentials) => (await api.post('/user/login', credentials)).data,
  signup: async (userData) => (await api.post('/user/register', userData)).data,
  getProfile: async () => (await api.get('/user/me')).data,
  logout: async () => (await api.post('/user/logout')).data,
  // Full-page redirect: API -> Google -> API callback -> frontend
  googleLoginUrl: () => `${API_BASE_URL}/user/google`,
};
