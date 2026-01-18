import { create } from 'zustand';
import { getMe, login as apiLogin, register as apiRegister } from '../api/auth';

interface User {
  id: number;
  username: string;
  email: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  login: (data: any) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => void;
  checkAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: !!localStorage.getItem('token'),
  
  login: async (data) => {
    const res = await apiLogin(data);
    localStorage.setItem('token', res.access_token);
    set({ user: res.user, isAuthenticated: true });
  },

  register: async (data) => {
    await apiRegister(data);
  },

  logout: () => {
    localStorage.removeItem('token');
    set({ user: null, isAuthenticated: false });
  },

  checkAuth: async () => {
    try {
      const user = await getMe();
      set({ user, isAuthenticated: true });
    } catch (e) {
      localStorage.removeItem('token');
      set({ user: null, isAuthenticated: false });
    }
  }
}));
