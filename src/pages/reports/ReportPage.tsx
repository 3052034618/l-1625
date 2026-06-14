import React from 'react';
import { Card, Row, Col, Statistic, Button, Space, Select, DatePicker } from 'antd';
import {
  DownloadOutlined,
  UserOutlined,
  GiftOutlined,
  ShoppingCartOutlined,
  WalletOutlined,
} from '@ant-design/icons';
import PageHeader from '@/components/Layout/PageHeader';
import { formatMoney } from '@/utils/format';

const { RangePicker } = DatePicker;
const { Option } = Select;

const ReportPage: React.FC = () => {
  return (
    <div>
      <PageHeader
        title="数据报表"
        subTitle="查看各项业务统计数据"
        extra={
          <Space>
            <Button icon={<DownloadOutlined />}>导出Excel</Button>
            <Button icon={<DownloadOutlined />}>导出PDF</Button>
          </Space>
        }
      />

      <Card className="shadow-soft border-0 rounded-xl mb-6">
        <div className="flex flex-wrap gap-4 items-center">
          <Select placeholder="选择年份" style={{ width: 140 }} defaultValue={2024}>
            <Option value={2024}>2024年</Option>
            <Option value={2023}>2023年</Option>
          </Select>
          <RangePicker style={{ width: 280 }} placeholder={['开始日期', '结束日期']} />
          <Select placeholder="选择部门" style={{ width: 140 }} allowClear>
            <Option value="all">全部部门</Option>
            <Option value="tech">技术部</Option>
            <Option value="market">市场部</Option>
            <Option value="hr">人事部</Option>
          </Select>
          <Button type="primary" className="bg-[#FF6B35] border-0">
            查询
          </Button>
          <Button>重置</Button>
        </div>
      </Card>

      <Row gutter={[16, 16]} className="mb-6">
        <Col xs={24} sm={12} lg={6}>
          <Card className="shadow-soft border-0 rounded-xl">
            <Statistic
              title={<span className="text-gray-500">员工总数</span>}
              value={128}
              prefix={<UserOutlined className="text-[#FF6B35]" />}
              valueStyle={{ color: '#FF6B35' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="shadow-soft border-0 rounded-xl">
            <Statistic
              title={<span className="text-gray-500">礼品总数</span>}
              value={56}
              prefix={<GiftOutlined className="text-[#FFD700]" />}
              valueStyle={{ color: '#FFD700' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="shadow-soft border-0 rounded-xl">
            <Statistic
              title={<span className="text-gray-500">订单总数</span>}
              value={256}
              prefix={<ShoppingCartOutlined className="text-[#4ECDC4]" />}
              valueStyle={{ color: '#4ECDC4' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="shadow-soft border-0 rounded-xl">
            <Statistic
              title={<span className="text-gray-500">总支出</span>}
              value={89600}
              precision={2}
              prefix={<WalletOutlined className="text-[#FF6B6B]" />}
              valueStyle={{ color: '#FF6B6B' }}
              formatter={(value) => formatMoney(Number(value))}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card
            title={<span className="font-semibold text-gray-800">月度订单统计</span>}
            className="shadow-soft border-0 rounded-xl h-full"
          >
            <div className="text-center py-16 text-gray-500">
              <ShoppingCartOutlined className="text-6xl text-orange-200 mb-4" />
              <p>图表组件开发中...</p>
            </div>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card
            title={<span className="font-semibold text-gray-800">部门订单分布</span>}
            className="shadow-soft border-0 rounded-xl h-full"
          >
            <div className="text-center py-16 text-gray-500">
              <UserOutlined className="text-6xl text-orange-200 mb-4" />
              <p>图表组件开发中...</p>
            </div>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card
            title={<span className="font-semibold text-gray-800">预算使用情况</span>}
            className="shadow-soft border-0 rounded-xl h-full"
          >
            <div className="text-center py-16 text-gray-500">
              <WalletOutlined className="text-6xl text-orange-200 mb-4" />
              <p>图表组件开发中...</p>
            </div>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card
            title={<span className="font-semibold text-gray-800">礼品分类统计</span>}
            className="shadow-soft border-0 rounded-xl h-full"
          >
            <div className="text-center py-16 text-gray-500">
              <GiftOutlined className="text-6xl text-orange-200 mb-4" />
              <p>图表组件开发中...</p>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default ReportPage;
