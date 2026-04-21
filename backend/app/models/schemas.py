"""请求参数简单校验工具（Flask 版）。

不再依赖 Pydantic，仅提供基本的 dict 字段校验。
"""
from typing import Any, Dict, Tuple


def validate_login(payload: Dict[str, Any]) -> Tuple[bool, str]:
    if not isinstance(payload, dict):
        return False, "请求体格式错误"
    if not payload.get("username"):
        return False, "用户名不能为空"
    if not payload.get("password"):
        return False, "密码不能为空"
    return True, ""


def validate_case_create(payload: Dict[str, Any]) -> Tuple[bool, str]:
    if not isinstance(payload, dict):
        return False, "请求体格式错误"
    for field in ("name", "case_type", "suspect_name"):
        if not payload.get(field):
            return False, f"缺少必填字段：{field}"
    return True, ""
