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
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background:
          'radial-gradient(1000px 500px at 15% 20%, rgba(59,130,246,0.22) 0%, transparent 55%), ' +
          'radial-gradient(900px 500px at 85% 80%, rgba(34,211,238,0.18) 0%, transparent 55%), ' +
          'linear-gradient(180deg, #050d1f 0%, #0a1628 50%, #050d1f 100%)',
        overflow: 'hidden',
      }}
    >
      {/* 网格装饰层 */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(96,165,250,0.06) 1px, transparent 1px), ' +
            'linear-gradient(90deg, rgba(96,165,250,0.06) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
          pointerEvents: 'none',
          maskImage: 'radial-gradient(ellipse 80% 60% at 50% 50%, black, transparent 85%)',
          WebkitMaskImage: 'radial-gradient(ellipse 80% 60% at 50% 50%, black, transparent 85%)',
        }}
      />

      {/* 旋转的装饰圈 */}
      <div
        style={{
          position: 'absolute',
          width: 540,
          height: 540,
          borderRadius: '50%',
          border: '1px dashed rgba(96,165,250,0.2)',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 760,
          height: 760,
          borderRadius: '50%',
          border: '1px dashed rgba(34,211,238,0.12)',
          pointerEvents: 'none',
        }}
      />

      <div
        style={{
          position: 'relative',
          width: 420,
          background:
            'linear-gradient(180deg, rgba(18,38,71,0.92) 0%, rgba(10,22,40,0.92) 100%)',
          border: '1px solid rgba(59,130,246,0.3)',
          padding: '40px 36px',
          borderRadius: 12,
          boxShadow:
            '0 10px 40px rgba(0,0,0,0.5), 0 0 0 1px rgba(34,211,238,0.1), inset 0 1px 0 rgba(255,255,255,0.05)',
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
          zIndex: 2,
        }}
      >
        {/* 顶部渐变线 */}
        <div
          style={{
            position: 'absolute',
            top: 0, left: 16, right: 16,
            height: 1,
            background:
              'linear-gradient(90deg, transparent, rgba(34,211,238,0.8), rgba(59,130,246,0.8), transparent)',
          }}
        />

        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div
            style={{
              display: 'inline-flex',
              width: 64,
              height: 64,
              borderRadius: '50%',
              alignItems: 'center',
              justifyContent: 'center',
              background:
                'radial-gradient(circle, rgba(59,130,246,0.25) 0%, transparent 70%)',
              boxShadow: '0 0 24px rgba(59,130,246,0.35)',
            }}
          >
            <SafetyCertificateOutlined style={{ fontSize: 36, color: '#60a5fa' }} />
          </div>
          <h2
            style={{
              color: '#e6edf7',
              margin: '16px 0 6px',
              letterSpacing: 2,
              fontSize: 22,
              fontWeight: 600,
              textShadow: '0 0 16px rgba(59,130,246,0.35)',
            }}
          >
            审讯辅助智能体平台
          </h2>
          <div style={{ color: '#64789b', fontSize: 12, letterSpacing: 1 }}>
            INTERROGATION ASSISTANT · TECH DEMO
          </div>
        </div>

        <Form
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{ username: 'demo', password: '123456' }}
          requiredMark={false}
        >
          <Form.Item
            name="username"
            label={<span style={{ color: '#9db0ce' }}>用户名</span>}
            rules={[{ required: true, message: '请输入用户名' }]}
          >
            <Input size="large" prefix={<UserOutlined />} placeholder="请输入用户名" />
          </Form.Item>
          <Form.Item
            name="password"
            label={<span style={{ color: '#9db0ce' }}>密码</span>}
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
            style={{
              marginTop: 4,
              background: 'linear-gradient(90deg, #3b82f6, #22d3ee)',
              border: 0,
              boxShadow: '0 6px 16px rgba(59,130,246,0.35)',
              letterSpacing: 4,
              fontWeight: 600,
            }}
          >
            登 录
          </Button>
        </Form>

        <div
          style={{
            marginTop: 18,
            color: '#64789b',
            fontSize: 12,
            textAlign: 'center',
            letterSpacing: 0.5,
          }}
        >
          Demo 账号：任意用户名 + 任意密码即可登录
        </div>
      </div>
    </div>
  );
};

export default Login;
