import React from 'react';
import { Card, Table, Button, Space, Select, Image } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import PageHeader from '@/components/Layout/PageHeader';
import StatusBadge from '@/components/Common/StatusBadge';
import { formatMoney, formatDateTime } from '@/utils/format';
import type { Order } from '@/types';

const { Option } = Select;

const mockData: Order[] = [
  {
    id: 'ORD001',
    employeeId: '1',
    employeeName: '张三',
    giftId: '1',
    giftName: '高端保温杯套装',
    giftImageUrl: 'https://picsum.photos/200/200?random=1',
    giftPrice: 299,
    quantity: 1,
    totalAmount: 299,
    status: 'delivered',
    approvedBy: '管理员',
    approvedAt: '2024-01-02 14:30:00',
    deliveredAt: '2024-01-05 15:00:00',
    createdAt: '2024-01-01 10:00:00',
    updatedAt: '2024-01-05 15:00:00',
  },
  {
    id: 'ORD004',
    employeeId: '1',
    employeeName: '张三',
    giftId: '2',
    giftName: '品牌蓝牙耳机',
    giftImageUrl: 'https://picsum.photos/200/200?random=2',
    giftPrice: 599,
    quantity: 1,
    totalAmount: 599,
    status: 'pending',
    createdAt: '2024-06-10 10:00:00',
    updatedAt: '2024-06-10 10:00:00',
  },
];

const MyOrders: React.FC = () => {
  const columns = [
    {
      title: '订单号',
      dataIndex: 'id',
      key: 'id',
      render: (text: string) => <span className="font-mono text-gray-800">{text}</span>,
    },
    {
      title: '礼品',
      key: 'gift',
      render: (_: any, record: Order) => (
        <div className="flex items-center gap-3">
          <Image
            width={50}
            height={50}
            src={record.giftImageUrl}
            className="rounded-lg object-cover"
          />
          <div>
            <div className="font-medium text-gray-800">{record.giftName}</div>
            <div className="text-sm text-gray-500">
              {formatMoney(record.giftPrice)} x{record.quantity}
            </div>
          </div>
        </div>
      ),
    },
    {
      title: '总金额',
      dataIndex: 'totalAmount',
      key: 'totalAmount',
      render: (value: number) => formatMoney(value),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => <StatusBadge type="order" status={status} />,
    },
    {
      title: '申请时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (value: string) => formatDateTime(value),
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: Order) => (
        <Space>
          {record.status === 'pending' && (
            <Button type="link" size="small" danger>
              取消
            </Button>
          )}
          <Button type="link" size="small">
            详情
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="我的订单"
        subTitle="查看我的生日礼品订单"
        extra={
          <Button
            type="primary"
            icon={<PlusOutlined />}
            className="bg-gradient-to-r from-[#FF6B35] to-[#FF8C5A] border-0"
          >
            选择礼品
          </Button>
        }
      />

      <Card className="shadow-soft border-0 rounded-xl mb-6">
        <div className="flex flex-wrap gap-4 items-center">
          <Select placeholder="订单状态" style={{ width: 140 }} allowClear defaultValue={undefined}>
            <Option value="pending">待审批</Option>
            <Option value="approved">已批准</Option>
            <Option value="rejected">已拒绝</Option>
            <Option value="delivered">已送达</Option>
            <Option value="cancelled">已取消</Option>
          </Select>
        </div>
      </Card>

      <Card className="shadow-soft border-0 rounded-xl">
        <Table
          columns={columns}
          dataSource={mockData}
          rowKey="id"
          pagination={{
            total: mockData.length,
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条记录`,
          }}
        />
      </Card>
    </div>
  );
};

export default MyOrders;
