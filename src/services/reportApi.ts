import http from '@/utils/request';
import type { ReportData } from '@/types';

export const reportApi = {
  getDashboardData: (): Promise<ReportData> => {
    return http.get<ReportData>('/reports/dashboard');
  },

  getOrderReport: (params?: {
    startDate?: string;
    endDate?: string;
    department?: string;
  }): Promise<{
    totalOrders: number;
    totalAmount: number;
    pendingOrders: number;
    approvedOrders: number;
    rejectedOrders: number;
    deliveredOrders: number;
    byMonth: { month: string; count: number; amount: number }[];
    byDepartment: { department: string; count: number; amount: number }[];
  }> => {
    return http.get('/reports/orders', { params });
  },

  getBirthdayReport: (params?: {
    year?: number;
    department?: string;
  }): Promise<{
    totalEmployees: number;
    upcomingBirthdays: number;
    byMonth: { month: number; count: number }[];
    byDepartment: { department: string; count: number }[];
  }> => {
    return http.get('/reports/birthdays', { params });
  },

  getBudgetReport: (params?: { year?: number }): Promise<{
    totalBudget: number;
    usedBudget: number;
    remainingBudget: number;
    usageRate: number;
    byDepartment: { department: string; total: number; used: number; remaining: number; usageRate: number }[];
  }> => {
    return http.get('/reports/budgets', { params });
  },

  exportOrderReport: (params?: {
    startDate?: string;
    endDate?: string;
    department?: string;
    format?: 'excel' | 'pdf';
  }): Promise<Blob> => {
    return http.get('/reports/orders/export', { params });
  },

  exportBirthdayReport: (params?: {
    year?: number;
    department?: string;
    format?: 'excel' | 'pdf';
  }): Promise<Blob> => {
    return http.get('/reports/birthdays/export', { params });
  },
};
