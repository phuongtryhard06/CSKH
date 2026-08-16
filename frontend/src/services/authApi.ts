import { api } from './api';

export const authApi = {
  login: async (credentials: { email: string; password: string }) => {
    const response = await api.post('/auth/login', {
      email: credentials.email,
      password: credentials.password
    });
    return response.data;
  },
  
  logout: async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
  },

  getCurrentUser: async () => {
    const response = await api.get('/users/me');
    return response.data;
  }
};
