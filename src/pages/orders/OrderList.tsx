import React, { useState, useEffect, useCallback } from 'react';
import {
  Card,
  Table,
  Button,
  Space,
  Input,
  Select,
  Image,
  Modal,
  Form,
  message,
  DatePicker,
} from 'antd';
import { SearchOutlined, ExportOutlined } from '@ant-design/icons';
import PageHeader from '@/components/Layout/PageHeader';
import StatusBadge from '@/components/Common/StatusBadge';
import { formatMoney, formatDateTime } from '@/utils/format';
import { orderApi } from '@/services/orderApi';
import { reportApi } from '@/services/reportApi';
import type { Order, PageParams } from '@/types';
import dayjs, { Dayjs } from 'dayjs';

const { RangePicker } = DatePicker;
const { Option } = Select;
const { TextArea } = Input;

interface OrderListSearchParams {
  keyword?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
}

const OrderList: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [orderList, setOrderList] = useState<Order[]>([]);
  const [pagination, setPagination] = useState<PageParams & { total: number }>({
    page: 1,
    pageSize: 10,
    total: 0,
  });
  const [searchParams, setSearchParams] = useState<OrderListSearchParams>({});
  const [keyword, setKeyword] = useState('');
  const [status, setStatus] = useState<string | undefined>();
  const [dateRange, setDateRange] = useState<[Dayjs | null, Dayjs | null] | null>(null);

  const [rejectModalVisible, setRejectModalVisible] = useState(false);
  const [rejectingOrderId, setRejectingOrderId] = useState<string | null>(null);
  const [rejectForm] = Form.useForm();
  const [rejectLoading, setRejectLoading] = useState(false);

  const fetchOrderList = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = {
        page: pagination.page,
        pageSize: pagination.pageSize,
      };
      if (searchParams.keyword) {
        params.keyword = searchParams.keyword;
      }
      if (searchParams.status) {
        params.status = searchParams.status;
      }
      if (searchParams.startDate) {
        params.startDate = searchParams.startDate;
      }
      if (searchParams.endDate) {
        params.endDate = searchParams.endDate;
      }

      const response = await orderApi.getList(params);
      const adaptedList: Order[] = response.list.map((item: any) => ({
        ...item,
        giftImageUrl: item.giftImage || item.giftImageUrl,
        id: item.orderNo || item.id,
      }));
      setOrderList(adaptedList);
      setPagination((prev) => ({
        ...prev,
        total: response.total,
      }));
    } catch (error) {
      console.error('获取订单列表失败:', error);
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.pageSize, searchParams]);

  useEffect(() => {
    fetchOrderList();
  }, [fetchOrderList]);

  const handleSearch = () => {
    setSearchParams({
      keyword: keyword || undefined,
      status: status,
      startDate: dateRange?.[0] ? dateRange[0].format('YYYY-MM-DD') : undefined,
      endDate: dateRange?.[1] ? dateRange[1].format('YYYY-MM-DD') : undefined,
    });
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const handleReset = () => {
    setKeyword('');
    setStatus(undefined);
    setDateRange(null);
    setSearchParams({});
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const handleApprove = async (record: Order) => {
    try {
      await orderApi.approve(record.id);
      message.success('订单批准成功');
      fetchOrderList();
    } catch (error) {
      console.error('批准订单失败:', error);
    }
  };

  const handleRejectClick = (record: Order) => {
    setRejectingOrderId(record.id);
    setRejectModalVisible(true);
    rejectForm.resetFields();
  };

  const handleRejectSubmit = async () => {
    try {
      const values = await rejectForm.validateFields();
      if (!rejectingOrderId) return;
      setRejectLoading(true);
      await orderApi.reject(rejectingOrderId, values.reason);
      message.success('订单已拒绝');
      setRejectModalVisible(false);
      setRejectingOrderId(null);
      fetchOrderList();
    } catch (error) {
      console.error('拒绝订单失败:', error);
    } finally {
      setRejectLoading(false);
    }
  };

  const handleMarkDelivered = async (record: Order) => {
    try {
      await orderApi.markDelivered(record.id);
      message.success('订单已标记为送达');
      fetchOrderList();
    } catch (error) {
      console.error('标记送达失败:', error);
    }
  };

  const handleExport = async () => {
    try {
      message.loading({ content: '正在导出...', key: 'export' });
      const result = await reportApi.exportOrders({
        format: 'excel',
        startDate: searchParams.startDate,
        endDate: searchParams.endDate,
      });
      message.success({ content: '导出成功', key: 'export' });
      if (result && result.data) {
        console.log('导出数据:', result.data);
      }
    } catch (error) {
      message.error({ content: '导出失败', key: 'export' });
      console.error('导出失败:', error);
    }
  };

  const columns = [
    {
      title: '订单号',
      dataIndex: 'id',
      key: 'id',
      width: 140,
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
      width: 220,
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
      render: (statusValue: string) => <StatusBadge type="order" status={statusValue} />,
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
      width: 240,
      render: (_: any, record: Order) => (
        <Space>
          {record.status === 'pending' && (
            <>
              <Button
                type="primary"
                size="small"
                className="bg-green-500 border-0"
                onClick={() => handleApprove(record)}
              >
                批准
              </Button>
              <Button size="small" danger onClick={() => handleRejectClick(record)}>
                拒绝
              </Button>
            </>
          )}
          {record.status === 'approved' && (
            <Button
              type="primary"
              size="small"
              className="bg-[#4ECDC4] border-0"
              onClick={() => handleMarkDelivered(record)}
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
          <Input
            placeholder="搜索订单号、员工姓名"
            prefix={<SearchOutlined className="text-gray-400" />}
            style={{ width: 240 }}
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            allowClear
          />
          <Select
            placeholder="订单状态"
            style={{ width: 140 }}
            value={status}
            onChange={(value) => setStatus(value)}
            allowClear
          >
            <Option value="pending">待审批</Option>
            <Option value="approved">已批准</Option>
            <Option value="rejected">已拒绝</Option>
            <Option value="delivered">已送达</Option>
            <Option value="cancelled">已取消</Option>
          </Select>
          <RangePicker
            style={{ width: 280 }}
            value={dateRange}
            onChange={(dates) => setDateRange(dates)}
            placeholder={['开始日期', '结束日期']}
          />
          <Button type="primary" className="bg-[#FF6B35] border-0" onClick={handleSearch}>
            查询
          </Button>
          <Button onClick={handleReset}>重置</Button>
          <Button icon={<ExportOutlined />} onClick={handleExport}>
            批量导出
          </Button>
        </div>
      </Card>

      <Card className="shadow-soft border-0 rounded-xl">
        <Table
          columns={columns}
          dataSource={orderList}
          rowKey="id"
          loading={loading}
          pagination={{
            current: pagination.page,
            pageSize: pagination.pageSize,
            total: pagination.total,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条记录`,
            onChange: (page, pageSize) => {
              setPagination((prev) => ({ ...prev, page, pageSize }));
            },
          }}
        />
      </Card>

      <Modal
        title="拒绝订单"
        open={rejectModalVisible}
        onOk={handleRejectSubmit}
        onCancel={() => {
          setRejectModalVisible(false);
          setRejectingOrderId(null);
        }}
        confirmLoading={rejectLoading}
        okText="确认拒绝"
        cancelText="取消"
      >
        <Form form={rejectForm} layout="vertical">
          <Form.Item
            name="reason"
            label="拒绝原因"
            rules={[{ required: true, message: '请输入拒绝原因' }]}
          >
            <TextArea rows={4} placeholder="请输入拒绝原因" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default OrderList;
