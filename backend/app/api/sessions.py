"""审讯会话相关接口 —— 转写 / 指标 / 建议 / 阶段 / 报告。"""
from flask import Blueprint, request

from app.core.response import success, fail
from app.mock_data.data import (
    SESSIONS_TRANSCRIPTS,
    SESSIONS_SUGGESTIONS,
    STAGES,
    CASES,
)
from app.agents.agent import (
    get_system_prompt,
    get_current_stage,
    move_stage,
    SuggestionModule,
    MemoryModule,
    ReportModule,
)

bp = Blueprint("sessions", __name__, url_prefix="/api/sessions")


def _find_case_by_session(session_id: str):
    for c in CASES:
        if c.get("session_id") == session_id:
            return c
    return None


@bp.get("/<session_id>")
def session_info(session_id):
    case = _find_case_by_session(session_id)
    if not case:
        return fail("会话不存在", code=10404)
    stage = get_current_stage(session_id)
    return success({
        "session_id": session_id,
        "case": case,
        "stage": stage,
        "stages": STAGES,
        "system_prompt": get_system_prompt(stage["key"]),
        "summary": MemoryModule.summarize(session_id),
    })


@bp.get("/<session_id>/transcripts")
def session_transcripts(session_id):
    items = SESSIONS_TRANSCRIPTS.get(session_id, [])
    return success({"list": items, "total": len(items)})


@bp.get("/<session_id>/metrics")
def session_metrics(session_id):
    items = SESSIONS_TRANSCRIPTS.get(session_id, [])
    metrics = [
        {
            "timestamp": it["timestamp"],
            "emotion": it["emotion"],
            "stress": it["stress"],
            "heart_rate": it["heart_rate"],
            "risk": it["risk"],
            "speaker": it["speaker_name"],
        }
        for it in items
    ]
    latest = metrics[-1] if metrics else None
    risk_level = "low"
    if latest:
        if latest["stress"] >= 0.6 or latest["risk"] == "high":
            risk_level = "high"
        elif latest["stress"] >= 0.4 or latest["risk"] == "medium":
            risk_level = "medium"
    return success({
        "series": metrics,
        "latest": latest,
        "risk_level": risk_level,
    })


@bp.get("/<session_id>/suggestions")
def session_suggestions(session_id):
    items = SESSIONS_SUGGESTIONS.get(session_id, [])
    auto = SuggestionModule.next_suggestion(session_id)
    return success({
        "history": items,
        "latest": auto or (items[-1] if items else None),
    })


@bp.get("/<session_id>/stage")
def session_stage(session_id):
    current = get_current_stage(session_id)
    return success({
        "current": current,
        "stages": STAGES,
        "system_prompt": get_system_prompt(current["key"]),
    })


@bp.post("/<session_id>/stage/move")
def session_stage_move(session_id):
    direction = request.args.get("direction", "next")
    if direction not in ("next", "prev"):
        return fail("direction 仅支持 next / prev", code=10002)
    current = move_stage(session_id, direction)
    return success({
        "current": current,
        "system_prompt": get_system_prompt(current["key"]),
    })


@bp.get("/<session_id>/report")
def session_report(session_id):
    case = _find_case_by_session(session_id)
    if not case:
        return fail("会话不存在", code=10404)
    report = ReportModule.build_report(case["id"])
    return success(report)
