# 审讯辅助智能体平台 · Demo

> 面向课程项目 / 比赛演示的 **多模态审讯辅助智能体** 简易平台。
> 本项目为 **研究型 / 演示型 / 辅助型** 平台，不是实际执法系统。
> 所有 AI 建议均为 **辅助性、中立性、可解释** 参考，不替代人工决策。

---

## 一、项目总体说明

### 1. 定位

一个面向审讯场景的 **多模态辅助智能体平台**，通过视频、音频、文本等信息，
给出 **实时辅助提示** 和 **讯后报告**，用于教学演示与业务闭环验证。

### 2. 核心理念

- **多模态感知**：文本 / 情绪 / 压力 / 心率（当前均为 mock）
- **结构化流程推进**：准备阶段 → 建立接触 → 核心提问 → 细节追问 → 结束总结
- **大模型式辅助建议**：当前为规则 mock，后续可接入真实 LLM
- **当前案件上下文记忆**：按 session 维护会话状态
- **可追溯、可复盘的报告**：结构化输出并支持导出

### 3. 合规红线（代码级约束）

- AI 建议模块只输出 **中立、解释性、辅助性** 建议
- 不生成威胁、诱导、强迫式讯问策略
- 每个生成结果都附带 **建议内容 + 建议依据**，保证可解释
- 所有页面均强制展示免责说明

### 4. 技术栈

| 层 | 技术 |
|----|------|
| 前端 | Vite + React 18 + TypeScript + Ant Design 5 + ECharts |
| 后端 | Python 3.8+ / Flask 3 + Flask-CORS（零编译依赖，Windows/中文路径友好） |
| 数据 | 内存 Mock（结构清晰，可无缝迁移至 PostgreSQL）|

> 备注：最初版本基于 FastAPI，为兼容 Windows + 中文路径 + 较新 Python（3.14 等环境下 pydantic_core 二进制 wheel 的 DLL 问题），切换为 Flask；接口路径与响应结构 **保持不变**，前端无需改动。

---

## 二、前端目录结构

```
frontend/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts                # 代理 /api → http://localhost:8000
└── src/
    ├── main.tsx                  # 入口（AntD + Router + 主题）
    ├── router.tsx                # 路由 + 登录守卫
    ├── vite-env.d.ts
    ├── layouts/
    │   └── MainLayout.tsx        # 顶栏 + 侧栏 + 内容区
    ├── pages/
    │   ├── Login/index.tsx       # 登录页
    │   ├── Dashboard/index.tsx   # 驾驶舱（卡片 + 趋势 + 最近案件）
    │   ├── Cases/index.tsx       # 案件管理（表格 + 新建 + 详情抽屉）
    │   ├── Workbench/index.tsx   # 审讯工作台（核心页面）
    │   └── Report/index.tsx      # 讯后复盘报告
    ├── services/
    │   ├── request.ts            # Axios 封装 + 统一响应/拦截
    │   └── api.ts                # 所有后端接口封装
    └── styles/
        └── global.css            # 深色主题 + 自定义面板/风险标签等
```

---

## 三、后端目录结构

```
backend/
├── requirements.txt
├── run.py                        # 本地启动入口
└── app/
    ├── main.py                   # FastAPI 入口（挂载路由 / CORS）
    ├── core/
    │   └── response.py           # 统一响应封装 {code, message, data}
    ├── models/
    │   └── schemas.py            # Pydantic 请求/响应模型
    ├── api/
    │   ├── auth.py               # POST /api/login
    │   ├── dashboard.py          # GET  /api/dashboard/summary
    │   ├── cases.py              # 案件相关
    │   └── sessions.py           # 转写 / 指标 / 建议 / 阶段 / 报告
    ├── agents/
    │   └── agent.py              # 智能体：感知/规划/记忆/建议/报告 五大模块
    └── mock_data/
        └── data.py               # 内置 2~3 个案件 + 多轮对话 + 建议 mock
```

---

## 四、后端 REST API 速览

所有接口统一返回：

```json
{ "code": 0, "message": "success", "data": {} }
```

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/login` | 登录（任意账号密码即可） |
| GET  | `/api/dashboard/summary` | 驾驶舱汇总 |
| GET  | `/api/cases` | 案件列表 |
| POST | `/api/cases` | 新建案件 |
| GET  | `/api/cases/{id}` | 案件详情 |
| GET  | `/api/sessions/{id}` | 会话信息（阶段/提示词/案件） |
| GET  | `/api/sessions/{id}/transcripts` | 实时转写 |
| GET  | `/api/sessions/{id}/metrics` | 多模态指标时间序列 |
| GET  | `/api/sessions/{id}/suggestions` | 历史建议 + 本轮最新建议 |
| GET  | `/api/sessions/{id}/stage` | 当前阶段 |
| POST | `/api/sessions/{id}/stage/move?direction=next\|prev` | 阶段切换 |
| GET  | `/api/sessions/{id}/report` | 讯后复盘报告 |

启动后可直接访问任意接口，例如 http://localhost:8000/api/cases

---

## 五、智能体核心逻辑（见 `backend/app/agents/agent.py`）

| 模块 | 说明 |
|------|------|
| **PerceptionModule** 感知 | 从转写中抽取文本、情绪、压力、心率、关键词等信号 |
| **PlanningModule** 规划 | 根据当前阶段给出对应的策略取向（preparation / rapport / core_inquiry / detail_probe / closing） |
| **MemoryModule** 记忆 | 以 `session_id` 为 key 维护上下文，并可做汇总（总轮数、平均情绪、平均压力、高风险数） |
| **SuggestionModule** 建议 | 融合以上信号生成 `{ content, evidence, level }` 的辅助建议 |
| **ReportModule** 报告 | 汇总阶段推进、情绪曲线、关键事件、问答摘要、AI 总结 |

> ⚠️ 所有建议生成路径都被限制在 **中立 / 克制 / 解释性** 范围内，不会输出任何威胁或诱导性话术模板。

---

## 六、启动步骤

### 0. 前置环境

- Node.js ≥ 18
- Python ≥ 3.10
- Windows PowerShell / macOS / Linux 均可

### 1. 启动后端

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1      # macOS/Linux 使用: source .venv/bin/activate
pip install -r requirements.txt
python run.py
```

