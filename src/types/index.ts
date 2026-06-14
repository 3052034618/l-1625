export type UserRole = 'admin' | 'manager' | 'employee';

export interface User {
  id: string;
  username: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  employeeId: string;
  avatar?: string;
  department: string;
  position: string;
  birthday: string;
  createdAt: string;
  updatedAt: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface Employee {
  id: string;
  name: string;
  email: string;
  phone: string;
  department: string;
  position: string;
  birthday: string;
  gender: 'male' | 'female';
  avatar?: string;
  status: 'active' | 'inactive';
  createdAt: string;
  updatedAt: string;
}

export interface EmployeeCreateRequest {
  name: string;
  email: string;
  phone: string;
  department: string;
  position: string;
  birthday: string;
  gender: 'male' | 'female';
  password: string;
}

export interface EmployeeUpdateRequest {
  name?: string;
  email?: string;
  phone?: string;
  department?: string;
  position?: string;
  birthday?: string;
  gender?: 'male' | 'female';
  status?: 'active' | 'inactive';
}

export type GiftCategory = 'digital' | 'home' | 'food' | 'experience';

export interface Gift {
  id: string;
  name: string;
  description: string;
  category: GiftCategory | string;
  price: number;
  stock: number;
  imageUrl: string;
  isActive: boolean;
  status?: 'available' | 'unavailable' | 'out_of_stock';
  createdAt: string;
  updatedAt: string;
}

export interface GiftCreateRequest {
  name: string;
  description: string;
  category: string;
  price: number;
  stock: number;
  imageUrl: string;
}

export interface GiftUpdateRequest {
  name?: string;
  description?: string;
  category?: string;
  price?: number;
  stock?: number;
  imageUrl?: string;
  status?: 'available' | 'unavailable' | 'out_of_stock';
}

export type OrderStatus = 'pending' | 'pending_approval' | 'approved' | 'rejected' | 'delivered' | 'cancelled';

export interface Order {
  id: string;
  orderNo?: string;
  employeeId: string;
  employeeName: string;
  departmentId?: string;
  departmentName?: string;
  giftId: string;
  giftName: string;
  giftImage?: string;
  giftImageUrl?: string;
  giftPrice: number;
  quantity: number;
  totalAmount: number;
  status: OrderStatus;
  birthdayYear?: number;
  applicantId?: string;
  approverId?: string;
  approvedBy?: string;
  approvedAt?: string;
  rejectedReason?: string;
  deliveredAt?: string;
  remark?: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderCreateRequest {
  employeeId: string;
  giftId: string;
  quantity: number;
  deliveryAddress?: string;
  contactPhone?: string;
  remark?: string;
}

export interface OrderCheckResult {
  canCreate: boolean;
  reason?: string;
  needApproval: boolean;
  stockSufficient: boolean;
  budgetSufficient: boolean;
  budgetExceeded?: boolean;
  totalAmount?: number;
  remainingBudget?: number;
}

export interface OrderUpdateRequest {
  status: OrderStatus;
  remark?: string;
}

export interface Budget {
  id: string;
  year: number;
  department: string;
  totalAmount: number;
  usedAmount: number;
  remainingAmount: number;
  status: 'active' | 'inactive';
  createdAt: string;
  updatedAt: string;
}

export interface BudgetCreateRequest {
  year: number;
  department: string;
  totalAmount: number;
}

export interface BudgetUpdateRequest {
  totalAmount?: number;
  status?: 'active' | 'inactive';
}

export interface BirthdayRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  birthday: string;
  age: number;
  birthDateThisYear: string;
  daysUntilBirthday: number;
  hasOrderedGift: boolean;
  orderId?: string;
}

export interface ReportData {
  totalEmployees: number;
  totalGifts: number;
  totalOrders: number;
  totalBudget: number;
  usedBudget: number;
  remainingBudget: number;
  pendingOrders: number;
  upcomingBirthdays: number;
  ordersByMonth: {
    month: string;
    count: number;
    amount: number;
  }[];
  ordersByDepartment: {
    department: string;
    count: number;
    amount: number;
  }[];
  giftsByCategory: {
    category: string;
    count: number;
  }[];
  budgetUsage: {
    department: string;
    total: number;
    used: number;
    remaining: number;
  }[];
}

export interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

export interface PageParams {
  page: number;
  pageSize: number;
}

export interface PageResponse<T> {
  list: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface MenuItem {
  key: string;
  label: string;
  icon?: string;
  path?: string;
  children?: MenuItem[];
  roles?: UserRole[];
}
