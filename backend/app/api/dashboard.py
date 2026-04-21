"""首页驾驶舱接口。"""
from flask import Blueprint

from app.core.response import success
from app.mock_data.data import get_dashboard_summary

bp = Blueprint("dashboard", __name__, url_prefix="/api/dashboard")


@bp.get("/summary")
def dashboard_summary():
    return success(get_dashboard_summary())
