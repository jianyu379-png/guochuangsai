# Frontend · 审讯辅助智能体平台 (Demo)

Vite + React 18 + TypeScript + Ant Design 5 + ECharts。

## 启动

```powershell
npm install
npm run dev
```

- 前端地址：http://localhost:5173
- `/api` 已通过 Vite 代理到 `http://localhost:8000`

## 页面

| 路由 | 页面 |
|------|------|
| `/login` | 登录 |
| `/dashboard` | 驾驶舱 |
| `/cases` | 案件管理 |
| `/workbench/:sessionId` | 审讯工作台（核心） |
| `/report/:sessionId` | 讯后复盘报告 |

登录账号：任意用户名 / 任意密码。
