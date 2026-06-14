import React from 'react';
import { Card, Table, Space, Tag, Button, Input, Select } from 'antd';
import { GiftOutlined, CalendarOutlined, SearchOutlined } from '@ant-design/icons';
import PageHeader from '@/components/Layout/PageHeader';
import { formatDate, getDaysUntilBirthday } from '@/utils/format';
import type { BirthdayRecord } from '@/types';

const { Search } = Input;
const { Option } = Select;

const mockData: BirthdayRecord[] = [
  {
    id: '1',
    employeeId: '1',
    employeeName: '张三',
    department: '技术部',
    birthday: '1990-01-15',
    age: 35,
    birthDateThisYear: '2024-01-15',
    daysUntilBirthday: 15,
    hasOrderedGift: false,
  },
  {
    id: '2',
    employeeId: '2',
    employeeName: '李四',
    department: '市场部',
    birthday: '1988-06-20',
    age: 37,
    birthDateThisYear: '2024-06-20',
    daysUntilBirthday: 0,
    hasOrderedGift: true,
    orderId: 'ORD001',
  },
  {
    id: '3',
    employeeId: '3',
    employeeName: '王五',
    department: '人事部',
    birthday: '1995-03-10',
    age: 30,
    birthDateThisYear: '2024-03-10',
    daysUntilBirthday: 56,
    hasOrderedGift: false,
  },
];

const BirthdayList: React.FC = () => {
  const getBirthdayTag = (days: number, hasOrdered: boolean) => {
    if (days === 0) {
      return <Tag color="red" icon={<GiftOutlined />}>今天生日 🎂</Tag>;
    }
    if (days <= 7) {
      return <Tag color="orange">{days}天后生日</Tag>;
    }
    if (days <= 30) {
      return <Tag color="gold">{days}天后生日</Tag>;
    }
    if (hasOrdered) {
      return <Tag color="green">已选礼品</Tag>;
    }
    return <Tag color="default">{days}天后生日</Tag>;
  };

  const columns = [
    {
      title: '姓名',
      dataIndex: 'employeeName',
      key: 'employeeName',
      render: (text: string, record: BirthdayRecord) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#FF6B35] to-[#FFD700] flex items-center justify-center text-white font-bold">
            {text.charAt(0)}
          </div>
          <div>
            <div className="font-medium text-gray-800">{text}</div>
            <div className="text-sm text-gray-500">{record.department}</div>
          </div>
        </div>
      ),
    },
    {
      title: '出生日期',
      dataIndex: 'birthday',
      key: 'birthday',
      render: (value: string) => formatDate(value),
    },
    {
      title: '年龄',
      dataIndex: 'age',
      key: 'age',
      render: (age: number) => `${age} 岁`,
    },
    {
      title: '今年生日',
      dataIndex: 'birthDateThisYear',
      key: 'birthDateThisYear',
      render: (value: string) => formatDate(value),
    },
    {
      title: '状态',
      key: 'status',
      render: (_: any, record: BirthdayRecord) =>
        getBirthdayTag(record.daysUntilBirthday, record.hasOrderedGift),
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: BirthdayRecord) => (
        <Space>
          {!record.hasOrderedGift && record.daysUntilBirthday <= 30 && (
            <Button
              type="primary"
              size="small"
              className="bg-gradient-to-r from-[#FF6B35] to-[#FF8C5A] border-0"
            >
              选择礼品
            </Button>
          )}
          {record.hasOrderedGift && (
            <Button type="link" size="small">
              查看订单
            </Button>
          )}
          <Button type="link" size="small">
            发送祝福
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="生日管理"
        subTitle="查看和管理员工生日信息"
        extra={
          <Space>
            <Button icon={<CalendarOutlined />}>本月生日</Button>
            <Button icon={<GiftOutlined />}>未选礼品</Button>
          </Space>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card className="shadow-soft border-0 rounded-xl text-center">
          <div className="text-3xl font-bold text-[#FF6B35]">128</div>
          <div className="text-gray-500 text-sm">员工总数</div>
        </Card>
        <Card className="shadow-soft border-0 rounded-xl text-center">
          <div className="text-3xl font-bold text-red-500">1</div>
          <div className="text-gray-500 text-sm">今天生日</div>
        </Card>
        <Card className="shadow-soft border-0 rounded-xl text-center">
          <div className="text-3xl font-bold text-orange-500">8</div>
          <div className="text-gray-500 text-sm">7天内生日</div>
        </Card>
        <Card className="shadow-soft border-0 rounded-xl text-center">
          <div className="text-3xl font-bold text-[#4ECDC4]">24</div>
          <div className="text-gray-500 text-sm">30天内生日</div>
        </Card>
      </div>

      <Card className="shadow-soft border-0 rounded-xl mb-6">
        <div className="flex flex-wrap gap-4 items-center">
          <Search
            placeholder="搜索员工姓名"
            prefix={<SearchOutlined className="text-gray-400" />}
            style={{ width: 240 }}
            allowClear
          />
          <Select placeholder="选择部门" style={{ width: 140 }} allowClear>
            <Option value="tech">技术部</Option>
            <Option value="market">市场部</Option>
            <Option value="hr">人事部</Option>
          </Select>
          <Select placeholder="筛选月份" style={{ width: 120 }} allowClear>
            {Array.from({ length: 12 }, (_, i) => (
              <Option key={i + 1} value={i + 1}>
                {i + 1}月
              </Option>
            ))}
          </Select>
          <Select placeholder="未来天数" style={{ width: 140 }} allowClear>
            <Option value={7}>未来7天</Option>
            <Option value={15}>未来15天</Option>
            <Option value={30}>未来30天</Option>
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

export default BirthdayList;
