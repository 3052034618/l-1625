import http from '@/utils/request';
import type {
  Employee,
  EmployeeCreateRequest,
  EmployeeUpdateRequest,
  PageParams,
  PageResponse,
  BirthdayRecord,
} from '@/types';

export const employeeApi = {
  getEmployeeList: (params?: PageParams & { keyword?: string; department?: string; status?: string }): Promise<PageResponse<Employee>> => {
    return http.get<PageResponse<Employee>>('/employees', { params });
  },

  getEmployeeById: (id: string): Promise<Employee> => {
    return http.get<Employee>(`/employees/${id}`);
  },

  createEmployee: (data: EmployeeCreateRequest): Promise<Employee> => {
    return http.post<Employee>('/employees', data);
  },

  updateEmployee: (id: string, data: EmployeeUpdateRequest): Promise<Employee> => {
    return http.put<Employee>(`/employees/${id}`, data);
  },

  deleteEmployee: (id: string): Promise<void> => {
    return http.delete<void>(`/employees/${id}`);
  },

  getBirthdayList: (params?: {
    days?: number;
    department?: string;
    month?: number;
  }): Promise<BirthdayRecord[]> => {
    return http.get<BirthdayRecord[]>('/employees/birthdays', { params });
  },

  getMonthBirthdays: (month?: number): Promise<BirthdayRecord[]> => {
    return http.get<BirthdayRecord[]>('/employees/birthdays/month', { params: { month } });
  },

  getUpcomingBirthdays: (days: number = 30): Promise<BirthdayRecord[]> => {
    return http.get<BirthdayRecord[]>('/employees/birthday/upcoming', { params: { days } });
  },

  importEmployees: (file: File): Promise<{ success: number; failed: number; total: number }> => {
    return http.upload<{ success: number; failed: number; total: number }>('/employees/import', file);
  },

  getDepartments: (): Promise<string[]> => {
    return http.get<string[]>('/employees/departments');
  },
};
