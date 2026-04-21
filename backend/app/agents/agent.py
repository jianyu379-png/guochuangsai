"""审讯辅助智能体 - 模块化实现（Demo 版）。

保留智能体分层概念，便于后续接入真实模型/多模态服务：

- PerceptionModule:  感知模块（接收多模态数据：视频/音频/文本）
- PlanningModule:    规划模块（根据当前阶段决定输出什么建议类型）
- MemoryModule:      记忆模块（维护当前案件上下文、历史对话摘要）
- SuggestionModule:  建议模块（生成下一步辅助建议 + 建议依据）
- ReportModule:      报告模块（讯后总结 / 关键点汇总）

重要合规说明：
本智能体只生成『辅助性、解释性、中立克制』建议，
不会输出任何威胁/诱导/强迫式讯问策略。
"""
from __future__ import annotations
from typing import Any, Dict, List, Optional
from datetime import datetime

from app.mock_data.data import (
    STAGES,
    SYSTEM_PROMPTS,
    SESSIONS_TRANSCRIPTS,
    SESSIONS_SUGGESTIONS,
    SESSIONS_STATE,
    get_case_by_id,
)


# ---------------- 感知模块 ----------------
class PerceptionModule:
    """接收多模态输入并标准化。当前 demo 只做简单抽取。"""

    @staticmethod
    def extract_signals(transcript: Dict[str, Any]) -> Dict[str, Any]:
        return {
            "text": transcript.get("text", ""),
            "emotion": transcript.get("emotion", 0.0),
            "stress": transcript.get("stress", 0.0),
            "heart_rate": transcript.get("heart_rate", 75),
            "risk": transcript.get("risk", "low"),
            "keywords": transcript.get("keywords", []),
        }


# ---------------- 规划模块 ----------------
class PlanningModule:
    """根据当前阶段决定本轮应输出哪类建议。"""

    STAGE_POLICY = {
        "preparation":  "核对身份、告知权利、保持中立",
        "rapport":      "建立沟通、观察状态、使用开放式提问",
        "core_inquiry": "围绕客观事实与时间线提问",
        "detail_probe": "对关键细节进行中性、非诱导式追问",
        "closing":      "确认笔录、回顾关键陈述",
    }

    @classmethod
    def get_policy(cls, stage_key: str) -> str:
        return cls.STAGE_POLICY.get(stage_key, "保持中立、客观、克制")


# ---------------- 记忆模块 ----------------
class MemoryModule:
    """基于会话 id 维护上下文（内存版，可替换为向量库）。"""

    @staticmethod
    def recent_context(session_id: str, limit: int = 4) -> List[Dict[str, Any]]:
        history = SESSIONS_TRANSCRIPTS.get(session_id, [])
        return history[-limit:]

    @staticmethod
    def summarize(session_id: str) -> Dict[str, Any]:
        history = SESSIONS_TRANSCRIPTS.get(session_id, [])
        if not history:
            return {"total": 0, "avg_emotion": 0, "avg_stress": 0, "risk_high_count": 0}

        n = len(history)
        avg_emotion = sum(h["emotion"] for h in history) / n
        avg_stress = sum(h["stress"] for h in history) / n
        risk_high = sum(1 for h in history if h["risk"] == "high")
        return {
            "total": n,
            "avg_emotion": round(avg_emotion, 3),
            "avg_stress": round(avg_stress, 3),
            "risk_high_count": risk_high,
        }


# ---------------- 建议模块 ----------------
class SuggestionModule:
    """基于感知 + 规划 + 记忆生成下一步辅助建议。"""

    @staticmethod
    def next_suggestion(session_id: str) -> Optional[Dict[str, Any]]:
        history = SESSIONS_TRANSCRIPTS.get(session_id, [])
        if not history:
            return None

        latest = history[-1]
        signals = PerceptionModule.extract_signals(latest)
        stage_key = latest.get("stage", "preparation")
        policy = PlanningModule.get_policy(stage_key)

        if signals["stress"] >= 0.6 or signals["risk"] == "high":
            content = "当事人压力水平较高，建议切换为低对抗、开放式中性问题，给予梳理空间，避免情绪升级。"
            evidence = f"压力值 {signals['stress']}、心率 {signals['heart_rate']}、风险等级 {signals['risk']}"
            level = "caution"
        elif signals["stress"] >= 0.4:
            content = "当前陈述与客观证据可能存在差异，建议围绕具体时间、地点与行为复核，使用中性措辞。"
            evidence = f"压力值 {signals['stress']}、关键词 {','.join(signals['keywords']) or '无'}"
            level = "warn"
        else:
            content = f"对话状态稳定，建议按 {policy} 推进，继续以开放式问题深化客观事实。"
            evidence = f"情绪 {signals['emotion']}、压力 {signals['stress']}、风险 {signals['risk']}"
            level = "info"

        return {
            "id": f"SG{datetime.now().strftime('%H%M%S')}",
            "transcript_id": latest["id"],
            "stage": stage_key,
            "content": content,
            "evidence": evidence,
            "level": level,
            "created_at": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        }


