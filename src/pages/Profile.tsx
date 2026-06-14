import React from 'react';
import { Card, Form, Input, Button, Avatar, Typography, Descriptions } from 'antd';
import { UserOutlined, CameraOutlined } from '@ant-design/icons';
import { useAuthStore } from '@/store/authStore';
import PageHeader from '@/components/Layout/PageHeader';
import { getRoleText, formatDate, getInitials } from '@/utils/format';

const { Title } = Typography;

const Profile: React.FC = () => {
  const { user } = useAuthStore();
  const [form] = Form.useForm();

  return (
    <div>
      <PageHeader title="个人中心" showBack />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <Card className="shadow-soft border-0 rounded-xl text-center">
            <div className="mb-4">
              <Avatar
                size={120}
                className="bg-gradient-to-br from-[#FF6B35] to-[#FFD700] mx-auto"
              >
                {user?.name ? getInitials(user.name) : <UserOutlined />}
              </Avatar>
              <button className="mt-3 text-sm text-[#FF6B35] hover:underline flex items-center justify-center gap-1">
                <CameraOutlined /> 更换头像
              </button>
            </div>
            <Title level={4} className="!mb-1 !text-gray-800">
              {user?.name}
            </Title>
            <p className="text-gray-500 mb-4">{getRoleText(user?.role || 'employee')}</p>
            <div className="flex justify-center gap-4 py-4 border-t border-gray-100">
              <div className="text-center">
                <div className="text-2xl font-bold text-[#FF6B35]">5</div>
                <div className="text-sm text-gray-500">已领礼品</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-[#FFD700]">3</div>
                <div className="text-sm text-gray-500">本年生日</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-[#4ECDC4]">¥500</div>
                <div className="text-sm text-gray-500">可用预算</div>
              </div>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-2">
          <Card
            title={<span className="font-semibold text-gray-800">基本信息</span>}
            className="shadow-soft border-0 rounded-xl"
          >
            <Descriptions column={1} bordered size="middle">
              <Descriptions.Item label="姓名">{user?.name || '-'}</Descriptions.Item>
              <Descriptions.Item label="用户名">{user?.username || '-'}</Descriptions.Item>
              <Descriptions.Item label="邮箱">{user?.email || '-'}</Descriptions.Item>
              <Descriptions.Item label="电话">{user?.phone || '-'}</Descriptions.Item>
              <Descriptions.Item label="部门">{user?.department || '-'}</Descriptions.Item>
              <Descriptions.Item label="职位">{user?.position || '-'}</Descriptions.Item>
              <Descriptions.Item label="生日">{formatDate(user?.birthday || '')}</Descriptions.Item>
              <Descriptions.Item label="角色">{getRoleText(user?.role || 'employee')}</Descriptions.Item>
              <Descriptions.Item label="入职时间">{formatDate(user?.createdAt || '')}</Descriptions.Item>
            </Descriptions>
          </Card>

          <Card
            title={<span className="font-semibold text-gray-800 mt-6 block">修改密码</span>}
            className="shadow-soft border-0 rounded-xl mt-6"
          >
            <Form
              form={form}
              layout="vertical"
              className="max-w-md"
            >
              <Form.Item
                name="oldPassword"
                label="当前密码"
                rules={[{ required: true, message: '请输入当前密码' }]}
              >
                <Input.Password placeholder="请输入当前密码" />
              </Form.Item>
              <Form.Item
                name="newPassword"
                label="新密码"
                rules={[
                  { required: true, message: '请输入新密码' },
                  { min: 6, message: '密码长度不能少于6位' },
                ]}
              >
                <Input.Password placeholder="请输入新密码" />
              </Form.Item>
              <Form.Item
                name="confirmPassword"
                label="确认新密码"
                dependencies={['newPassword']}
                rules={[
                  { required: true, message: '请确认新密码' },
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      if (!value || getFieldValue('newPassword') === value) {
                        return Promise.resolve();
                      }
                      return Promise.reject(new Error('两次输入的密码不一致'));
                    },
                  }),
                ]}
              >
                <Input.Password placeholder="请再次输入新密码" />
              </Form.Item>
              <Form.Item>
                <Button
                  type="primary"
                  htmlType="submit"
                  className="bg-gradient-to-r from-[#FF6B35] to-[#FF8C5A] border-0"
                >
                  修改密码
                </Button>
              </Form.Item>
            </Form>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Profile;
