"""登录鉴权接口（Demo 简易版）。"""
from flask import Blueprint, request

from app.core.response import success, fail
from app.models.schemas import validate_login

bp = Blueprint("auth", __name__, url_prefix="/api")


@bp.post("/login")
def login():
    payload = request.get_json(silent=True) or {}
    ok, msg = validate_login(payload)
    if not ok:
        return fail(msg, code=10001)

    username = payload["username"]
    return success({
        "token": "mock-token-" + username,
        "user": {
            "username": username,
            "display_name": "演示用户 " + username,
            "role": "investigator",
        },
    })