# ---------------- 报告模块 ----------------
class ReportModule:
    """生成讯后复盘报告（结构化）。"""

    @staticmethod
    def build_report(case_id: str) -> Dict[str, Any]:
        case = get_case_by_id(case_id)
        if not case:
            return {}

        session_id = case["session_id"]
        history = SESSIONS_TRANSCRIPTS.get(session_id, [])
        suggestions = SESSIONS_SUGGESTIONS.get(session_id, [])
        summary = MemoryModule.summarize(session_id)

        key_events: List[Dict[str, Any]] = []
        for h in history:
            if h["risk"] in ("medium", "high") or h["stress"] >= 0.5:
                key_events.append({
                    "timestamp": h["timestamp"],
                    "stage": h["stage"],
                    "speaker": h["speaker_name"],
                    "text": h["text"],
                    "reason": f"风险 {h['risk']} / 压力 {h['stress']}",
                })

        qa_highlights: List[Dict[str, Any]] = []
        for i in range(0, len(history) - 1, 2):
            q = history[i]
            a = history[i + 1] if i + 1 < len(history) else None
            if a and q["speaker"] == "interrogator":
                qa_highlights.append({
                    "question": q["text"],
                    "answer": a["text"],
                    "stage": a["stage"],
                    "risk": a["risk"],
                })

        emotion_curve = [
            {"timestamp": h["timestamp"], "emotion": h["emotion"], "stress": h["stress"]}
            for h in history
        ]

        stage_progress = []
        passed_stages = {h["stage"] for h in history}
        for s in STAGES:
            stage_progress.append({
                "key": s["key"],
                "title": s["title"],
                "passed": s["key"] in passed_stages,
                "sample_count": sum(1 for h in history if h["stage"] == s["key"]),
            })

        ai_summary = (
            f"本场审讯共记录对话 {summary['total']} 轮，平均情绪值 {summary['avg_emotion']}, "
            f"平均压力值 {summary['avg_stress']}, 高风险片段 {summary['risk_high_count']} 次。"
            " AI 建议：后续补充客观证据佐证，针对关键时间段进行进一步核实，所有建议均为辅助参考，最终判断以办案人员为准。"
        )

        return {
            "case": case,
            "summary": summary,
            "stage_progress": stage_progress,
            "emotion_curve": emotion_curve,
            "key_events": key_events,
            "qa_highlights": qa_highlights,
            "suggestions": suggestions,
            "ai_summary": ai_summary,
            "generated_at": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            "disclaimer": "本报告由辅助智能体自动生成，仅供办案人员参考，不作为执法依据。",
        }


# ---------------- 对外统一入口 ----------------
def get_system_prompt(stage_key: str) -> str:
    return SYSTEM_PROMPTS.get(stage_key, "保持中立、客观、克制，避免任何诱导性措辞。")


def get_current_stage(session_id: str) -> Dict[str, Any]:
    state = SESSIONS_STATE.get(session_id, {"current_stage_index": 0})
    idx = state.get("current_stage_index", 0)
    idx = max(0, min(idx, len(STAGES) - 1))
    stage = STAGES[idx]
    return {
        "index": idx,
        "key": stage["key"],
        "title": stage["title"],
        "desc": stage["desc"],
        "total": len(STAGES),
    }


def move_stage(session_id: str, direction: str) -> Dict[str, Any]:
    state = SESSIONS_STATE.setdefault(session_id, {"current_stage_index": 0})
    idx = state["current_stage_index"]
    if direction == "next":
        idx = min(idx + 1, len(STAGES) - 1)
    elif direction == "prev":
        idx = max(idx - 1, 0)
    state["current_stage_index"] = idx
    return get_current_stage(session_id)
