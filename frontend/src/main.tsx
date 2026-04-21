import React from 'react';
import ReactDOM from 'react-dom/client';
import { ConfigProvider, App as AntApp, theme as antdTheme } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { RouterProvider } from 'react-router-dom';
import router from './router';
import './styles/global.css';

const theme = {
  algorithm: antdTheme.darkAlgorithm,
  token: {
    colorPrimary: '#3b82f6',
    colorInfo: '#22d3ee',
    colorSuccess: '#34d399',
    colorWarning: '#fbbf24',
    colorError: '#f87171',
    colorLink: '#60a5fa',
    borderRadius: 6,

    colorBgLayout: '#0a1628',
    colorBgContainer: '#0f1f3d',
    colorBgElevated: '#122647',
    colorBgBase: '#0a1628',

    colorText: '#e6edf7',
    colorTextSecondary: '#9db0ce',
    colorTextTertiary: '#64789b',
    colorTextQuaternary: '#4a5c7a',

    colorBorder: '#1e3a5f',
    colorBorderSecondary: '#16294a',
    colorSplit: '#1e3a5f',
  },
  components: {
    Menu: {
      itemBg: 'transparent',
      darkItemBg: 'transparent',
      darkSubMenuItemBg: 'transparent',
      darkItemSelectedBg: 'rgba(59,130,246,0.15)',
      darkItemHoverBg: 'rgba(59,130,246,0.08)',
      darkItemSelectedColor: '#60a5fa',
    },
    Table: {
      headerBg: '#0b1a35',
      headerColor: '#9db0ce',
      rowHoverBg: 'rgba(59,130,246,0.06)',
      borderColor: '#16294a',
    },
    Card: {
      colorBgContainer: '#0f1f3d',
    },
    Modal: {
      contentBg: '#0f1f3d',
      headerBg: '#0f1f3d',
    },
    Drawer: {
      colorBgElevated: '#0f1f3d',
    },
    Input: {
      colorBgContainer: '#0b1a35',
    },
    Select: {
      colorBgContainer: '#0b1a35',
    },
  },
};

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <ConfigProvider locale={zhCN} theme={theme}>
      <AntApp>
        <RouterProvider router={router} />
      </AntApp>
    </ConfigProvider>
  </React.StrictMode>,
);
