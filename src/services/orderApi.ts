import http from '@/utils/request';
import type {
  Order,
  OrderCreateRequest,
  OrderCheckResult,
  PageParams,
  PageResponse,
} from '@/types';

export interface OrderListParams extends PageParams {
  status?: string;
  employeeId?: string;
  employeeName?: string;
  orderNo?: string;
  startDate?: string;
  endDate?: string;
  keyword?: string;
}

export const orderApi = {
  getList: (params?: OrderListParams): Promise<PageResponse<Order>> => {
    return http.get<PageResponse<Order>>('/orders', { params });
  },

  getMyOrders: (params?: PageParams & { status?: string }): Promise<PageResponse<Order>> => {
    return http.get<PageResponse<Order>>('/orders/my', { params });
  },

  getDetail: (id: string): Promise<Order> => {
    return http.get<Order>(`/orders/${id}`);
  },

  check: (data: OrderCreateRequest): Promise<OrderCheckResult> => {
    return http.post<OrderCheckResult>('/orders/check', data);
  },

  create: (data: OrderCreateRequest): Promise<Order> => {
    return http.post<Order>('/orders', data);
  },

  approve: (id: string, remark?: string): Promise<Order> => {
    return http.put<Order>(`/orders/${id}/status`, { status: 'approved', remark });
  },

  reject: (id: string, rejectedReason: string): Promise<Order> => {
    return http.put<Order>(`/orders/${id}/status`, { status: 'rejected', rejectedReason });
  },

  cancel: (id: string): Promise<Order> => {
    return http.put<Order>(`/orders/${id}/cancel`);
  },

  markDelivered: (id: string): Promise<Order> => {
    return http.put<Order>(`/orders/${id}/status`, { status: 'delivered' });
  },

  export: (params?: { format?: string; year?: number; startDate?: string; endDate?: string; ids?: string[] }): Promise<any> => {
    return http.get('/reports/export/orders', { params });
  },
};
