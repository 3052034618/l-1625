import http from '@/utils/request';
import type {
  Gift,
  GiftCreateRequest,
  GiftUpdateRequest,
  PageParams,
  PageResponse,
} from '@/types';

export const giftApi = {
  getGiftList: (params?: PageParams & { keyword?: string; category?: string; status?: string }): Promise<PageResponse<Gift>> => {
    return http.get<PageResponse<Gift>>('/gifts', { params });
  },

  getGiftById: (id: string): Promise<Gift> => {
    return http.get<Gift>(`/gifts/${id}`);
  },

  createGift: (data: GiftCreateRequest): Promise<Gift> => {
    return http.post<Gift>('/gifts', data);
  },

  updateGift: (id: string, data: GiftUpdateRequest): Promise<Gift> => {
    return http.put<Gift>(`/gifts/${id}`, data);
  },

  deleteGift: (id: string): Promise<void> => {
    return http.delete<void>(`/gifts/${id}`);
  },

  getGiftCategories: (): Promise<string[]> => {
    return http.get<string[]>('/gifts/categories');
  },

  getAvailableGifts: (): Promise<Gift[]> => {
    return http.get<Gift[]>('/gifts/available');
  },

  updateStock: (id: string, stock: number): Promise<Gift> => {
    return http.patch<Gift>(`/gifts/${id}/stock`, { stock });
  },
};
