import React, { useEffect, useMemo, useState } from 'react';
import { Steps, Button, Tag, Space, Tooltip, Empty } from 'antd';
import { useParams, useNavigate } from 'react-router-dom';
import {
  VideoCameraOutlined,
  AudioOutlined,
  BulbOutlined,
  ThunderboltOutlined,
  FileTextOutlined,
  LeftOutlined,
  RightOutlined,
} from '@ant-design/icons';
import ReactECharts from 'echarts-for-react';
import {
  fetchSession,
  fetchTranscripts,
  fetchMetrics,
  fetchSuggestions,
  moveStage,
} from '@/services/api';

const riskCls: Record<string, string> = {
  low: 'tag-risk-low',
  medium: 'tag-risk-medium',
  high: 'tag-risk-high',
};
const riskText: Record<string, string> = { low: '低风险', medium: '中风险', high: '高风险' };

const levelLabel: Record<string, { color: string; text: string }> = {
  info: { color: 'blue', text: '提示' },
  warn: { color: 'gold', text: '注意' },
  caution: { color: 'red', text: '警示' },
};

const Workbench: React.FC = () => {
  const { sessionId = '' } = useParams();
  const nav = useNavigate();

  const [session, setSession] = useState<any>(null);
  const [transcripts, setTranscripts] = useState<any[]>([]);
  const [metrics, setMetrics] = useState<any>(null);
  const [suggestions, setSuggestions] = useState<any>({ history: [], latest: null });
  const [loading, setLoading] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [s, t, m, g]: any = await Promise.all([
        fetchSession(sessionId),
        fetchTranscripts(sessionId),
        fetchMetrics(sessionId),
        fetchSuggestions(sessionId),
      ]);
      setSession(s);
      setTranscripts(t.list || []);
      setMetrics(m);
      setSuggestions(g);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (sessionId) loadAll();
  }, [sessionId]);

  const handleMove = async (direction: 'next' | 'prev') => {
    await moveStage(sessionId, direction);
    loadAll();
  };

  const highlight = (text: string, keywords: string[] = []) => {
    if (!keywords.length) return text;
    const pattern = new RegExp(`(${keywords.map((k) => k.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&')).join('|')})`, 'g');
    const parts = text.split(pattern);
    return parts.map((p, i) =>
      keywords.includes(p) ? (
        <span key={i} className="kw">
          {p}
        </span>
      ) : (
        <span key={i}>{p}</span>
      ),
    );
  };

  const metricOption = useMemo(() => {
    const series = metrics?.series || [];
    return {
      grid: { top: 30, left: 35, right: 20, bottom: 26 },
      tooltip: {
        trigger: 'axis',
        backgroundColor: '#0f1f3d',
        borderColor: '#1e3a5f',
        textStyle: { color: '#e6edf7' },
      },
      legend: {
        data: ['情绪', '压力', '心率'],
        textStyle: { color: '#9db0ce' },
        top: 0,
      },
      xAxis: {
        type: 'category',
        data: series.map((_: any, i: number) => `#${i + 1}`),
        axisLabel: { color: '#9db0ce' },
        axisLine: { lineStyle: { color: '#1e3a5f' } },
      },
      yAxis: [
        {
          type: 'value',
          min: -1,
          max: 1,
          splitLine: { lineStyle: { color: '#16294a' } },
          axisLabel: { color: '#9db0ce' },
        },
        {
          type: 'value',
          min: 50,
          max: 130,
          splitLine: { show: false },
          axisLabel: { color: '#9db0ce' },
        },
      ],
      series: [
        {
          name: '情绪',
          type: 'line',
          smooth: true,
          data: series.map((s: any) => s.emotion),
          itemStyle: { color: '#22d3ee' },
          lineStyle: { width: 2, shadowColor: 'rgba(34,211,238,0.4)', shadowBlur: 8 },
        },
        {
          name: '压力',
          type: 'line',
          smooth: true,
          data: series.map((s: any) => s.stress),
          itemStyle: { color: '#fbbf24' },
          lineStyle: { width: 2, shadowColor: 'rgba(251,191,36,0.4)', shadowBlur: 8 },
        },
        {
          name: '心率',
          type: 'line',
          smooth: true,
          yAxisIndex: 1,
          data: series.map((s: any) => s.heart_rate),
          itemStyle: { color: '#f87171' },
          lineStyle: { width: 2, shadowColor: 'rgba(248,113,113,0.4)', shadowBlur: 8 },
        },
      ],
    };
  }, [metrics]);

  const stage = session?.stage;
  const stages = session?.stages || [];
  const systemPrompt = session?.system_prompt;
  const latest = suggestions?.latest;
  const history = suggestions?.history || [];

  return (
    <div className="workbench-wrap" style={{ margin: -20, marginTop: -20 }}>
      {/* 顶部信息条 */}
      <div
        style={{
          background: 'linear-gradient(90deg, #050d1f, #0a1628)',
          borderBottom: '1px solid #16294a',
          padding: '12px 20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          boxShadow: '0 1px 0 rgba(34,211,238,0.12)',
        }}
      >
        <div>
          <Space size="middle">
            <span style={{ color: '#e6edf7', fontSize: 15, fontWeight: 600, letterSpacing: 0.5 }}>
              {session?.case?.name || '审讯工作台'}
            </span>
            <span style={{ color: '#9db0ce', fontSize: 12 }}>
              案件编号：{session?.case?.id}
            </span>
            <span style={{ color: '#9db0ce', fontSize: 12 }}>
              嫌疑人：{session?.case?.suspect_name}
            </span>
            {metrics?.risk_level && (
              <span className={riskCls[metrics.risk_level]}>
                当前风险：{riskText[metrics.risk_level]}
              </span>
            )}
          </Space>
        </div>
        <Space>
          <Button size="small" onClick={loadAll} loading={loading}>
            刷新
          </Button>
          <Button size="small" icon={<FileTextOutlined />} onClick={() => nav(`/report/${sessionId}`)}>
            查看复盘
          </Button>
        </Space>
      </div>

      <div className="workbench-body">
        {/* 左侧 */}
        <div className="workbench-left">
          <div className="panel" style={{ padding: 12 }}>
            <div className="panel-title">
              <span>
                <span className="bar" />
                <VideoCameraOutlined /> 审讯视频 · 实时画面（占位）
              </span>
              <Tag color="processing">Demo</Tag>
            </div>
            <div className="video-box" style={{ height: 260 }}>
              <div className="meta">通道 01 · 1080p · 正对主审位</div>
              <div className="rec">
                <span className="dot" />
                REC · 00:42:18
              </div>
              <div className="ring">
                <VideoCameraOutlined style={{ fontSize: 32 }} />
              </div>
            </div>
          </div>

          <div className="panel" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div className="panel-title">
              <span>
                <span className="bar" />
                <AudioOutlined /> 实时转写 · 对话记录
              </span>
              <span style={{ color: '#9db0ce', fontSize: 12 }}>
                共 {transcripts.length} 条
              </span>
            </div>

            <div className="transcript-list">
              {transcripts.length === 0 && (
                <Empty description={<span style={{ color: '#94a3b8' }}>暂无转写数据</span>} />
              )}
              {transcripts.map((t) => (
                <div key={t.id} className={`transcript-item speaker-${t.speaker}`}>
                  <div className="head">
                    <span>
                      <span className="speaker">{t.speaker_name}</span>
                      <span style={{ marginLeft: 8 }}>{t.timestamp}</span>
                    </span>
                    <span>
                      <span className={riskCls[t.risk]} style={{ marginRight: 6 }}>
                        {riskText[t.risk]}
                      </span>
                      <Tooltip title={`情绪 ${t.emotion} / 压力 ${t.stress} / 心率 ${t.heart_rate}`}>
                        <span style={{ color: '#94a3b8' }}>
                          压 {t.stress.toFixed(2)} · 心 {t.heart_rate}
                        </span>
                      </Tooltip>
                    </span>
                  </div>
                  <div className="text">{highlight(t.text, t.keywords)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 右侧 */}
        <div className="workbench-right">
          <div className="panel">
            <div className="panel-title">
              <span>
                <span className="bar" />
                当前阶段
              </span>
            </div>
            {stage ? (
              <div>
                <div style={{ color: '#e6edf7', fontSize: 18, fontWeight: 600, textShadow: '0 0 12px rgba(59,130,246,0.25)' }}>
                  {stage.index + 1}. {stage.title}
                </div>
                <div style={{ color: '#9db0ce', fontSize: 13, marginTop: 6 }}>{stage.desc}</div>
              </div>
            ) : (
              <div style={{ color: '#94a3b8' }}>-</div>
            )}
          </div>

          <div className="panel">
            <div className="panel-title">
              <span>
                <span className="bar" />
                <BulbOutlined /> AI 辅助建议
              </span>
              <Tag color="blue">仅供参考</Tag>
            </div>

            {latest ? (
              <div className={`suggestion-card level-${latest.level}`}>
                <div className="sc-title">
                  <Tag color={levelLabel[latest.level]?.color}>{levelLabel[latest.level]?.text}</Tag>
                  <span style={{ marginLeft: 6, color: '#94a3b8' }}>{latest.created_at}</span>
                </div>
                <div className="sc-content">建议内容：{latest.content}</div>
                <div className="sc-evidence">建议依据：{latest.evidence}</div>
              </div>
            ) : (
              <Empty description={<span style={{ color: '#94a3b8' }}>暂无建议</span>} />
            )}

            {history.length > 0 && (
              <div style={{ marginTop: 6, maxHeight: 140, overflowY: 'auto' }}>
                <div style={{ color: '#94a3b8', fontSize: 12, marginBottom: 4 }}>历史建议</div>
                {history.slice(-5).reverse().map((s: any) => (
                  <div key={s.id} className={`suggestion-card level-${s.level}`} style={{ padding: 8 }}>
                    <div className="sc-content" style={{ fontSize: 13 }}>{s.content}</div>
                    <div className="sc-evidence">{s.evidence}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="panel">
            <div className="panel-title">
              <span>
                <span className="bar" />
                <ThunderboltOutlined /> 系统提示词
              </span>
            </div>
            <div style={{ color: '#cfd8ea', fontSize: 13, lineHeight: 1.7 }}>
              {systemPrompt || '当前阶段暂无提示词。'}
            </div>
          </div>

          <div className="panel" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div className="panel-title">
              <span>
                <span className="bar" />
                多模态指标趋势
              </span>
            </div>
            <div style={{ flex: 1, minHeight: 200 }}>
              {metrics?.series?.length ? (
                <ReactECharts option={metricOption} style={{ height: '100%', minHeight: 200 }} />
              ) : (
                <Empty description={<span style={{ color: '#94a3b8' }}>暂无指标数据</span>} />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 底部：结构化流程步骤条 */}
      <div className="workbench-footer">
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <div style={{ flex: 1 }}>
            <Steps
              current={stage?.index ?? 0}
              size="small"
              items={stages.map((s: any) => ({ title: s.title, description: s.desc }))}
            />
          </div>
          <Space>
            <Button icon={<LeftOutlined />} onClick={() => handleMove('prev')}>
              上一步
            </Button>
            <Button type="primary" icon={<RightOutlined />} onClick={() => handleMove('next')}>
              下一步
            </Button>
          </Space>
        </div>
      </div>
    </div>
  );
};

export default Workbench;
