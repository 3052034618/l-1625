import http from '@/utils/request';
import type {
  LoginRequest,
  User,
  LoginResponse,
} from '@/types';

export const authApi = {
  login: (data: LoginRequest): Promise<LoginResponse> => {
    return http.post<LoginResponse>('/auth/login', data);
  },

  logout: (): Promise<void> => {
    return http.post<void>('/auth/logout');
  },

  getCurrentUser: (): Promise<User> => {
    return http.get<User>('/auth/me');
  },
};
