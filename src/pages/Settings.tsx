import React from 'react';
import { Card, Form, Switch, Select, Button, Input, message } from 'antd';
import { NotificationOutlined, MailOutlined, BellOutlined } from '@ant-design/icons';
import PageHeader from '@/components/Layout/PageHeader';

const { Option } = Select;

const Settings: React.FC = () => {
  const [form] = Form.useForm();

  const handleSubmit = (values: any) => {
    console.log('Settings values:', values);
    message.success('设置已保存');
  };

  return (
    <div>
      <PageHeader title="账户设置" showBack />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card
          title={
            <span className="font-semibold text-gray-800 flex items-center gap-2">
              <NotificationOutlined className="text-[#FF6B35]" />
              通知设置
            </span>
          }
          className="shadow-soft border-0 rounded-xl"
        >
          <Form
            form={form}
            layout="vertical"
            onFinish={handleSubmit}
            initialValues={{
              birthdayReminder: true,
              orderReminder: true,
              emailNotification: false,
              language: 'zh-CN',
            }}
          >
            <Form.Item name="birthdayReminder" label="生日提醒" valuePropName="checked">
              <Switch checkedChildren="开启" unCheckedChildren="关闭" />
            </Form.Item>
            <p className="text-sm text-gray-500 -mt-4 mb-4">
              员工生日前3天发送提醒通知
            </p>

            <Form.Item name="orderReminder" label="订单提醒" valuePropName="checked">
              <Switch checkedChildren="开启" unCheckedChildren="关闭" />
            </Form.Item>
            <p className="text-sm text-gray-500 -mt-4 mb-4">
              订单状态变更时发送通知
            </p>

            <Form.Item name="emailNotification" label="邮件通知" valuePropName="checked">
              <Switch checkedChildren="开启" unCheckedChildren="关闭" />
            </Form.Item>
            <p className="text-sm text-gray-500 -mt-4 mb-4">
              通过邮件接收重要通知
            </p>

            <Form.Item name="language" label="语言设置">
              <Select>
                <Option value="zh-CN">简体中文</Option>
                <Option value="en-US">English</Option>
              </Select>
            </Form.Item>

            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                className="bg-gradient-to-r from-[#FF6B35] to-[#FF8C5A] border-0"
              >
                保存设置
              </Button>
            </Form.Item>
          </Form>
        </Card>

        <Card
          title={
            <span className="font-semibold text-gray-800 flex items-center gap-2">
              <MailOutlined className="text-[#FF6B35]" />
              邮箱配置
            </span>
          }
          className="shadow-soft border-0 rounded-xl"
        >
          <Form layout="vertical">
            <Form.Item label="通知邮箱" rules={[{ type: 'email', message: '请输入有效的邮箱地址' }]}>
              <Input placeholder="请输入接收通知的邮箱" />
            </Form.Item>
            <Form.Item label="企业邮箱" rules={[{ type: 'email', message: '请输入有效的邮箱地址' }]}>
              <Input placeholder="请输入企业邮箱" />
            </Form.Item>
            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                className="bg-gradient-to-r from-[#FF6B35] to-[#FF8C5A] border-0"
              >
                保存邮箱
              </Button>
            </Form.Item>
          </Form>
        </Card>

        <Card
          title={
            <span className="font-semibold text-gray-800 flex items-center gap-2">
              <BellOutlined className="text-[#FF6B35]" />
              消息推送
            </span>
          }
          className="shadow-soft border-0 rounded-xl lg:col-span-2"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <p className="font-medium text-gray-800">浏览器推送</p>
                <p className="text-sm text-gray-500">接收浏览器桌面通知</p>
              </div>
              <Switch checkedChildren="开启" unCheckedChildren="关闭" defaultChecked />
            </div>
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <p className="font-medium text-gray-800">声音提醒</p>
                <p className="text-sm text-gray-500">收到通知时播放提示音</p>
              </div>
              <Switch checkedChildren="开启" unCheckedChildren="关闭" />
            </div>
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <p className="font-medium text-gray-800">每日摘要</p>
                <p className="text-sm text-gray-500">每日早晨发送当日待办摘要</p>
              </div>
              <Switch checkedChildren="开启" unCheckedChildren="关闭" defaultChecked />
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Settings;
