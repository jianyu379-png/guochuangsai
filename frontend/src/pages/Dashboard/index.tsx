import React, { useEffect, useState } from 'react';
import { Row, Col, Table, Tag } from 'antd';
import ReactECharts from 'echarts-for-react';
import { useNavigate } from 'react-router-dom';
import {
  ClockCircleOutlined,
  AuditOutlined,
  FileDoneOutlined,
  WarningOutlined,
} from '@ant-design/icons';
import { fetchDashboardSummary } from '@/services/api';

const statusColor: Record<string, string> = {
  进行中: 'processing',
  已完成: 'success',
  待审讯: 'warning',
};

const Dashboard: React.FC = () => {
  const nav = useNavigate();
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetchDashboardSummary().then((res: any) => setData(res));
  }, []);

  const trend = data?.trend || [];

  const option = {
    grid: { top: 30, left: 40, right: 20, bottom: 30 },
    tooltip: { trigger: 'axis' },
    legend: { data: ['审讯场次', '高风险提示'], textStyle: { color: '#475569' }, top: 0 },
    xAxis: {
      type: 'category',
      data: trend.map((t: any) => t.date),
      axisLine: { lineStyle: { color: '#cbd5e1' } },
      axisLabel: { color: '#6b7280' },
    },
    yAxis: {
      type: 'value',
      splitLine: { lineStyle: { color: '#eceff5' } },
      axisLabel: { color: '#6b7280' },
    },
    series: [
      {
        name: '审讯场次',
        type: 'line',
        smooth: true,
        data: trend.map((t: any) => t.sessions),
        itemStyle: { color: '#2563eb' },
        areaStyle: { color: 'rgba(37,99,235,0.12)' },
      },
      {
        name: '高风险提示',
        type: 'line',
        smooth: true,
        data: trend.map((t: any) => t.alerts),
        itemStyle: { color: '#ef4444' },
        areaStyle: { color: 'rgba(239,68,68,0.12)' },
      },
    ],
  };

  return (
    <div>
      <div className="disclaimer-bar">
        · 本平台仅为研究与演示用途，AI 建议均为辅助性、中立性参考，不替代人工判断。
      </div>

      <Row gutter={16}>
        <Col span={6}>
          <div className="metric-card accent-blue">
            <div className="metric-title">
              <ClockCircleOutlined /> 今日审讯场次
            </div>
            <div className="metric-value">{data?.today_sessions ?? '-'}</div>
          </div>
        </Col>
        <Col span={6}>
          <div className="metric-card accent-green">
            <div className="metric-title">
              <AuditOutlined /> 进行中会话
            </div>
            <div className="metric-value">{data?.ongoing_sessions ?? '-'}</div>
          </div>
        </Col>
        <Col span={6}>
          <div className="metric-card accent-amber">
            <div className="metric-title">
              <FileDoneOutlined /> 已生成报告
            </div>
            <div className="metric-value">{data?.report_count ?? '-'}</div>
          </div>
        </Col>
        <Col span={6}>
          <div className="metric-card accent-red">
            <div className="metric-title">
              <WarningOutlined /> 高风险提示数
            </div>
            <div className="metric-value">{data?.high_risk_alerts ?? '-'}</div>
          </div>
        </Col>
      </Row>

      <div className="panel" style={{ marginTop: 16 }}>
        <div className="panel-title">
          <span>
            <span className="bar" />
            近 7 日趋势
          </span>
        </div>
        <ReactECharts option={option} style={{ height: 280 }} />
      </div>

      <div className="panel" style={{ marginTop: 16 }}>
        <div className="panel-title">
          <span>
            <span className="bar" />
            最近案件
          </span>
        </div>
        <Table
          dataSource={data?.recent_cases || []}
          rowKey="id"
          pagination={false}
          size="middle"
          columns={[
            { title: '案件编号', dataIndex: 'id', width: 170 },
            { title: '案件名称', dataIndex: 'name' },
            { title: '类型', dataIndex: 'case_type', width: 100 },
            { title: '嫌疑人', dataIndex: 'suspect_name', width: 120 },
            {
              title: '状态',
              dataIndex: 'status',
              width: 110,
              render: (s: string) => <Tag color={statusColor[s]}>{s}</Tag>,
            },
            { title: '创建时间', dataIndex: 'created_at', width: 180 },
            {
              title: '操作',
              width: 180,
              render: (_: any, record: any) => (
                <>
                  <a style={{ marginRight: 12 }} onClick={() => nav(`/workbench/${record.session_id}`)}>
                    进入工作台
                  </a>
                  <a onClick={() => nav(`/report/${record.session_id}`)}>复盘报告</a>
                </>
              ),
            },
          ]}
        />
      </div>
    </div>
  );
};

export default Dashboard;
