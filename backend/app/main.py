"""Flask 入口。

注意：本项目从 FastAPI 降级为 Flask 是为了在中文路径 + 较新 Python 环境下
可零编译依赖地启动；接口路径、响应结构与前端完全兼容。
"""
from flask import Flask
from flask_cors import CORS

from app.core.response import success
from app.api import auth, dashboard, cases, sessions


def create_app() -> Flask:
    app = Flask(__name__)
    app.json.ensure_ascii = False  # type: ignore[attr-defined]
    CORS(app, resources={r"/*": {"origins": "*"}})

    @app.get("/")
    def root():
        return success({
            "name": "interrogation-assistant-demo",
            "version": "0.1.0",
            "disclaimer": "本平台为研究/教学演示，AI 仅提供辅助参考，不替代人工决策。",
        })

    app.register_blueprint(auth.bp)
    app.register_blueprint(dashboard.bp)
    app.register_blueprint(cases.bp)
    app.register_blueprint(sessions.bp)
    return app


app = create_app()
