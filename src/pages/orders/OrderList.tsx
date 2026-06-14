import React from 'react';
import { Card, Table, Button, Space, Input, Select, Image } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import PageHeader from '@/components/Layout/PageHeader';
import StatusBadge from '@/components/Common/StatusBadge';
import { formatMoney, formatDateTime } from '@/utils/format';
import type { Order } from '@/types';

const { Search } = Input;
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
    status: 'pending',
    createdAt: '2024-01-01 10:00:00',
    updatedAt: '2024-01-01 10:00:00',
  },
  {
    id: 'ORD002',
    employeeId: '2',
    employeeName: '李四',
    giftId: '2',
    giftName: '品牌蓝牙耳机',
    giftImageUrl: 'https://picsum.photos/200/200?random=2',
    giftPrice: 599,
    quantity: 1,
    totalAmount: 599,
    status: 'approved',
    approvedBy: '管理员',
    approvedAt: '2024-01-02 14:30:00',
    createdAt: '2024-01-02 09:00:00',
    updatedAt: '2024-01-02 14:30:00',
  },
  {
    id: 'ORD003',
    employeeId: '3',
    employeeName: '王五',
    giftId: '3',
    giftName: '精品茶具套装',
    giftImageUrl: 'https://picsum.photos/200/200?random=3',
    giftPrice: 888,
    quantity: 1,
    totalAmount: 888,
    status: 'delivered',
    approvedBy: '管理员',
    approvedAt: '2024-01-03 10:00:00',
    deliveredAt: '2024-01-05 15:00:00',
    createdAt: '2024-01-03 08:00:00',
    updatedAt: '2024-01-05 15:00:00',
  },
];

const OrderList: React.FC = () => {
  const columns = [
    {
      title: '订单号',
      dataIndex: 'id',
      key: 'id',
      width: 120,
      render: (text: string) => <span className="font-mono text-gray-800">{text}</span>,
    },
    {
      title: '申领人',
      dataIndex: 'employeeName',
      key: 'employeeName',
      width: 100,
    },
    {
      title: '礼品',
      key: 'gift',
      width: 200,
      render: (_: any, record: Order) => (
        <div className="flex items-center gap-3">
          <Image
            width={40}
            height={40}
            src={record.giftImageUrl}
            className="rounded-lg object-cover"
          />
          <div>
            <div className="font-medium text-gray-800">{record.giftName}</div>
            <div className="text-sm text-gray-500">x{record.quantity}</div>
          </div>
        </div>
      ),
    },
    {
      title: '金额',
      dataIndex: 'totalAmount',
      key: 'totalAmount',
      width: 100,
      render: (value: number) => formatMoney(value),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => <StatusBadge type="order" status={status} />,
    },
    {
      title: '申请时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 160,
      render: (value: string) => formatDateTime(value),
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      render: (_: any, record: Order) => (
        <Space>
          {record.status === 'pending' && (
            <>
              <Button type="primary" size="small" className="bg-green-500 border-0">
                批准
              </Button>
              <Button size="small" danger>
                拒绝
              </Button>
            </>
          )}
          {record.status === 'approved' && (
            <Button
              type="primary"
              size="small"
              className="bg-[#4ECDC4] border-0"
            >
              标记送达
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
      <PageHeader title="订单管理" subTitle="管理所有礼品订单" />

      <Card className="shadow-soft border-0 rounded-xl mb-6">
        <div className="flex flex-wrap gap-4 items-center">
          <Search
            placeholder="搜索订单号、员工姓名"
            prefix={<SearchOutlined className="text-gray-400" />}
            style={{ width: 240 }}
            allowClear
          />
          <Select placeholder="订单状态" style={{ width: 140 }} allowClear>
            <Option value="pending">待审批</Option>
            <Option value="approved">已批准</Option>
            <Option value="rejected">已拒绝</Option>
            <Option value="delivered">已送达</Option>
            <Option value="cancelled">已取消</Option>
          </Select>
          <Input type="date" style={{ width: 160 }} placeholder="开始日期" />
          <Input type="date" style={{ width: 160 }} placeholder="结束日期" />
          <Button type="primary" className="bg-[#FF6B35] border-0">
            查询
          </Button>
          <Button>重置</Button>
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

export default OrderList;
