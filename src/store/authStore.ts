import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, LoginRequest, LoginResponse, UserRole } from '@/types';
import { authApi } from '@/services/api';
import { setToken, removeToken, getToken } from '@/utils/request';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
  login: (credentials: LoginRequest) => Promise<void>;
  logout: () => void;
  fetchCurrentUser: () => Promise<void>;
  hasPermission: (requiredRoles: UserRole[]) => boolean;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: getToken(),
      isAuthenticated: !!getToken(),
      loading: false,
      error: null,

      login: async (credentials: LoginRequest) => {
        set({ loading: true, error: null });
        try {
          const response: LoginResponse = await authApi.login(credentials);
          setToken(response.token);
          set({
            user: response.user,
            token: response.token,
            isAuthenticated: true,
            loading: false,
          });
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : '登录失败',
            loading: false,
          });
          throw error;
        }
      },

      logout: () => {
        removeToken();
        set({
          user: null,
          token: null,
          isAuthenticated: false,
        });
      },

      fetchCurrentUser: async () => {
        set({ loading: true, error: null });
        try {
          const user: User = await authApi.getCurrentUser();
          set({
            user,
            isAuthenticated: true,
            loading: false,
          });
        } catch (error) {
          removeToken();
          set({
            user: null,
            token: null,
            isAuthenticated: false,
            error: error instanceof Error ? error.message : '获取用户信息失败',
            loading: false,
          });
          throw error;
        }
      },

      hasPermission: (requiredRoles: UserRole[]) => {
        const { user, isAuthenticated } = get();
        if (!isAuthenticated || !user) return false;
        return requiredRoles.includes(user.role);
      },

      clearError: () => {
        set({ error: null });
      },
    }),
    {
      name: 'birthday-auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
