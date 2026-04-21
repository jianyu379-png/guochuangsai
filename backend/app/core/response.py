"""统一响应封装。

返回结构：{"code": 0, "message": "success", "data": {...}}
"""
from typing import Any
from flask import jsonify


def success(data: Any = None, message: str = "success"):
    return jsonify({"code": 0, "message": message, "data": data})


def fail(message: str = "error", code: int = 1, data: Any = None, status: int = 200):
    return jsonify({"code": code, "message": message, "data": data}), status
