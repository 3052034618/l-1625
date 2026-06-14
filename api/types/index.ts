export interface ApiResponse<T = unknown> {
  code: number
  message: string
  data: T
}

export type Role = 'admin' | 'manager' | 'employee'

export interface User {
  id: string
  username: string
  email: string
  role: Role
  employeeId: string
}

export interface Department {
  id: string
  name: string
  description?: string
  managerId?: string
  employeeCount: number
}

export interface Employee {
  id: string
  name: string
  employeeNo: string
  departmentId: string
  departmentName: string
  position: string
  email: string
  phone: string
  birthday: string
  hireDate: string
  gender: 'male' | 'female'
  avatar?: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export type GiftCategory = 'digital' | 'home' | 'food' | 'experience'

export interface Gift {
  id: string
  name: string
  category: GiftCategory
  description: string
  price: number
  stock: number
  imageUrl: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export type OrderStatus = 'pending' | 'pending_approval' | 'approved' | 'rejected' | 'delivered' | 'cancelled'

export interface GiftDetailRecord {
  id: string
  orderNo: string
  employeeId: string
  employeeName: string
  departmentId: string
  departmentName: string
  giftId: string
  giftName: string
  giftCategory: string
  giftPrice: number
  quantity: number
  totalAmount: number
  status: OrderStatus
  createdAt: string
  approvedAt?: string
}

export interface Order {
  id: string
  orderNo: string
  employeeId: string
  employeeName: string
  departmentId: string
  departmentName: string
  giftId: string
  giftName: string
  giftImage: string
  giftPrice: number
  quantity: number
  totalAmount: number
  status: OrderStatus
  birthdayYear: number
  applicantId: string
  approverId?: string
  approvedAt?: string
  rejectedReason?: string
  deliveryAddress?: string
  contactPhone?: string
  remark?: string
  createdAt: string
  updatedAt: string
}

export interface Budget {
  id: string
  departmentId: string
  departmentName: string
  year: number
  totalAmount: number
  usedAmount: number
  remainingAmount: number
  perPersonAmount: number
  createdAt: string
  updatedAt: string
}

export interface Notification {
  id: string
  type: 'email' | 'sms' | 'wechat'
  title: string
  content: string
  recipientId: string
  recipientName: string
  isRead: boolean
  createdAt: string
}

export interface BirthdayReminder {
  employeeId: string
  employeeName: string
  departmentName: string
  birthday: string
  daysUntil: number
  age: number
}

export interface MonthlyReport {
  month: number
  count: number
  employees: Employee[]
}

export interface DepartmentReport {
  departmentId: string
  departmentName: string
  totalCount: number
  usedBudget: number
  remainingBudget: number
  orderCount: number
}

export interface GiftUsageReport {
  giftId: string
  giftName: string
  category: GiftCategory
  totalOrders: number
  totalQuantity: number
  totalAmount: number
}

export interface LoginRequest {
  username: string
  password: string
}

export interface LoginResponse {
  token: string
  user: User
}

export interface PaginationParams {
  page: number
  pageSize: number
}

export interface PaginatedResponse<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export interface CreateEmployeeRequest {
  name: string
  employeeNo: string
  departmentId: string
  position: string
  email: string
  phone: string
  birthday: string
  hireDate: string
  gender: 'male' | 'female'
}

export interface UpdateEmployeeRequest {
  name?: string
  departmentId?: string
  position?: string
  email?: string
  phone?: string
  birthday?: string
  hireDate?: string
  gender?: 'male' | 'female'
  isActive?: boolean
}

export interface CreateGiftRequest {
  name: string
  category: GiftCategory
  description: string
  price: number
  stock: number
  imageUrl: string
}

export interface UpdateGiftRequest {
  name?: string
  category?: GiftCategory
  description?: string
  price?: number
  stock?: number
  imageUrl?: string
  isActive?: boolean
}

export interface CreateOrderRequest {
  employeeId: string
  giftId: string
  quantity: number
  deliveryAddress?: string
  contactPhone?: string
  remark?: string
}

export interface UpdateOrderStatusRequest {
  status: OrderStatus
  rejectedReason?: string
}

export interface CreateBudgetRequest {
  departmentId: string
  year: number
  totalAmount: number
  perPersonAmount: number
}

export interface UpdateBudgetRequest {
  totalAmount?: number
  perPersonAmount?: number
}
