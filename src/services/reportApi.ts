import http from '@/utils/request';

export interface DashboardStats {
  activeEmployees: number;
  totalDepartments: number;
  totalGifts: number;
  totalOrders: number;
  pendingOrders: number;
  totalOrderAmount: number;
  totalBudget: number;
  totalUsed: number;
  budgetUsageRate: string;
}

export interface DashboardData {
  stats: DashboardStats;
  upcomingBirthdays: any[];
  thisMonthBirthdays: any[];
  recentOrders: any[];
}

export interface OrderSummaryData {
  year: number;
  totalOrders: number;
  totalAmount: number;
  pendingCount: number;
  approvedCount: number;
  rejectedCount: number;
  deliveredCount: number;
  monthlyStats: Record<string, { count: number; amount: number }>;
}

export interface DepartmentOrderData {
  departmentId: string;
  departmentName: string;
  totalCount: number;
  usedBudget: number;
  remainingBudget: number;
  orderCount: number;
}

export interface BudgetOverviewData {
  year: number;
  totalBudget: number;
  totalUsed: number;
  totalRemaining: number;
  usageRate: string;
  departmentBudgets: {
    departmentId: string;
    departmentName: string;
    totalAmount: number;
    usedAmount: number;
    remainingAmount: number;
    usageRate: string;
    perPersonAmount: number;
  }[];
  warnings: any[];
}

export interface GiftUsageData {
  giftId: string;
  giftName: string;
  category: string;
  totalOrders: number;
  totalQuantity: number;
  totalAmount: number;
}

export const reportApi = {
  getDashboard: (): Promise<DashboardData> => {
    return http.get<DashboardData>('/reports/dashboard');
  },

  getOrderSummary: (params?: { year?: number; departmentId?: string }): Promise<OrderSummaryData> => {
    return http.get<OrderSummaryData>('/reports/orders/summary', { params });
  },

  getOrderByDepartment: (params?: { year?: number }): Promise<DepartmentOrderData[]> => {
    return http.get<DepartmentOrderData[]>('/reports/orders/department', { params });
  },

  getBudgetOverview: (params?: { year?: number }): Promise<BudgetOverviewData> => {
    return http.get<BudgetOverviewData>('/reports/budget/overview', { params });
  },

  getGiftUsage: (params?: { year?: number; category?: string }): Promise<GiftUsageData[]> => {
    return http.get<GiftUsageData[]>('/reports/gifts/usage', { params });
  },

  exportOrders: (params?: {
    format?: string;
    year?: number;
    startDate?: string;
    endDate?: string;
    department?: string;
  }): Promise<any> => {
    return http.get('/reports/export/orders', { params });
  },

  getGiftDetails: (params?: {
    department?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<any[]> => {
    return http.get<any[]>('/reports/gifts/details', { params });
  },

  exportGiftDetails: (params?: {
    department?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<any> => {
    return http.get('/reports/export/gift-details', { params });
  },
};
