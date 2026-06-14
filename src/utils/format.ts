import dayjs from 'dayjs';
import type { OrderStatus } from '@/types';

export const formatDate = (date: string | Date, format: string = 'YYYY-MM-DD'): string => {
  if (!date) return '-';
  return dayjs(date).format(format);
};

export const formatDateTime = (date: string | Date, format: string = 'YYYY-MM-DD HH:mm:ss'): string => {
  if (!date) return '-';
  return dayjs(date).format(format);
};

export const formatMoney = (amount: number, decimals: number = 2): string => {
  if (amount === null || amount === undefined) return '-';
  return `¥${amount.toFixed(decimals)}`;
};

export const formatPhone = (phone: string): string => {
  if (!phone) return '-';
  return phone.replace(/(\d{3})(\d{4})(\d{4})/, '$1****$3');
};

export const formatEmail = (email: string): string => {
  if (!email) return '-';
  return email;
};

export const getAge = (birthday: string): number => {
  if (!birthday) return 0;
  return dayjs().diff(dayjs(birthday), 'year');
};

export const getDaysUntilBirthday = (birthday: string): number => {
  if (!birthday) return -1;
  const today = dayjs().startOf('day');
  const birthDate = dayjs(birthday);
  let nextBirthday = birthDate.year(today.year());
  if (nextBirthday.isBefore(today)) {
    nextBirthday = nextBirthday.add(1, 'year');
  }
  return nextBirthday.diff(today, 'day');
};

export const getBirthdayThisYear = (birthday: string): string => {
  if (!birthday) return '';
  const today = dayjs();
  const birthDate = dayjs(birthday);
  return birthDate.year(today.year()).format('YYYY-MM-DD');
};

export const getOrderStatusText = (status: OrderStatus): string => {
  const statusMap: Record<OrderStatus, string> = {
    pending: '待审批',
    pending_approval: '待主管审批',
    approved: '已批准',
    rejected: '已拒绝',
    delivered: '已送达',
    cancelled: '已取消',
  };
  return statusMap[status] || status;
};

export const getOrderStatusColor = (status: OrderStatus): string => {
  const colorMap: Record<OrderStatus, string> = {
    pending: 'warning',
    pending_approval: 'orange',
    approved: 'processing',
    rejected: 'error',
    delivered: 'success',
    cancelled: 'default',
  };
  return colorMap[status] || 'default';
};

export const getGiftCategoryName = (category: string): string => {
  const categoryMap: Record<string, string> = {
    digital: '数码电子',
    home: '生活家居',
    food: '食品礼盒',
    experience: '体验服务',
  };
  return categoryMap[category] || category;
};

export const getEmployeeStatusText = (status: 'active' | 'inactive'): string => {
  return status === 'active' ? '在职' : '离职';
};

export const getEmployeeStatusColor = (status: 'active' | 'inactive'): string => {
  return status === 'active' ? 'success' : 'error';
};

export const getGiftStatusText = (status: 'available' | 'unavailable' | 'out_of_stock'): string => {
  const statusMap = {
    available: '可兑换',
    unavailable: '不可用',
    out_of_stock: '已售罄',
  };
  return statusMap[status] || status;
};

export const getGiftStatusColor = (status: 'available' | 'unavailable' | 'out_of_stock'): string => {
  const colorMap = {
    available: 'success',
    unavailable: 'default',
    out_of_stock: 'error',
  };
  return colorMap[status] || 'default';
};

export const getBudgetStatusText = (status: 'active' | 'inactive'): string => {
  return status === 'active' ? '生效中' : '已失效';
};

export const getBudgetStatusColor = (status: 'active' | 'inactive'): string => {
  return status === 'active' ? 'success' : 'default';
};

export const getRoleText = (role: 'admin' | 'manager' | 'employee'): string => {
  const roleMap = {
    admin: '超级管理员',
    manager: '部门经理',
    employee: '普通员工',
  };
  return roleMap[role] || role;
};

export const getGenderText = (gender: 'male' | 'female'): string => {
  return gender === 'male' ? '男' : '女';
};

export const truncateText = (text: string, maxLength: number): string => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength)}...`;
};

export const getInitials = (name: string): string => {
  if (!name) return '';
  return name.charAt(0).toUpperCase();
};
