# Backend · 审讯辅助智能体平台 (Demo)

Flask 3 + Flask-CORS，内存 Mock 数据，零编译依赖。

## 启动

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1      # macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
python run.py
```

- 服务地址：http://localhost:8000
- 健康检查：http://localhost:8000/

## 目录

- `app/main.py`：入口
- `app/api/`：接口（auth / dashboard / cases / sessions）
- `app/agents/agent.py`：智能体五大模块（感知/规划/记忆/建议/报告）
- `app/mock_data/data.py`：案件/对话/建议等 mock 数据
- `app/core/response.py`：统一响应封装

## 统一响应

```json
{ "code": 0, "message": "success", "data": {} }
```
