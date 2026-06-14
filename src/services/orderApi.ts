import http from '@/utils/request';
import type {
  Order,
  OrderCreateRequest,
  OrderUpdateRequest,
  PageParams,
  PageResponse,
} from '@/types';

export const orderApi = {
  getOrderList: (params?: PageParams & {
    status?: string;
    employeeId?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<PageResponse<Order>> => {
    return http.get<PageResponse<Order>>('/orders', { params });
  },

  getOrderById: (id: string): Promise<Order> => {
    return http.get<Order>(`/orders/${id}`);
  },

  createOrder: (data: OrderCreateRequest): Promise<Order> => {
    return http.post<Order>('/orders', data);
  },

  updateOrder: (id: string, data: OrderUpdateRequest): Promise<Order> => {
    return http.put<Order>(`/orders/${id}`, data);
  },

  deleteOrder: (id: string): Promise<void> => {
    return http.delete<void>(`/orders/${id}`);
  },

  approveOrder: (id: string, remark?: string): Promise<Order> => {
    return http.post<Order>(`/orders/${id}/approve`, { remark });
  },

  rejectOrder: (id: string, remark?: string): Promise<Order> => {
    return http.post<Order>(`/orders/${id}/reject`, { remark });
  },

  deliverOrder: (id: string): Promise<Order> => {
    return http.post<Order>(`/orders/${id}/deliver`);
  },

  cancelOrder: (id: string): Promise<Order> => {
    return http.post<Order>(`/orders/${id}/cancel`);
  },

  getMyOrders: (params?: PageParams & { status?: string }): Promise<PageResponse<Order>> => {
    return http.get<PageResponse<Order>>('/orders/my', { params });
  },
};
