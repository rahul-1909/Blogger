import { fetchApi } from './client';
import type { AuthResponse, TokenResponse, RegisterInput, LoginInput, User } from '@/types';

export const authApi = {
  register: (data: RegisterInput) =>
    fetchApi<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  login: (data: LoginInput) =>
    fetchApi<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  refresh: (refreshToken: string) =>
    fetchApi<TokenResponse>('/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
    }),

  getProfile: (token: string) =>
    fetchApi<User & { _count: { blogs: number } }>('/auth/profile', {
      token,
    }),
};