- 后端启动在 `http://localhost:8000`
- 健康检查：`http://localhost:8000/`

### 2. 启动前端

新开一个终端：

```powershell
cd frontend
npm install
npm run dev
```

- 前端启动在 `http://localhost:5173`
- Vite 会把 `/api` 代理到 `http://localhost:8000`

### 3. 登录

打开 `http://localhost:5173` → 任意账号/密码（默认 `demo / 123456`）→ 登录。

### 4. 演示路径（建议按此顺序演示）

1. **驾驶舱**：卡片指标 + 7 日趋势 + 最近案件
2. **案件管理**：查看列表 / 新建 / 详情抽屉
3. 点击任一案件 → **审讯工作台**（核心页面）
   - 左侧：视频占位、实时转写（关键词高亮、风险标签、情绪压力心率）
   - 右侧：当前阶段、AI 建议（**建议内容 + 建议依据**）、系统提示词、指标趋势图
   - 底部：结构化流程步骤条，点击 **下一步 / 上一步** 切换阶段
4. 右上角「查看复盘」→ **讯后复盘报告**
   - 基本信息、阶段推进、情绪压力曲线、关键事件、问答摘要、AI 总结
   - 支持「打印报告 / 导出报告（JSON）」

---

## 七、Mock 数据说明

位于 `backend/app/mock_data/data.py`，内置：

- 3 个案件（进行中 / 已完成 / 待审讯 各 1）
- 每个案件对应一个 `session_id`
- 多轮对话，每轮含：时间戳、发言人、文本、关键词、情绪值（-1~1）、压力值（0~1）、心率、风险等级、阶段
- 配套 AI 建议 mock（**content + evidence + level** 三字段）
- 5 个阶段定义与对应的系统提示词

---

## 八、下一步如何接入真实模型 / 真实多模态服务

本项目在结构上已预留清晰的接入点，建议按以下顺序迭代：

### 1. 数据层（`mock_data/data.py` → PostgreSQL）

- 新增 `app/db/` 目录：SQLAlchemy + Alembic
- 建表：`cases`、`sessions`、`transcripts`、`suggestions`、`reports`
- 将 `data.py` 中的字典操作替换为 Repository 模式；接口签名不变

### 2. 感知层（PerceptionModule）

- **音频 → 文本**：接入 Whisper / FunASR / 讯飞听写，落到 `transcripts`
- **情绪/压力**：
  - 语音：OpenSMILE / wav2vec2 情绪分类
  - 视频：MediaPipe + 表情识别（AU）/ 微表情模型
  - 文本：情感分类模型（如 Erlangshen / Qwen 情绪提示词）
- **心率**：rPPG（基于人脸视频）/ 可穿戴设备接入
- 接入后，`PerceptionModule.extract_signals` 将从真实服务拉取而非直接读 mock 字段

### 3. 规划 + 建议层（PlanningModule / SuggestionModule）

- 引入 LLM（Qwen / GPT / DeepSeek）做"建议生成"：
  - 输入：当前阶段 + 最近 K 条转写 + 最近指标
  - 输出：**必须**满足 `{content, evidence, level}` 的结构化 JSON
  - 使用**系统提示词 + few-shot + 输出约束**，**禁止诱导式话术**
- 建议通过 **白名单规则后置过滤器** 再次校验输出合规，不合规则回退到规则 fallback

### 4. 记忆层（MemoryModule）

- 短期记忆：最近 N 轮转写（当前实现）
- 长期记忆：向量库（Milvus / Chroma），对跨会话的案件知识/证据做检索增强
- 事件记忆：基于规则打标，如"出现前后矛盾""时间线不一致"

### 5. 实时化

- 目前前端是"按需拉取"，后续可升级为 WebSocket：
  - `/ws/sessions/{id}` 推送新的转写、指标、建议
  - 前端工作台自动滚动并高亮新建议

### 6. 安全与合规

- 登录接入 JWT / OAuth2；按角色控制案件可见范围
- 所有 AI 生成内容落盘、可审计；提供"人工否决/采纳"标记
- 提供"建议生成原因链（trace）"展示，满足可解释性要求

### 7. 工程化

- 前端：增加 Umi Max / 或继续 Vite + 模块化；生产环境用 Nginx 反代
- 后端：Gunicorn + Uvicorn worker；Docker Compose 编排
- 监控：Prometheus + Grafana；对模型延迟与合规拦截率做度量

---

## 九、免责声明

- 本项目仅用于 **课程教学、比赛演示、研究探讨**。
- 所有数据为虚构 mock，不涉及任何真实案件或当事人。
- AI 模块输出仅为辅助参考，**不得** 作为执法依据或对个人做定性判断。
- 使用者应遵守所在国家 / 地区的法律法规与职业伦理规范。
