"""Mock 数据仓库（内存态）。

结构清晰、命名规范，便于后续迁移到 PostgreSQL。
"""
from __future__ import annotations
from datetime import datetime, timedelta
from typing import Dict, List, Any
import copy
import uuid


# ============ 流程阶段定义 ============
STAGES: List[Dict[str, str]] = [
    {"key": "preparation",  "title": "准备阶段",   "desc": "资料核对、环境准备、权利告知"},
    {"key": "rapport",      "title": "建立接触",   "desc": "基础询问、建立沟通氛围"},
    {"key": "core_inquiry", "title": "核心提问",   "desc": "围绕案件事实核心展开询问"},
    {"key": "detail_probe", "title": "细节追问",   "desc": "时间、地点、动机等细节澄清"},
    {"key": "closing",      "title": "结束总结",   "desc": "回顾确认、形成笔录"},
]


def _now_offset(minutes: int) -> str:
    return (datetime.now() - timedelta(minutes=minutes)).strftime("%Y-%m-%d %H:%M:%S")


# ============ 案件数据 ============
CASES: List[Dict[str, Any]] = [
    {
        "id": "C20260418001",
        "name": "某物流园区盗窃案",
        "case_type": "盗窃",
        "suspect_name": "张某某",
        "suspect_gender": "男",
        "suspect_age": 34,
        "status": "进行中",
        "created_at": "2026-04-18 09:12:00",
        "description": "2026 年 4 月某物流园区夜间仓库被盗，涉案金额约 3.2 万元。",
        "session_id": "S20260418001",
    },
    {
        "id": "C20260420002",
        "name": "网络诈骗协作案",
        "case_type": "诈骗",
        "suspect_name": "李某",
        "suspect_gender": "男",
        "suspect_age": 27,
        "status": "已完成",
        "created_at": "2026-04-20 14:05:00",
        "description": "疑似参与跨区域电信网络诈骗团伙资金转移环节。",
        "session_id": "S20260420002",
    },
    {
        "id": "C20260421003",
        "name": "企业财务挪用案",
        "case_type": "职务侵占",
        "suspect_name": "王某某",
        "suspect_gender": "女",
        "suspect_age": 41,
        "status": "待审讯",
        "created_at": "2026-04-21 08:40:00",
        "description": "某公司财务主管涉嫌挪用资金用于个人投资。",
        "session_id": "S20260421003",
    },
]


