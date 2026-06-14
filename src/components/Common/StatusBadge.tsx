import React from 'react';
import { Tag } from 'antd';
import type { TagProps } from 'antd';
import {
  getOrderStatusText,
  getOrderStatusColor,
  getEmployeeStatusText,
  getEmployeeStatusColor,
  getGiftStatusText,
  getGiftStatusColor,
  getBudgetStatusText,
  getBudgetStatusColor,
} from '@/utils/format';
import type { OrderStatus } from '@/types';

interface StatusBadgeProps {
  type: 'order' | 'employee' | 'gift' | 'budget';
  status: string;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ type, status }) => {
  const getConfig = (): { text: string; color: TagProps['color'] } => {
    switch (type) {
      case 'order':
        return {
          text: getOrderStatusText(status as OrderStatus),
          color: getOrderStatusColor(status as OrderStatus) as TagProps['color'],
        };
      case 'employee':
        return {
          text: getEmployeeStatusText(status as 'active' | 'inactive'),
          color: getEmployeeStatusColor(status as 'active' | 'inactive') as TagProps['color'],
        };
      case 'gift':
        return {
          text: getGiftStatusText(status as 'available' | 'unavailable' | 'out_of_stock'),
          color: getGiftStatusColor(status as 'available' | 'unavailable' | 'out_of_stock') as TagProps['color'],
        };
      case 'budget':
        return {
          text: getBudgetStatusText(status as 'active' | 'inactive'),
          color: getBudgetStatusColor(status as 'active' | 'inactive') as TagProps['color'],
        };
      default:
        return { text: status, color: 'default' };
    }
  };

  const { text, color } = getConfig();

  return (
    <Tag color={color} className="m-0">
      {text}
    </Tag>
  );
};

export default StatusBadge;
