import React, { useEffect, useState } from 'react';
import { Button, Tag, Descriptions, Table, Space, Empty, Steps } from 'antd';
import { PrinterOutlined, DownloadOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import ReactECharts from 'echarts-for-react';
import { fetchReport } from '@/services/api';

const riskColor: Record<string, string> = { low: 'green', medium: 'gold', high: 'red' };
const riskText: Record<string, string> = { low: '低', medium: '中', high: '高' };

const Report: React.FC = () => {
  const { sessionId = '' } = useParams();
  const nav = useNavigate();
  const [report, setReport] = useState<any>(null);

  useEffect(() => {
    fetchReport(sessionId).then((res: any) => setReport(res));
  }, [sessionId]);

  if (!report || !report.case) {
    return <Empty description={<span style={{ color: '#94a3b8' }}>加载中或暂无报告数据</span>} />;
  }

  const emotionOption = {
    grid: { top: 30, left: 40, right: 20, bottom: 40 },
    tooltip: {
      trigger: 'axis',
      backgroundColor: '#0f1f3d',
      borderColor: '#1e3a5f',
      textStyle: { color: '#e6edf7' },
    },
    legend: { data: ['情绪值', '压力值'], textStyle: { color: '#9db0ce' }, top: 0 },
    xAxis: {
      type: 'category',
      data: report.emotion_curve.map((_: any, i: number) => `#${i + 1}`),
      axisLabel: { color: '#9db0ce' },
      axisLine: { lineStyle: { color: '#1e3a5f' } },
    },
    yAxis: {
      type: 'value',
      splitLine: { lineStyle: { color: '#16294a' } },
      axisLabel: { color: '#9db0ce' },
    },
    series: [
      {
        name: '情绪值',
        type: 'line',
        smooth: true,
        data: report.emotion_curve.map((s: any) => s.emotion),
        itemStyle: { color: '#22d3ee' },
        lineStyle: { width: 2, shadowColor: 'rgba(34,211,238,0.4)', shadowBlur: 8 },
        areaStyle: { color: 'rgba(34,211,238,0.18)' },
      },
      {
        name: '压力值',
        type: 'line',
        smooth: true,
        data: report.emotion_curve.map((s: any) => s.stress),
        itemStyle: { color: '#fbbf24' },
        lineStyle: { width: 2, shadowColor: 'rgba(251,191,36,0.4)', shadowBlur: 8 },
        areaStyle: { color: 'rgba(251,191,36,0.14)' },
      },
    ],
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => nav(-1)}>返回</Button>
        <Space>
          <Button icon={<PrinterOutlined />} onClick={() => window.print()}>打印报告</Button>
          <Button type="primary" icon={<DownloadOutlined />} onClick={() => {
            const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `report-${report.case.id}.json`;
            a.click();
            URL.revokeObjectURL(url);
          }}>导出报告</Button>
        </Space>
      </div>

      <div className="disclaimer-bar">
        · {report.disclaimer}
      </div>

      {/* 案件基本信息 */}
      <div className="panel" style={{ marginBottom: 16 }}>
        <div className="panel-title">
          <span><span className="bar" />案件基本信息</span>
          <span style={{ color: '#9db0ce', fontSize: 12 }}>生成时间：{report.generated_at}</span>
        </div>
        <Descriptions column={3} bordered size="small">
          <Descriptions.Item label="案件编号">{report.case.id}</Descriptions.Item>
          <Descriptions.Item label="案件名称">{report.case.name}</Descriptions.Item>
          <Descriptions.Item label="案件类型">{report.case.case_type}</Descriptions.Item>
          <Descriptions.Item label="嫌疑人">
            {report.case.suspect_name}（{report.case.suspect_gender} / {report.case.suspect_age} 岁）
          </Descriptions.Item>
          <Descriptions.Item label="状态">{report.case.status}</Descriptions.Item>
          <Descriptions.Item label="创建时间">{report.case.created_at}</Descriptions.Item>
          <Descriptions.Item label="对话轮数">{report.summary.total}</Descriptions.Item>
          <Descriptions.Item label="平均情绪">{report.summary.avg_emotion}</Descriptions.Item>
          <Descriptions.Item label="平均压力">{report.summary.avg_stress}</Descriptions.Item>
        </Descriptions>
      </div>

      {/* 阶段推进 */}
      <div className="panel" style={{ marginBottom: 16 }}>
        <div className="panel-title">
          <span><span className="bar" />审讯阶段推进记录</span>
        </div>
        <Steps
          size="small"
          current={report.stage_progress.findIndex((s: any) => !s.passed) === -1
            ? report.stage_progress.length - 1
            : report.stage_progress.findIndex((s: any) => !s.passed)}
          items={report.stage_progress.map((s: any) => ({
            title: s.title,
            description: `对话 ${s.sample_count} 条`,
            status: s.passed ? 'finish' : 'wait',
          }))}
        />
      </div>

      {/* 情绪曲线 */}
      <div className="panel" style={{ marginBottom: 16 }}>
        <div className="panel-title">
          <span><span className="bar" />情绪/压力变化曲线</span>
        </div>
        {report.emotion_curve.length ? (
          <ReactECharts option={emotionOption} style={{ height: 260 }} />
        ) : (
          <Empty description={<span style={{ color: '#94a3b8' }}>暂无数据</span>} />
        )}
      </div>

      {/* 关键事件 */}
      <div className="panel" style={{ marginBottom: 16 }}>
        <div className="panel-title">
          <span><span className="bar" />关键时间点事件</span>
        </div>
        <Table
          dataSource={report.key_events}
          rowKey={(_, i) => String(i)}
          pagination={false}
          size="small"
          locale={{ emptyText: '未识别到高风险事件' }}
          columns={[
            { title: '时间', dataIndex: 'timestamp', width: 180 },
            { title: '阶段', dataIndex: 'stage', width: 120 },
            { title: '发言人', dataIndex: 'speaker', width: 120 },
            { title: '陈述内容', dataIndex: 'text' },
            { title: '触发原因', dataIndex: 'reason', width: 200 },
          ]}
        />
      </div>

      {/* 重要问答摘要 */}
      <div className="panel" style={{ marginBottom: 16 }}>
        <div className="panel-title">
          <span><span className="bar" />重要问答摘要</span>
        </div>
        <Table
          dataSource={report.qa_highlights}
          rowKey={(_, i) => String(i)}
          pagination={{ pageSize: 5 }}
          size="small"
          locale={{ emptyText: '暂无问答摘要' }}
          columns={[
            { title: '阶段', dataIndex: 'stage', width: 120 },
            { title: '问题（审讯员）', dataIndex: 'question' },
            { title: '回答（嫌疑人）', dataIndex: 'answer' },
            {
              title: '风险',
              dataIndex: 'risk',
              width: 80,
              render: (r: string) => <Tag color={riskColor[r]}>{riskText[r]}</Tag>,
            },
          ]}
        />
      </div>

      {/* AI 总结建议 */}
      <div className="panel">
        <div className="panel-title">
          <span><span className="bar" />AI 总结建议</span>
          <Tag color="blue">仅供办案人员参考</Tag>
        </div>
        <div style={{ color: '#e6edf7', lineHeight: 1.8, fontSize: 14 }}>
          {report.ai_summary}
        </div>
        {report.suggestions?.length > 0 && (
          <div style={{ marginTop: 12 }}>
            <div style={{ color: '#9db0ce', fontSize: 13, marginBottom: 8 }}>本场审讯已产生的 AI 辅助建议：</div>
            {report.suggestions.map((s: any) => (
              <div key={s.id} className={`suggestion-card level-${s.level}`}>
                <div className="sc-content">建议内容：{s.content}</div>
                <div className="sc-evidence">建议依据：{s.evidence}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Report;