# ============ 审讯对话数据 ============
# 每条记录包含：发言人、文本、关键词、情绪、压力、心率、风险、阶段
SESSIONS_TRANSCRIPTS: Dict[str, List[Dict[str, Any]]] = {
    "S20260418001": [
        {
            "id": "T001", "timestamp": _now_offset(42),
            "speaker": "interrogator", "speaker_name": "主审员",
            "text": "请先确认一下你的基本信息，姓名、年龄、工作单位。",
            "keywords": ["基本信息"], "emotion": 0.1, "stress": 0.15,
            "heart_rate": 78, "risk": "low", "stage": "preparation",
        },
        {
            "id": "T002", "timestamp": _now_offset(41),
            "speaker": "suspect", "speaker_name": "张某某",
            "text": "我叫张某某，今年三十四岁，在物流园做装卸工。",
            "keywords": ["张某某", "装卸工"], "emotion": 0.0, "stress": 0.22,
            "heart_rate": 82, "risk": "low", "stage": "preparation",
        },
        {
            "id": "T003", "timestamp": _now_offset(38),
            "speaker": "interrogator", "speaker_name": "主审员",
            "text": "4 月 15 日晚上九点到十一点之间，你在什么地方？",
            "keywords": ["4月15日", "晚上九点", "十一点"],
            "emotion": 0.0, "stress": 0.2, "heart_rate": 80,
            "risk": "low", "stage": "rapport",
        },
        {
            "id": "T004", "timestamp": _now_offset(37),
            "speaker": "suspect", "speaker_name": "张某某",
            "text": "那天……那天我好像在宿舍，没有出去。",
            "keywords": ["宿舍"], "emotion": -0.15, "stress": 0.45,
            "heart_rate": 92, "risk": "medium", "stage": "rapport",
        },
        {
            "id": "T005", "timestamp": _now_offset(32),
            "speaker": "interrogator", "speaker_name": "主审员",
            "text": "监控显示 9 点 40 分你从 3 号门出去了，能回忆一下吗？",
            "keywords": ["监控", "3号门", "9点40分"],
            "emotion": 0.0, "stress": 0.25, "heart_rate": 81,
            "risk": "medium", "stage": "core_inquiry",
        },
        {
            "id": "T006", "timestamp": _now_offset(30),
            "speaker": "suspect", "speaker_name": "张某某",
            "text": "哦……对，出去买过烟，一下就回来了。",
            "keywords": ["买烟"], "emotion": -0.3, "stress": 0.62,
            "heart_rate": 101, "risk": "high", "stage": "core_inquiry",
        },
        {
            "id": "T007", "timestamp": _now_offset(25),
            "speaker": "interrogator", "speaker_name": "主审员",
            "text": "能否详细说明当晚从 9 点 40 到 10 点 50 之间的具体去向？",
            "keywords": ["9点40", "10点50", "去向"],
            "emotion": 0.0, "stress": 0.3, "heart_rate": 82,
            "risk": "high", "stage": "detail_probe",
        },
        {
            "id": "T008", "timestamp": _now_offset(23),
            "speaker": "suspect", "speaker_name": "张某某",
            "text": "我、我记不太清了，可能是在附近转了一下。",
            "keywords": ["记不清"], "emotion": -0.4, "stress": 0.71,
            "heart_rate": 108, "risk": "high", "stage": "detail_probe",
        },
    ],
    "S20260420002": [
        {
            "id": "T101", "timestamp": "2026-04-20 14:12:00",
            "speaker": "interrogator", "speaker_name": "主审员",
            "text": "请说明你的工作性质以及资金往来方式。",
            "keywords": ["工作", "资金往来"], "emotion": 0.0, "stress": 0.15,
            "heart_rate": 76, "risk": "low", "stage": "preparation",
        },
        {
            "id": "T102", "timestamp": "2026-04-20 14:14:00",
            "speaker": "suspect", "speaker_name": "李某",
            "text": "我只是帮朋友转账，具体做什么我不清楚。",
            "keywords": ["帮朋友", "转账"], "emotion": -0.1, "stress": 0.3,
            "heart_rate": 85, "risk": "medium", "stage": "core_inquiry",
        },
        {
            "id": "T103", "timestamp": "2026-04-20 14:22:00",
            "speaker": "interrogator", "speaker_name": "主审员",
            "text": "近三个月你的银行账户共流入 87 万元，能说明来源吗？",
            "keywords": ["87万", "银行账户", "流入"],
            "emotion": 0.0, "stress": 0.3, "heart_rate": 80,
            "risk": "high", "stage": "detail_probe",
        },
        {
            "id": "T104", "timestamp": "2026-04-20 14:23:30",
            "speaker": "suspect", "speaker_name": "李某",
            "text": "这……这都是朋友之间的周转，我没办法一一说清。",
            "keywords": ["周转"], "emotion": -0.35, "stress": 0.68,
            "heart_rate": 104, "risk": "high", "stage": "detail_probe",
        },
    ],
    "S20260421003": [],
}


# ============ AI 建议（基于上下文 mock 生成） ============
SESSIONS_SUGGESTIONS: Dict[str, List[Dict[str, Any]]] = {
    "S20260418001": [
        {
            "id": "SG001",
            "transcript_id": "T004",
            "stage": "rapport",
            "content": "对方在陈述不在场信息时出现停顿，建议围绕时间线继续客观澄清，避免诱导性提问。",
            "evidence": "语速下降 22%、停顿次数增加、出现语气词『那天……那天』",
            "level": "info",
            "created_at": _now_offset(40),
        },
        {
            "id": "SG002",
            "transcript_id": "T006",
            "stage": "core_inquiry",
            "content": "当前陈述与监控证据存在明显差异，建议请当事人复述具体时间点行动，并出示客观证据以核实。",
            "evidence": "压力值上升至 0.62、心率升至 101、陈述与监控画面不一致",
            "level": "warn",
            "created_at": _now_offset(29),
        },
        {
            "id": "SG003",
            "transcript_id": "T008",
            "stage": "detail_probe",
            "content": "对方连续使用模糊表述，建议切换为细节性、中性开放式问题，给予合理回忆空间，避免对抗升级。",
            "evidence": "负面情绪 -0.4、压力值 0.71、回答重复度升高、出现记忆不确定语义",
            "level": "caution",
            "created_at": _now_offset(22),
        },
    ],
    "S20260420002": [
        {
            "id": "SG101",
            "transcript_id": "T102",
            "stage": "core_inquiry",
            "content": "当事人使用『帮朋友』做概括性解释，建议逐笔核对大额转账对应关系与时间节点。",
            "evidence": "回答粒度过粗、未涉及具体人员关系、压力小幅上升",
            "level": "info",
            "created_at": "2026-04-20 14:15:00",
        },
        {
            "id": "SG102",
            "transcript_id": "T104",
            "stage": "detail_probe",
            "content": "面对具体金额时情绪和压力明显上升，建议先稳定对话节奏，引导当事人自主说明资金用途。",
            "evidence": "情绪 -0.35、压力 0.68、心率 104、出现回避性语言",
            "level": "warn",
            "created_at": "2026-04-20 14:24:00",
        },
    ],
    "S20260421003": [],
}


