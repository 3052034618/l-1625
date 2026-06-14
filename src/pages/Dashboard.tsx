import React from 'react';
import { Card, Row, Col, Statistic, Typography } from 'antd';
import {
  UserOutlined,
  GiftOutlined,
  ShoppingCartOutlined,
  WalletOutlined,
  ClockCircleOutlined,
  CalendarOutlined,
} from '@ant-design/icons';
import PageHeader from '@/components/Layout/PageHeader';

const { Title } = Typography;

const Dashboard: React.FC = () => {
  return (
    <div>
      <PageHeader title="仪表盘" subTitle="欢迎使用生日管理系统" />
      
      <Row gutter={[16, 16]} className="mb-6">
        <Col xs={24} sm={12} lg={8}>
          <Card className="shadow-soft hover:shadow-medium transition-shadow border-0 rounded-xl">
            <Statistic
              title={
                <span className="text-gray-500 font-medium">员工总数</span>
              }
              value={128}
              prefix={<UserOutlined className="text-[#FF6B35]" />}
              valueStyle={{ color: '#FF6B35' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={8}>
          <Card className="shadow-soft hover:shadow-medium transition-shadow border-0 rounded-xl">
            <Statistic
              title={
                <span className="text-gray-500 font-medium">礼品总数</span>
              }
              value={56}
              prefix={<GiftOutlined className="text-[#FFD700]" />}
              valueStyle={{ color: '#FFD700' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={8}>
          <Card className="shadow-soft hover:shadow-medium transition-shadow border-0 rounded-xl">
            <Statistic
              title={
                <span className="text-gray-500 font-medium">订单总数</span>
              }
              value={256}
              prefix={<ShoppingCartOutlined className="text-[#4ECDC4]" />}
              valueStyle={{ color: '#4ECDC4' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={8}>
          <Card className="shadow-soft hover:shadow-medium transition-shadow border-0 rounded-xl">
            <Statistic
              title={
                <span className="text-gray-500 font-medium">预算总额</span>
              }
              value={128000}
              prefix={<WalletOutlined className="text-[#FF6B6B]" />}
              precision={2}
              valueStyle={{ color: '#FF6B6B' }}
              formatter={(value) => `¥${value?.toLocaleString()}`}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={8}>
          <Card className="shadow-soft hover:shadow-medium transition-shadow border-0 rounded-xl">
            <Statistic
              title={
                <span className="text-gray-500 font-medium">待审批订单</span>
              }
              value={12}
              prefix={<ClockCircleOutlined className="text-[#FF6B35]" />}
              valueStyle={{ color: '#FF6B35' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={8}>
          <Card className="shadow-soft hover:shadow-medium transition-shadow border-0 rounded-xl">
            <Statistic
              title={
                <span className="text-gray-500 font-medium">即将过生日</span>
              }
              value={8}
              prefix={<CalendarOutlined className="text-[#4ECDC4]" />}
              valueStyle={{ color: '#4ECDC4' }}
              suffix={<span className="text-base text-gray-500 ml-1">人</span>}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={16}>
          <Card
            title={<span className="font-semibold text-gray-800">近期生日</span>}
            className="shadow-soft border-0 rounded-xl"
          >
            <div className="text-center py-12 text-gray-500">
              <CalendarOutlined className="text-5xl text-orange-200 mb-4" />
              <p>图表组件开发中...</p>
            </div>
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card
            title={<span className="font-semibold text-gray-800">快捷操作</span>}
            className="shadow-soft border-0 rounded-xl"
          >
            <div className="space-y-3">
              <button className="w-full py-3 px-4 bg-orange-50 hover:bg-orange-100 text-[#FF6B35] rounded-lg transition-colors font-medium">
                🎂 添加员工
              </button>
              <button className="w-full py-3 px-4 bg-yellow-50 hover:bg-yellow-100 text-yellow-600 rounded-lg transition-colors font-medium">
                🎁 添加礼品
              </button>
              <button className="w-full py-3 px-4 bg-green-50 hover:bg-green-100 text-green-600 rounded-lg transition-colors font-medium">
                📊 查看报表
              </button>
              <button className="w-full py-3 px-4 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg transition-colors font-medium">
                📋 导出数据
              </button>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;
