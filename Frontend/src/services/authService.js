//login, register, logout
import api from './api'


export const authService = {
  login: async (credentials) => {
    const response = await api.post("/login", credentials);
    return response.data;
  },
  signup: async (userData) => {
    const response = await api.post("/register", userData);
    return response.data;
  },
  getProfile: async () => {
    const response = await api.get("/me");
    return response.data;
  },
  logout: async () => {
    const response = await api.get("/logout");
    return response.data;
  },
  googleLogin: async (code) => {
  const res = await api.post('/auth/google', { code });
  return res.data;
},
};