# ============ 系统提示词（供审讯人员参考的克制型提示） ============
SYSTEM_PROMPTS: Dict[str, str] = {
    "preparation":  "本阶段建议：核对身份信息、告知权利与义务，保持中立、克制，避免先入为主。",
    "rapport":      "本阶段建议：以开放式问题建立沟通，观察基础情绪与配合度，不作价值评判。",
    "core_inquiry": "本阶段建议：围绕案件客观事实提问，优先采用『谁/何时/何地/做了什么』结构。",
    "detail_probe": "本阶段建议：基于已有陈述追问细节，使用中性措辞，避免诱导性或封闭式假设。",
    "closing":      "本阶段建议：回顾关键陈述并请当事人确认，形成可核查的笔录内容。",
}


# ============ 会话当前阶段 ============
SESSIONS_STATE: Dict[str, Dict[str, Any]] = {
    "S20260418001": {"current_stage_index": 3, "started_at": _now_offset(45)},
    "S20260420002": {"current_stage_index": 4, "started_at": "2026-04-20 14:10:00"},
    "S20260421003": {"current_stage_index": 0, "started_at": None},
}


# ============ 公用查询方法 ============
def get_case_by_id(case_id: str):
    for c in CASES:
        if c["id"] == case_id:
            return c
    return None


def add_case(payload: Dict[str, Any]) -> Dict[str, Any]:
    new_id = f"C{datetime.now().strftime('%Y%m%d%H%M%S')}"
    session_id = f"S{datetime.now().strftime('%Y%m%d%H%M%S')}"
    case = {
        "id": new_id,
        "name": payload.get("name"),
        "case_type": payload.get("case_type"),
        "suspect_name": payload.get("suspect_name"),
        "suspect_gender": payload.get("suspect_gender", "未填写"),
        "suspect_age": payload.get("suspect_age", 0),
        "status": "待审讯",
        "created_at": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        "description": payload.get("description", ""),
        "session_id": session_id,
    }
    CASES.insert(0, case)
    SESSIONS_TRANSCRIPTS[session_id] = []
    SESSIONS_SUGGESTIONS[session_id] = []
    SESSIONS_STATE[session_id] = {"current_stage_index": 0, "started_at": None}
    return case


def get_dashboard_summary() -> Dict[str, Any]:
    today_count = sum(1 for c in CASES if c["created_at"].startswith(datetime.now().strftime("%Y-%m-%d")))
    ongoing = sum(1 for c in CASES if c["status"] == "进行中")
    reports = sum(1 for c in CASES if c["status"] == "已完成")
    high_risk = 0
    for sid, items in SESSIONS_TRANSCRIPTS.items():
        high_risk += sum(1 for it in items if it["risk"] == "high")

    return {
        "today_sessions": max(today_count, 3),
        "ongoing_sessions": max(ongoing, 1),
        "report_count": max(reports, 2),
        "high_risk_alerts": max(high_risk, 4),
        "recent_cases": copy.deepcopy(CASES[:5]),
        "trend": [
            {"date": "04-15", "sessions": 2, "alerts": 1},
            {"date": "04-16", "sessions": 3, "alerts": 2},
            {"date": "04-17", "sessions": 4, "alerts": 3},
            {"date": "04-18", "sessions": 5, "alerts": 4},
            {"date": "04-19", "sessions": 3, "alerts": 2},
            {"date": "04-20", "sessions": 6, "alerts": 5},
            {"date": "04-21", "sessions": 4, "alerts": 3},
        ],
    }
