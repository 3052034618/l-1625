import type {
  Employee,
  BirthdayReminder,
  PaginatedResponse,
} from '../types/index.js'

export function generateId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

export function generateOrderNo(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const random = Math.floor(Math.random() * 1000)
    .toString()
    .padStart(3, '0')
  return `ORD${year}${month}${random}`
}

export function generateEmployeeNo(): string {
  const year = new Date().getFullYear()
  const random = Math.floor(Math.random() * 10000)
    .toString()
    .padStart(4, '0')
  return `EMP${year}${random}`
}

export function getDaysUntilBirthday(birthday: string): number {
  const today = new Date()
  const birthDate = new Date(birthday)

  let nextBirthday = new Date(
    today.getFullYear(),
    birthDate.getMonth(),
    birthDate.getDate(),
  )

  if (nextBirthday < today) {
    nextBirthday = new Date(
      today.getFullYear() + 1,
      birthDate.getMonth(),
      birthDate.getDate(),
    )
  }

  const diffTime = nextBirthday.getTime() - today.getTime()
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

  return diffDays
}

export function getAge(birthday: string): number {
  const today = new Date()
  const birthDate = new Date(birthday)
  let age = today.getFullYear() - birthDate.getFullYear()
  const monthDiff = today.getMonth() - birthDate.getMonth()

  if (
    monthDiff < 0 ||
    (monthDiff === 0 && today.getDate() < birthDate.getDate())
  ) {
    age--
  }

  return age
}

export function getBirthdayReminders(
  employees: Employee[],
  daysAhead: number = 30,
): BirthdayReminder[] {
  const reminders: BirthdayReminder[] = []

  for (const employee of employees) {
    if (!employee.isActive) continue

    const daysUntil = getDaysUntilBirthday(employee.birthday)

    if (daysUntil <= daysAhead) {
      reminders.push({
        employeeId: employee.id,
        employeeName: employee.name,
        departmentName: employee.departmentName,
        birthday: employee.birthday,
        daysUntil,
        age: getAge(employee.birthday) + (daysUntil === 0 ? 1 : 0),
      })
    }
  }

  return reminders.sort((a, b) => a.daysUntil - b.daysUntil)
}

export function paginate<T>(
  list: T[],
  page: number,
  pageSize: number,
): PaginatedResponse<T> {
  const total = list.length
  const totalPages = Math.ceil(total / pageSize)
  const start = (page - 1) * pageSize
  const end = start + pageSize
  const paginatedList = list.slice(start, end)

  return {
    list: paginatedList,
    total,
    page,
    pageSize,
    totalPages,
  }
}

export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function formatDateTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  const hours = String(d.getHours()).padStart(2, '0')
  const minutes = String(d.getMinutes()).padStart(2, '0')
  const seconds = String(d.getSeconds()).padStart(2, '0')
  return `${formatDate(d)} ${hours}:${minutes}:${seconds}`
}

export function getMonthName(month: number): string {
  const months = [
    '一月',
    '二月',
    '三月',
    '四月',
    '五月',
    '六月',
    '七月',
    '八月',
    '九月',
    '十月',
    '十一月',
    '十二月',
  ]
  return months[month - 1] || ''
}

export function getCategoryName(category: string): string {
  const categoryMap: Record<string, string> = {
    digital: '数码电子',
    home: '生活家居',
    food: '食品礼盒',
    experience: '体验服务',
  }
  return categoryMap[category] || category
}

export function getStatusName(status: string): string {
  const statusMap: Record<string, string> = {
    pending: '待审批',
    pending_approval: '待主管审批',
    approved: '已通过',
    rejected: '已拒绝',
    delivered: '已送达',
    cancelled: '已取消',
  }
  return statusMap[status] || status
}

export function findAlternativeGifts<T extends { id: string; category: string; price: number; stock: number; isActive: boolean }>(
  gifts: T[],
  giftId: string,
  category: string,
  price: number,
  priceRange: number = 50,
): T[] {
  return gifts.filter(
    (g) =>
      g.id !== giftId &&
      g.category === category &&
      g.isActive &&
      g.stock > 0 &&
      Math.abs(g.price - price) <= priceRange,
  ).sort((a, b) => Math.abs(a.price - price) - Math.abs(b.price - price))
}

export function getRoleName(role: string): string {
  const roleMap: Record<string, string> = {
    admin: '管理员',
    hr: '人事',
    employee: '员工',
  }
  return roleMap[role] || role
}

export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export function validatePhone(phone: string): boolean {
  const phoneRegex = /^1[3-9]\d{9}$/
  return phoneRegex.test(phone)
}

export function validateDate(date: string): boolean {
  const d = new Date(date)
  return d instanceof Date && !isNaN(d.getTime())
}

export function successResponse<T>(
  data: T,
  message: string = '操作成功',
): { code: number; message: string; data: T } {
  return {
    code: 200,
    message,
    data,
  }
}

export function errorResponse(
  message: string,
  code: number = 400,
): { code: number; message: string; data: null } {
  return {
    code,
    message,
    data: null,
  }
}
