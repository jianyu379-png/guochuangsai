import React, { useEffect, useState } from 'react';
import { Table, Button, Tag, Modal, Form, Input, Select, InputNumber, message, Drawer, Descriptions, Space } from 'antd';
import { PlusOutlined, EyeOutlined, AuditOutlined, FileTextOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { fetchCases, createCase, fetchCaseDetail } from '@/services/api';

const statusColor: Record<string, string> = {
  进行中: 'processing',
  已完成: 'success',
  待审讯: 'warning',
};

const Cases: React.FC = () => {
  const nav = useNavigate();
  const [list, setList] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [detail, setDetail] = useState<any>(null);
  const [form] = Form.useForm();

  const load = async () => {
    setLoading(true);
    try {
      const res: any = await fetchCases();
      setList(res.list || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async () => {
    const values = await form.validateFields();
    await createCase(values);
    message.success('新建案件成功');
    setModalOpen(false);
    form.resetFields();
    load();
  };

  const openDetail = async (id: string) => {
    const res: any = await fetchCaseDetail(id);
    setDetail(res);
    setDrawerOpen(true);
  };

  return (
    <div>
      <div className="disclaimer-bar">
        · 所有案件数据均为演示 mock 数据，请勿与真实案件混用。
      </div>

      <div className="panel">
        <div className="panel-title">
          <span>
            <span className="bar" />
            案件列表
          </span>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>
            新建案件
          </Button>
        </div>

        <Table
          dataSource={list}
          loading={loading}
          rowKey="id"
          size="middle"
          pagination={{ pageSize: 8, showTotal: (t) => `共 ${t} 条` }}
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
              width: 260,
              render: (_: any, record: any) => (
                <Space>
                  <a onClick={() => openDetail(record.id)}>
                    <EyeOutlined /> 详情
                  </a>
                  <a onClick={() => nav(`/workbench/${record.session_id}`)}>
                    <AuditOutlined /> 进入工作台
                  </a>
                  <a onClick={() => nav(`/report/${record.session_id}`)}>
                    <FileTextOutlined /> 复盘报告
                  </a>
                </Space>
              ),
            },
          ]}
        />
      </div>

      <Modal
        title="新建案件"
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={handleCreate}
        okText="创建"
        cancelText="取消"
      >
        <Form form={form} layout="vertical" style={{ marginTop: 8 }}>
          <Form.Item name="name" label="案件名称" rules={[{ required: true }]}>
            <Input placeholder="如：某物流园区盗窃案" />
          </Form.Item>
          <Form.Item name="case_type" label="案件类型" rules={[{ required: true }]}>
            <Select
              placeholder="请选择"
              options={['盗窃', '诈骗', '职务侵占', '故意伤害', '其他'].map((v) => ({ label: v, value: v }))}
            />
          </Form.Item>
          <Form.Item name="suspect_name" label="嫌疑人姓名" rules={[{ required: true }]}>
            <Input placeholder="如：张某某" />
          </Form.Item>
          <Form.Item name="suspect_gender" label="性别">
            <Select
              placeholder="请选择"
              options={[
                { label: '男', value: '男' },
                { label: '女', value: '女' },
              ]}
            />
          </Form.Item>
          <Form.Item name="suspect_age" label="年龄">
            <InputNumber min={0} max={120} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="description" label="案件描述">
            <Input.TextArea rows={3} placeholder="简要描述案件背景" />
          </Form.Item>
        </Form>
      </Modal>

      <Drawer
        title="案件详情"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        width={520}
      >
        {detail && (
          <>
            <Descriptions column={1} bordered size="small">
              <Descriptions.Item label="案件编号">{detail.id}</Descriptions.Item>
              <Descriptions.Item label="案件名称">{detail.name}</Descriptions.Item>
              <Descriptions.Item label="类型">{detail.case_type}</Descriptions.Item>
              <Descriptions.Item label="嫌疑人">
                {detail.suspect_name}（{detail.suspect_gender} / {detail.suspect_age} 岁）
              </Descriptions.Item>
              <Descriptions.Item label="状态">
                <Tag color={statusColor[detail.status]}>{detail.status}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="创建时间">{detail.created_at}</Descriptions.Item>
              <Descriptions.Item label="案件描述">{detail.description || '-'}</Descriptions.Item>
            </Descriptions>
            <div style={{ marginTop: 16, textAlign: 'right' }}>
              <Space>
                <Button onClick={() => nav(`/workbench/${detail.session_id}`)} type="primary">
                  进入审讯工作台
                </Button>
                <Button onClick={() => nav(`/report/${detail.session_id}`)}>查看复盘报告</Button>
              </Space>
            </div>
          </>
        )}
      </Drawer>
    </div>
  );
};

export default Cases;
