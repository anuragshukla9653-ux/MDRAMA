import api from './api';

// Demo local fallback user for offline presentation
const DEMO_USER = {
  _id: 'demo_user_101',
  name: 'Anurag Sharma',
  email: 'anurag@health.org',
  role: 'patient',
  age: 45,
  gender: 'male',
  phone: '+91 98765 43210',
  emergencyContact: { name: 'Priya Sharma', phone: '+91 98765 00000', relation: 'Spouse' }
};

export const authAPI = {
  login: async (credentials) => {
    try {
      const res = await api.post('/auth/login', credentials);
      return res.data;
    } catch (err) {
      // Fallback for immediate UI test if backend is offline
      if (err.code === 'ERR_NETWORK' || !err.response) {
        console.warn('Backend API offline. Using interactive demo mode for authentication.');
        return {
          success: true,
          message: 'Logged in (Demo Mode)',
          data: {
            user: { ...DEMO_USER, email: credentials.email },
            token: 'demo_jwt_token_sample_12345'
          }
        };
      }
      throw err.response?.data || { message: err.message };
    }
  },

  register: async (userData) => {
    try {
      const res = await api.post('/auth/register', userData);
      return res.data;
    } catch (err) {
      if (err.code === 'ERR_NETWORK' || !err.response) {
        return {
          success: true,
          message: 'Registered successfully (Demo Mode)',
          data: {
            user: { ...DEMO_USER, ...userData, _id: 'demo_user_' + Date.now() },
            token: 'demo_jwt_token_sample_12345'
          }
        };
      }
      throw err.response?.data || { message: err.message };
    }
  },

  getMe: async () => {
    try {
      const res = await api.get('/auth/me');
      return res.data;
    } catch (err) {
      if (err.code === 'ERR_NETWORK' || !err.response) {
        return { success: true, data: DEMO_USER };
      }
      throw err.response?.data || { message: err.message };
    }
  },

  updateProfile: async (data) => {
    try {
      const res = await api.put('/auth/profile', data);
      return res.data;
    } catch (err) {
      if (err.code === 'ERR_NETWORK' || !err.response) {
        return { success: true, message: 'Profile updated', data: { ...DEMO_USER, ...data } };
      }
      throw err.response?.data || { message: err.message };
    }
  }
};
