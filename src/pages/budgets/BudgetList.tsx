import React from 'react';
import { Card, Table, Button, Space, Select, Progress } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import PageHeader from '@/components/Layout/PageHeader';
import StatusBadge from '@/components/Common/StatusBadge';
import { formatMoney } from '@/utils/format';
import type { Budget } from '@/types';

const { Option } = Select;

const mockData: Budget[] = [
  {
    id: '1',
    year: 2024,
    department: '技术部',
    totalAmount: 50000,
    usedAmount: 35000,
    remainingAmount: 15000,
    status: 'active',
    createdAt: '2024-01-01',
    updatedAt: '2024-01-01',
  },
  {
    id: '2',
    year: 2024,
    department: '市场部',
    totalAmount: 30000,
    usedAmount: 18000,
    remainingAmount: 12000,
    status: 'active',
    createdAt: '2024-01-01',
    updatedAt: '2024-01-01',
  },
  {
    id: '3',
    year: 2024,
    department: '人事部',
    totalAmount: 20000,
    usedAmount: 8000,
    remainingAmount: 12000,
    status: 'active',
    createdAt: '2024-01-01',
    updatedAt: '2024-01-01',
  },
];

const BudgetList: React.FC = () => {
  const columns = [
    {
      title: '年度',
      dataIndex: 'year',
      key: 'year',
      width: 100,
    },
    {
      title: '部门',
      dataIndex: 'department',
      key: 'department',
      width: 120,
    },
    {
      title: '预算总额',
      dataIndex: 'totalAmount',
      key: 'totalAmount',
      width: 120,
      render: (value: number) => formatMoney(value),
    },
    {
      title: '已使用',
      dataIndex: 'usedAmount',
      key: 'usedAmount',
      width: 120,
      render: (value: number) => formatMoney(value),
    },
    {
      title: '剩余',
      dataIndex: 'remainingAmount',
      key: 'remainingAmount',
      width: 120,
      render: (value: number) => (
        <span className="text-green-600 font-medium">{formatMoney(value)}</span>
      ),
    },
    {
      title: '使用率',
      key: 'usage',
      width: 200,
      render: (_: any, record: Budget) => {
        const percent = Math.round((record.usedAmount / record.totalAmount) * 100);
        const color = percent > 90 ? '#FF6B6B' : percent > 70 ? '#FFD700' : '#4ECDC4';
        return (
          <Progress
            percent={percent}
            strokeColor={color}
            size="small"
            format={(p) => `${p}%`}
          />
        );
      },
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => <StatusBadge type="budget" status={status} />,
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      render: () => (
        <Space>
          <Button type="link" size="small">
            编辑
          </Button>
          <Button type="link" size="small">
            明细
          </Button>
          <Button type="link" size="small" danger>
            删除
          </Button>
        </Space>
      ),
    },
  ];

  const totalBudget = mockData.reduce((sum, item) => sum + item.totalAmount, 0);
  const totalUsed = mockData.reduce((sum, item) => sum + item.usedAmount, 0);
  const totalRemaining = totalBudget - totalUsed;

  return (
    <div>
      <PageHeader
        title="预算管理"
        subTitle="管理各部门年度生日礼品预算"
        extra={
          <Button
            type="primary"
            icon={<PlusOutlined />}
            className="bg-gradient-to-r from-[#FF6B35] to-[#FF8C5A] border-0"
          >
            新增预算
          </Button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card className="shadow-soft border-0 rounded-xl">
          <div className="text-sm text-gray-500 mb-1">年度总预算</div>
          <div className="text-2xl font-bold text-[#FF6B35]">{formatMoney(totalBudget)}</div>
        </Card>
        <Card className="shadow-soft border-0 rounded-xl">
          <div className="text-sm text-gray-500 mb-1">已使用</div>
          <div className="text-2xl font-bold text-[#FFD700]">{formatMoney(totalUsed)}</div>
        </Card>
        <Card className="shadow-soft border-0 rounded-xl">
          <div className="text-sm text-gray-500 mb-1">剩余预算</div>
          <div className="text-2xl font-bold text-[#4ECDC4]">{formatMoney(totalRemaining)}</div>
        </Card>
      </div>

      <Card className="shadow-soft border-0 rounded-xl mb-6">
        <div className="flex flex-wrap gap-4 items-center">
          <Select placeholder="选择年份" style={{ width: 140 }} defaultValue={2024}>
            <Option value={2024}>2024年</Option>
            <Option value={2023}>2023年</Option>
            <Option value={2022}>2022年</Option>
          </Select>
          <Select placeholder="选择部门" style={{ width: 140 }} allowClear>
            <Option value="tech">技术部</Option>
            <Option value="market">市场部</Option>
            <Option value="hr">人事部</Option>
          </Select>
          <Select placeholder="选择状态" style={{ width: 120 }} allowClear>
            <Option value="active">生效中</Option>
            <Option value="inactive">已失效</Option>
          </Select>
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

export default BudgetList;
