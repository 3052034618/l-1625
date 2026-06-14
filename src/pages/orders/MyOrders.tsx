import React, { useCallback, useEffect, useState } from 'react';
import {
  Card,
  Table,
  Button,
  Space,
  Select,
  Image,
  Spin,
  message,
  Modal,
  List,
  Avatar,
  Tag,
} from 'antd';
import { PlusOutlined, GiftOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import PageHeader from '@/components/Layout/PageHeader';
import GiftSelectModal from '@/components/GiftSelectModal';
import StatusBadge from '@/components/Common/StatusBadge';
import { orderApi } from '@/services/orderApi';
import { employeeApi } from '@/services/employeeApi';
import { useAuthStore } from '@/store/authStore';
import { formatMoney, formatDateTime } from '@/utils/format';
import type { Order, BirthdayRecord, OrderStatus } from '@/types';

const { Option } = Select;
const { confirm } = Modal;

const MyOrders: React.FC = () => {
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [statusFilter, setStatusFilter] = useState<string | undefined>();
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });

  const [employeeSelectVisible, setEmployeeSelectVisible] = useState(false);
  const [birthdayEmployees, setBirthdayEmployees] = useState<BirthdayRecord[]>([]);
  const [employeeSelectLoading, setEmployeeSelectLoading] = useState(false);

  const [giftModalVisible, setGiftModalVisible] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<BirthdayRecord | null>(null);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const result = await orderApi.getMyOrders({
        page: pagination.current,
        pageSize: pagination.pageSize,
        status: statusFilter,
      });
      setOrders(result.list);
      setPagination((prev) => ({ ...prev, total: result.total }));
    } catch {
      message.error('获取订单列表失败');
    } finally {
      setLoading(false);
    }
  }, [pagination.current, pagination.pageSize, statusFilter]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const fetchBirthdayEmployees = async () => {
    setEmployeeSelectLoading(true);
    try {
      const currentMonth = new Date().getMonth() + 1;
      const result = await employeeApi.getMonthBirthdays(currentMonth);
      const filtered = result.filter(
        (emp) => !emp.hasOrderedGift && emp.daysUntilBirthday <= 30,
      );
      setBirthdayEmployees(filtered);
    } catch {
      message.error('获取生日员工列表失败');
    } finally {
      setEmployeeSelectLoading(false);
    }
  };

  const handleSelectGift = () => {
    fetchBirthdayEmployees();
    setEmployeeSelectVisible(true);
  };

  const handleSelectEmployee = (record: BirthdayRecord) => {
    setSelectedEmployee(record);
    setEmployeeSelectVisible(false);
    setGiftModalVisible(true);
  };

  const handleCancelOrder = (record: Order) => {
    confirm({
      title: '确认取消订单？',
      icon: <ExclamationCircleOutlined />,
      content: `您确定要取消订单 ${record.orderNo || record.id} 吗？取消后礼品库存将被释放。`,
      okText: '确认取消',
      okType: 'danger',
      cancelText: '返回',
      onOk: async () => {
        try {
          await orderApi.cancel(record.id);
          message.success('订单已取消');
          fetchOrders();
        } catch {
          message.error('取消订单失败');
        }
      },
    });
  };

  const handleGiftSubmit = () => {
    fetchOrders();
  };

  const getGiftImageUrl = (record: Order) => {
    return record.giftImageUrl || record.giftImage || '';
  };

  const columns = [
    {
      title: '订单号',
      dataIndex: 'id',
      key: 'id',
      render: (text: string, record: Order) => (
        <span className="font-mono text-gray-800">{record.orderNo || text}</span>
      ),
    },
    {
      title: '礼品',
      key: 'gift',
      render: (_: unknown, record: Order) => (
        <div className="flex items-center gap-3">
          <Image
            width={50}
            height={50}
            src={getGiftImageUrl(record)}
            className="rounded-lg object-cover"
            preview={false}
            fallback="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNTAiIGhlaWdodD0iNTAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjUwIiBoZWlnaHQ9IjUwIiBmaWxsPSIjZjBmMGYwIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxMCIgZmlsbD0iIzk5OSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPuW8oOWwj+WKoOWvhTwvdGV4dD48L3N2Zz4="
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
      title: '员工',
      dataIndex: 'employeeName',
      key: 'employeeName',
      render: (text: string, record: Order) => (
        <div>
          <div className="font-medium">{text}</div>
          {record.departmentName && (
            <div className="text-xs text-gray-500">{record.departmentName}</div>
          )}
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
      render: (status: OrderStatus) => <StatusBadge type="order" status={status} />,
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
      render: (_: unknown, record: Order) => (
        <Space>
          {record.status === 'pending' && record.employeeId === user?.employeeId && (
            <Button
              type="link"
              size="small"
              danger
              onClick={() => handleCancelOrder(record)}
            >
              取消
            </Button>
          )}
          {record.rejectedReason && (
            <Button
              type="link"
              size="small"
              onClick={() =>
                Modal.info({
                  title: '拒绝原因',
                  content: record.rejectedReason,
                })
              }
            >
              拒绝原因
            </Button>
          )}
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
            onClick={handleSelectGift}
          >
            选择礼品
          </Button>
        }
      />

      <Card className="shadow-soft border-0 rounded-xl mb-6">
        <div className="flex flex-wrap gap-4 items-center">
          <Select
            placeholder="订单状态"
            style={{ width: 140 }}
            allowClear
            value={statusFilter}
            onChange={(value) => {
              setStatusFilter(value);
              setPagination((prev) => ({ ...prev, current: 1 }));
            }}
          >
            <Option value="pending">待审批</Option>
            <Option value="pending_approval">待主管审批</Option>
            <Option value="approved">已批准</Option>
            <Option value="rejected">已拒绝</Option>
            <Option value="delivered">已送达</Option>
            <Option value="cancelled">已取消</Option>
          </Select>
        </div>
      </Card>

      <Card className="shadow-soft border-0 rounded-xl">
        <Spin spinning={loading}>
          <Table
            columns={columns}
            dataSource={orders}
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

      <Modal
        title="选择要送礼的同事"
        open={employeeSelectVisible}
        onCancel={() => setEmployeeSelectVisible(false)}
        footer={null}
        width={600}
      >
        <Spin spinning={employeeSelectLoading}>
          {birthdayEmployees.length > 0 ? (
            <List
              dataSource={birthdayEmployees}
              renderItem={(item) => (
                <List.Item
                  key={item.id}
                  className="cursor-pointer hover:bg-gray-50 transition-colors px-3 py-2 rounded-lg"
                  onClick={() => handleSelectEmployee(item)}
                >
                  <List.Item.Meta
                    avatar={
                      <Avatar className="bg-gradient-to-br from-[#FF6B35] to-[#FFD700]">
                        {item.employeeName.charAt(0)}
                      </Avatar>
                    }
                    title={
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{item.employeeName}</span>
                        <Tag color="blue">{item.department}</Tag>
                        {item.daysUntilBirthday === 0 ? (
                          <Tag color="red" icon={<GiftOutlined />}>
                            今天生日 🎂
                          </Tag>
                        ) : (
                          <Tag color="orange">{item.daysUntilBirthday}天后生日</Tag>
                        )}
                      </div>
                    }
                    description={`生日：${item.birthDateThisYear}`}
                  />
                  <Button
                    type="primary"
                    size="small"
                    className="bg-gradient-to-r from-[#FF6B35] to-[#FF8C5A] border-0"
                  >
                    选择
                  </Button>
                </List.Item>
              )}
            />
          ) : (
            <div className="py-12 text-center text-gray-500">
              当前没有可以送礼的同事
            </div>
          )}
        </Spin>
      </Modal>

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

export default MyOrders;
