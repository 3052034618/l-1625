import http from '@/utils/request';
import type {
  Budget,
  BudgetCreateRequest,
  BudgetUpdateRequest,
  PageParams,
  PageResponse,
} from '@/types';

export const budgetApi = {
  getBudgetList: (params?: PageParams & { year?: number; department?: string }): Promise<PageResponse<Budget>> => {
    return http.get<PageResponse<Budget>>('/budgets', { params });
  },

  getBudgetById: (id: string): Promise<Budget> => {
    return http.get<Budget>(`/budgets/${id}`);
  },

  createBudget: (data: BudgetCreateRequest): Promise<Budget> => {
    return http.post<Budget>('/budgets', data);
  },

  updateBudget: (id: string, data: BudgetUpdateRequest): Promise<Budget> => {
    return http.put<Budget>(`/budgets/${id}`, data);
  },

  deleteBudget: (id: string): Promise<void> => {
    return http.delete<void>(`/budgets/${id}`);
  },

  getBudgetByYearAndDepartment: (year: number, department: string): Promise<Budget> => {
    return http.get<Budget>(`/budgets/year/${year}/department/${department}`);
  },

  getBudgetSummary: (year?: number): Promise<{
    totalAmount: number;
    usedAmount: number;
    remainingAmount: number;
    byDepartment: { department: string; total: number; used: number; remaining: number }[];
  }> => {
    return http.get('/budgets/summary', { params: { year } });
  },

  getBudgetYears: (): Promise<number[]> => {
    return http.get<number[]>('/budgets/years');
  },
};
