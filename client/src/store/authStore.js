import { create } from 'zustand';
import axios from 'axios';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export const useAuthStore = create((set, get) => ({
  user: null,
  token: null,
  integration: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,

  initAuth: async () => {
    try {
      set({ isLoading: true, error: null });
      const storedToken = typeof window !== 'undefined' ? localStorage.getItem('emailai_token') : null;
      
      const res = await axios.get(`${API_BASE}/api/auth/me`, {
        headers: storedToken ? { Authorization: `Bearer ${storedToken}` } : {},
        withCredentials: true,
      });

      if (res.data.success) {
        set({
          user: res.data.data.user,
          integration: res.data.data.integration,
          token: storedToken,
          isAuthenticated: true,
          isLoading: false,
        });
      }
    } catch (err) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('emailai_token');
      }
      set({
        user: null,
        token: null,
        integration: null,
        isAuthenticated: false,
        isLoading: false,
      });
    }
  },

  setAuthToken: (token, user = null) => {
    if (typeof window !== 'undefined' && token) {
      localStorage.setItem('emailai_token', token);
    }
    set({ token, user, isAuthenticated: !!token });
    get().initAuth();
  },

  loginDemo: async () => {
    try {
      set({ isLoading: true, error: null });
      const res = await axios.post(`${API_BASE}/api/auth/demo`, {}, { withCredentials: true });
      if (res.data.success) {
        const { user, token } = res.data.data;
        if (typeof window !== 'undefined') {
          localStorage.setItem('emailai_token', token);
        }
        set({
          user,
          token,
          isAuthenticated: true,
          isLoading: false,
        });
        return { success: true, user };
      }
    } catch (err) {
      const msg = err.response?.data?.error?.message || err.message;
      set({ error: msg, isLoading: false });
      return { success: false, error: msg };
    }
  },

  logout: async () => {
    try {
      const token = get().token;
      await axios.post(`${API_BASE}/api/auth/logout`, {}, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        withCredentials: true,
      });
    } catch (e) {
      // Ignore logout errors
    } finally {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('emailai_token');
      }
      set({
        user: null,
        token: null,
        integration: null,
        isAuthenticated: false,
      });
    }
  },

  updatePreferences: async (preferences) => {
    try {
      const token = get().token;
      const res = await axios.patch(`${API_BASE}/api/auth/preferences`, preferences, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        withCredentials: true,
      });
      if (res.data.success) {
        set((state) => ({ user: { ...state.user, ...res.data.data.user } }));
      }
    } catch (err) {
      console.error('Failed to update preferences', err);
    }
  },
}));
