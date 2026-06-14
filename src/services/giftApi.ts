import http from '@/utils/request';
import type {
  Gift,
  GiftCreateRequest,
  GiftUpdateRequest,
  PageParams,
  PageResponse,
} from '@/types';

export const giftApi = {
  getList: (params?: PageParams & { keyword?: string; category?: string; status?: string }): Promise<PageResponse<Gift>> => {
    return http.get<PageResponse<Gift>>('/gifts', { params });
  },

  getDetail: (id: string): Promise<Gift> => {
    return http.get<Gift>(`/gifts/${id}`);
  },

  getAlternatives: (id: string, priceRange?: number): Promise<Gift[]> => {
    return http.get<Gift[]>(`/gifts/${id}/alternatives`, { params: { priceRange } });
  },

  create: (data: GiftCreateRequest): Promise<Gift> => {
    return http.post<Gift>('/gifts', data);
  },

  update: (id: string, data: GiftUpdateRequest): Promise<Gift> => {
    return http.put<Gift>(`/gifts/${id}`, data);
  },

  delete: (id: string): Promise<void> => {
    return http.delete<void>(`/gifts/${id}`);
  },

  getCategories: (): Promise<string[]> => {
    return http.get<string[]>('/gifts/categories');
  },

  getAvailableGifts: (): Promise<Gift[]> => {
    return http.get<Gift[]>('/gifts/available/list');
  },

  updateStock: (id: string, stock: number): Promise<Gift> => {
    return http.patch<Gift>(`/gifts/${id}/stock`, { stock });
  },
};
