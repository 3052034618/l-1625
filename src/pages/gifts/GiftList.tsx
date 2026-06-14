import React from 'react';
import { Card, Table, Button, Space, Input, Select, Image } from 'antd';
import { PlusOutlined, SearchOutlined } from '@ant-design/icons';
import PageHeader from '@/components/Layout/PageHeader';
import StatusBadge from '@/components/Common/StatusBadge';
import { formatMoney } from '@/utils/format';
import type { Gift } from '@/types';

const { Search } = Input;
const { Option } = Select;

const mockData: Gift[] = [
  {
    id: '1',
    name: '高端保温杯套装',
    description: '316不锈钢保温杯，保温效果好，商务礼品首选',
    category: '家居用品',
    price: 299,
    stock: 50,
    imageUrl: 'https://picsum.photos/200/200?random=1',
    isActive: true,
    status: 'available',
    createdAt: '2023-01-01',
    updatedAt: '2023-01-01',
  },
  {
    id: '2',
    name: '品牌蓝牙耳机',
    description: '主动降噪，音质出色，续航持久',
    category: '数码产品',
    price: 599,
    stock: 30,
    imageUrl: 'https://picsum.photos/200/200?random=2',
    isActive: true,
    status: 'available',
    createdAt: '2023-02-01',
    updatedAt: '2023-02-01',
  },
  {
    id: '3',
    name: '精品茶具套装',
    description: '景德镇陶瓷，工艺精湛，收藏佳品',
    category: '工艺礼品',
    price: 888,
    stock: 0,
    imageUrl: 'https://picsum.photos/200/200?random=3',
    isActive: true,
    status: 'out_of_stock',
    createdAt: '2023-03-01',
    updatedAt: '2023-03-01',
  },
];

const GiftList: React.FC = () => {
  const columns = [
    {
      title: '礼品图片',
      dataIndex: 'imageUrl',
      key: 'imageUrl',
      width: 80,
      render: (url: string) => (
        <Image
          width={50}
          height={50}
          src={url}
          className="rounded-lg object-cover"
        />
      ),
    },
    {
      title: '礼品名称',
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: Gift) => (
        <div>
          <div className="font-medium text-gray-800">{text}</div>
          <div className="text-sm text-gray-500 truncate max-w-xs">{record.description}</div>
        </div>
      ),
    },
    {
      title: '分类',
      dataIndex: 'category',
      key: 'category',
      width: 100,
    },
    {
      title: '价格',
      dataIndex: 'price',
      key: 'price',
      width: 100,
      render: (value: number) => formatMoney(value),
    },
    {
      title: '库存',
      dataIndex: 'stock',
      key: 'stock',
      width: 80,
      render: (stock: number) => (
        <span className={stock > 10 ? 'text-green-600' : stock > 0 ? 'text-orange-500' : 'text-red-500'}>
          {stock} 件
        </span>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => <StatusBadge type="gift" status={status} />,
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
            库存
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
        title="礼品管理"
        subTitle="管理可兑换的生日礼物"
        extra={
          <Space>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              className="bg-gradient-to-r from-[#FF6B35] to-[#FF8C5A] border-0"
            >
              添加礼品
            </Button>
          </Space>
        }
      />

      <Card className="shadow-soft border-0 rounded-xl mb-6">
        <div className="flex flex-wrap gap-4 items-center">
          <Search
            placeholder="搜索礼品名称"
            prefix={<SearchOutlined className="text-gray-400" />}
            style={{ width: 240 }}
            allowClear
          />
          <Select placeholder="选择分类" style={{ width: 140 }} allowClear>
            <Option value="home">家居用品</Option>
            <Option value="digital">数码产品</Option>
            <Option value="craft">工艺礼品</Option>
            <Option value="food">食品礼盒</Option>
          </Select>
          <Select placeholder="选择状态" style={{ width: 120 }} allowClear>
            <Option value="available">可兑换</Option>
            <Option value="unavailable">不可用</Option>
            <Option value="out_of_stock">已售罄</Option>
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

export default GiftList;
