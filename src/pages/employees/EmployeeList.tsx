import React from 'react';
import { Card, Table, Button, Space, Input, Select } from 'antd';
import { PlusOutlined, SearchOutlined, ImportOutlined } from '@ant-design/icons';
import PageHeader from '@/components/Layout/PageHeader';
import StatusBadge from '@/components/Common/StatusBadge';
import { formatDate, formatPhone } from '@/utils/format';
import type { Employee } from '@/types';

const { Search } = Input;
const { Option } = Select;

const mockData: Employee[] = [
  {
    id: '1',
    name: '张三',
    email: 'zhangsan@example.com',
    phone: '13800138001',
    department: '技术部',
    position: '高级工程师',
    birthday: '1990-01-15',
    gender: 'male',
    status: 'active',
    createdAt: '2023-01-01',
    updatedAt: '2023-01-01',
  },
  {
    id: '2',
    name: '李四',
    email: 'lisi@example.com',
    phone: '13800138002',
    department: '市场部',
    position: '市场经理',
    birthday: '1988-06-20',
    gender: 'female',
    status: 'active',
    createdAt: '2023-02-01',
    updatedAt: '2023-02-01',
  },
  {
    id: '3',
    name: '王五',
    email: 'wangwu@example.com',
    phone: '13800138003',
    department: '人事部',
    position: 'HR专员',
    birthday: '1995-03-10',
    gender: 'female',
    status: 'active',
    createdAt: '2023-03-01',
    updatedAt: '2023-03-01',
  },
];

const EmployeeList: React.FC = () => {
  const columns = [
    {
      title: '姓名',
      dataIndex: 'name',
      key: 'name',
      render: (text: string) => <span className="font-medium text-gray-800">{text}</span>,
    },
    {
      title: '部门',
      dataIndex: 'department',
      key: 'department',
    },
    {
      title: '职位',
      dataIndex: 'position',
      key: 'position',
    },
    {
      title: '邮箱',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: '电话',
      dataIndex: 'phone',
      key: 'phone',
      render: (value: string) => formatPhone(value),
    },
    {
      title: '生日',
      dataIndex: 'birthday',
      key: 'birthday',
      render: (value: string) => formatDate(value),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => <StatusBadge type="employee" status={status} />,
    },
    {
      title: '操作',
      key: 'action',
      render: () => (
        <Space>
          <Button type="link" size="small">
            编辑
          </Button>
          <Button type="link" size="small" danger>
            删除
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="员工管理"
        subTitle="管理所有员工信息"
        extra={
          <Space>
            <Button icon={<ImportOutlined />}>导入</Button>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              className="bg-gradient-to-r from-[#FF6B35] to-[#FF8C5A] border-0"
            >
              添加员工
            </Button>
          </Space>
        }
      />

      <Card className="shadow-soft border-0 rounded-xl mb-6">
        <div className="flex flex-wrap gap-4 items-center">
          <Search
            placeholder="搜索员工姓名、邮箱"
            prefix={<SearchOutlined className="text-gray-400" />}
            style={{ width: 280 }}
            allowClear
          />
          <Select placeholder="选择部门" style={{ width: 160 }} allowClear>
            <Option value="tech">技术部</Option>
            <Option value="market">市场部</Option>
            <Option value="hr">人事部</Option>
            <Option value="finance">财务部</Option>
          </Select>
          <Select placeholder="选择状态" style={{ width: 120 }} allowClear>
            <Option value="active">在职</Option>
            <Option value="inactive">离职</Option>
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

export default EmployeeList;
