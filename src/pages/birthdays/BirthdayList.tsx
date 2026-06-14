import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Table, Space, Tag, Button, Input, Select, Spin, message } from 'antd';
import { GiftOutlined, CalendarOutlined, SearchOutlined } from '@ant-design/icons';
import PageHeader from '@/components/Layout/PageHeader';
import GiftSelectModal from '@/components/GiftSelectModal';
import { employeeApi } from '@/services/employeeApi';
import { formatDate } from '@/utils/format';
import type { BirthdayRecord } from '@/types';

const { Search } = Input;
const { Option } = Select;

const BirthdayList: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<BirthdayRecord[]>([]);
  const [filteredData, setFilteredData] = useState<BirthdayRecord[]>([]);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedMonth, setSelectedMonth] = useState<number | undefined>();
  const [selectedDepartment, setSelectedDepartment] = useState<string | undefined>();
  const [giftModalVisible, setGiftModalVisible] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<BirthdayRecord | null>(null);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });

  useEffect(() => {
    const currentMonth = new Date().getMonth() + 1;
    setSelectedMonth(currentMonth);
    fetchBirthdays(currentMonth);
  }, []);

  const applyFilters = useCallback(() => {
    let result = [...data];

    if (searchKeyword) {
      const keyword = searchKeyword.toLowerCase();
      result = result.filter(
        (item) => item.employeeName.toLowerCase().includes(keyword),
      );
    }

    if (selectedDepartment) {
      result = result.filter((item) => item.department === selectedDepartment);
    }

    setFilteredData(result);
    setPagination((prev) => ({ ...prev, total: result.length, current: 1 }));
  }, [data, searchKeyword, selectedDepartment]);

  useEffect(() => {
    applyFilters();
  }, [applyFilters]);

  const fetchBirthdays = async (month?: number) => {
    setLoading(true);
    try {
      const result = await employeeApi.getMonthBirthdays(month);
      setData(result);
      setFilteredData(result);
      setPagination((prev) => ({ ...prev, total: result.length }));
    } catch {
      message.error('获取生日列表失败');
    } finally {
      setLoading(false);
    }
  };

  const getDepartments = (): string[] => {
    const depts = new Set(data.map((item) => item.department));
    return Array.from(depts);
  };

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

  const handleSelectGift = (record: BirthdayRecord) => {
    setSelectedEmployee(record);
    setGiftModalVisible(true);
  };

  const handleViewOrders = () => {
    navigate('/my-orders');
  };

  const handleSearch = (value: string) => {
    setSearchKeyword(value);
  };

  const handleMonthChange = (value: number | undefined) => {
    setSelectedMonth(value);
    fetchBirthdays(value);
  };

  const handleReset = () => {
    setSearchKeyword('');
    setSelectedDepartment(undefined);
    const currentMonth = new Date().getMonth() + 1;
    setSelectedMonth(currentMonth);
    fetchBirthdays(currentMonth);
  };

  const handleGiftSubmit = () => {
    fetchBirthdays(selectedMonth);
  };

  const stats = {
    total: data.length,
    today: data.filter((d) => d.daysUntilBirthday === 0).length,
    week: data.filter((d) => d.daysUntilBirthday > 0 && d.daysUntilBirthday <= 7).length,
    month: data.filter((d) => d.daysUntilBirthday <= 30).length,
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
      title: '距生日天数',
      dataIndex: 'daysUntilBirthday',
      key: 'daysUntilBirthday',
      render: (days: number) => {
        if (days === 0) return <span className="text-red-500 font-medium">今天</span>;
        return <span>{days} 天</span>;
      },
      sorter: (a: BirthdayRecord, b: BirthdayRecord) =>
        a.daysUntilBirthday - b.daysUntilBirthday,
    },
    {
      title: '状态',
      key: 'status',
      render: (_: unknown, record: BirthdayRecord) =>
        getBirthdayTag(record.daysUntilBirthday, record.hasOrderedGift),
    },
    {
      title: '操作',
      key: 'action',
      render: (_: unknown, record: BirthdayRecord) => (
        <Space>
          {!record.hasOrderedGift && record.daysUntilBirthday <= 30 && (
            <Button
              type="primary"
              size="small"
              className="bg-gradient-to-r from-[#FF6B35] to-[#FF8C5A] border-0"
              onClick={() => handleSelectGift(record)}
            >
              选择礼品
            </Button>
          )}
          {record.hasOrderedGift && (
            <Button type="link" size="small" onClick={handleViewOrders}>
              查看订单
            </Button>
          )}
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
            <Button icon={<CalendarOutlined />} onClick={() => fetchBirthdays()}>
              本月生日
            </Button>
            <Button icon={<GiftOutlined />}>未选礼品</Button>
          </Space>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card className="shadow-soft border-0 rounded-xl text-center">
          <div className="text-3xl font-bold text-[#FF6B35]">{stats.total}</div>
          <div className="text-gray-500 text-sm">本月生日员工</div>
        </Card>
        <Card className="shadow-soft border-0 rounded-xl text-center">
          <div className="text-3xl font-bold text-red-500">{stats.today}</div>
          <div className="text-gray-500 text-sm">今天生日</div>
        </Card>
        <Card className="shadow-soft border-0 rounded-xl text-center">
          <div className="text-3xl font-bold text-orange-500">{stats.week}</div>
          <div className="text-gray-500 text-sm">7天内生日</div>
        </Card>
        <Card className="shadow-soft border-0 rounded-xl text-center">
          <div className="text-3xl font-bold text-[#4ECDC4]">{stats.month}</div>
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
            value={searchKeyword}
            onSearch={handleSearch}
            onChange={(e) => setSearchKeyword(e.target.value)}
          />
          <Select
            placeholder="选择部门"
            style={{ width: 140 }}
            allowClear
            value={selectedDepartment}
            onChange={(value) => setSelectedDepartment(value)}
          >
            {getDepartments().map((dept) => (
              <Option key={dept} value={dept}>
                {dept}
              </Option>
            ))}
          </Select>
          <Select
            placeholder="筛选月份"
            style={{ width: 120 }}
            allowClear
            value={selectedMonth}
            onChange={handleMonthChange}
          >
            {Array.from({ length: 12 }, (_, i) => (
              <Option key={i + 1} value={i + 1}>
                {i + 1}月
              </Option>
            ))}
          </Select>
          <Button
            type="primary"
            className="bg-[#FF6B35] border-0"
            onClick={applyFilters}
          >
            查询
          </Button>
          <Button onClick={handleReset}>重置</Button>
        </div>
      </Card>

      <Card className="shadow-soft border-0 rounded-xl">
        <Spin spinning={loading}>
          <Table
            columns={columns}
            dataSource={filteredData}
            rowKey="id"
            pagination={{
              ...pagination,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total) => `共 ${total} 条记录`,
              onChange: (current, pageSize) =>
                setPagination((prev) => ({ ...prev, current, pageSize })),
            }}
          />
        </Spin>
      </Card>

      <GiftSelectModal
        birthdayEmployee={selectedEmployee}
        visible={giftModalVisible}
        onClose={() => {
          setGiftModalVisible(false);
          setSelectedEmployee(null);
        }}
        onSubmit={handleGiftSubmit}
      />
    </div>
  );
};

export default BirthdayList;
