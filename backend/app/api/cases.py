"""案件相关接口。"""
from flask import Blueprint, request

from app.core.response import success, fail
from app.models.schemas import validate_case_create
from app.mock_data.data import CASES, add_case, get_case_by_id

bp = Blueprint("cases", __name__, url_prefix="/api/cases")


@bp.get("")
def list_cases():
    return success({"list": CASES, "total": len(CASES)})


@bp.post("")
def create_case():
    payload = request.get_json(silent=True) or {}
    ok, msg = validate_case_create(payload)
    if not ok:
        return fail(msg, code=10001)
    case = add_case(payload)
    return success(case, message="新建案件成功")


@bp.get("/<case_id>")
def case_detail(case_id):
    case = get_case_by_id(case_id)
    if not case:
        return fail("案件不存在", code=10404)
    return success(case)
