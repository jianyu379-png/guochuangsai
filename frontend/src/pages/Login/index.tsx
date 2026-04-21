import React, { useState } from 'react';
import { Form, Input, Button, message } from 'antd';
import { UserOutlined, LockOutlined, SafetyCertificateOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { login } from '@/services/api';

const Login: React.FC = () => {
  const nav = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (values: { username: string; password: string }) => {
    setLoading(true);
    try {
      const data: any = await login(values.username, values.password);
      localStorage.setItem('token', data.token);
      localStorage.setItem('username', data.user.display_name);
      message.success('登录成功');
      nav('/dashboard', { replace: true });
    } catch (e) {
      // handled by interceptor
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background:
          'radial-gradient(circle at 20% 30%, rgba(37,99,235,0.08) 0%, transparent 40%), radial-gradient(circle at 80% 70%, rgba(14,165,233,0.06) 0%, transparent 40%), #f4f6fa',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          width: 420,
          background: '#ffffff',
          border: '1px solid #eceff5',
          padding: '40px 36px',
          borderRadius: 10,
          boxShadow: '0 10px 30px rgba(15, 23, 42, 0.08)',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <SafetyCertificateOutlined style={{ fontSize: 40, color: '#2563eb' }} />
          <h2 style={{ color: '#111827', margin: '16px 0 6px', letterSpacing: 1 }}>
            审讯辅助智能体平台
          </h2>
          <div style={{ color: '#6b7280', fontSize: 13 }}>
            面向教学与研究的多模态辅助演示系统
          </div>
        </div>

        <Form
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{ username: 'demo', password: '123456' }}
        >
          <Form.Item
            name="username"
            label="用户名"
            rules={[{ required: true, message: '请输入用户名' }]}
          >
            <Input size="large" prefix={<UserOutlined />} placeholder="请输入用户名" />
          </Form.Item>
          <Form.Item
            name="password"
            label="密码"
            rules={[{ required: true, message: '请输入密码' }]}
          >
            <Input.Password size="large" prefix={<LockOutlined />} placeholder="请输入密码" />
          </Form.Item>
          <Button
            type="primary"
            htmlType="submit"
            size="large"
            loading={loading}
            block
            style={{ marginTop: 4 }}
          >
            登 录
          </Button>
        </Form>

        <div style={{ marginTop: 18, color: '#94a3b8', fontSize: 12, textAlign: 'center' }}>
          Demo 账号：任意用户名 + 任意密码即可登录
        </div>
      </div>
    </div>
  );
};

export default Login;
