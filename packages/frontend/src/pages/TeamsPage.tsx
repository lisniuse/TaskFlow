import React, { useEffect, useState } from 'react';
import { Table, Button, Modal, Form, Input, message, Card, List, Avatar, Popconfirm } from 'antd';
import { PlusOutlined, DeleteOutlined, UserAddOutlined } from '@ant-design/icons';
import { getTeams, createTeam, addMember, removeMember } from '../api/teams';

const TeamsPage: React.FC = () => {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isMemberModalVisible, setIsMemberModalVisible] = useState(false);
  const [currentTeam, setCurrentTeam] = useState<any>(null);
  const [form] = Form.useForm();
  const [memberForm] = Form.useForm();

  const fetchTeams = async () => {
    setLoading(true);
    try {
      const data = await getTeams();
      setTeams(data);
    } catch (error) {
      message.error('加载团队失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeams();
  }, []);

  const handleCreateTeam = async (values: any) => {
    try {
      await createTeam(values);
      message.success('团队已创建');
      setIsModalVisible(false);
      form.resetFields();
      fetchTeams();
    } catch (error) {
      message.error('创建团队失败');
    }
  };

  const handleAddMember = async (values: any) => {
    try {
      await addMember(currentTeam.id, Number(values.userId));
      message.success('成员已添加');
      setIsMemberModalVisible(false);
      memberForm.resetFields();
      fetchTeams();
    } catch (error) {
      message.error('添加成员失败');
    }
  };
  
  const handleRemoveMember = async (teamId: number, userId: number) => {
      try {
          await removeMember(teamId, userId);
          message.success('成员已移除');
          fetchTeams();
      } catch (error) {
          message.error('移除成员失败');
      }
  }

  const columns = [
    {
      title: '团队名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '创建者',
      dataIndex: ['creator', 'username'],
      key: 'creator',
    },
    {
        title: '成员',
        key: 'members',
        render: (_: any, record: any) => (
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {record.members.map((m: any) => (
                    <span key={m.userId} style={{ border: '1px solid #ccc', padding: '2px 5px', borderRadius: '4px' }}>
                        {m.user.username} 
                    </span>
                ))}
            </div>
        )
    },
    {
      title: '操作',
      key: 'actions',
      render: (_: any, record: any) => (
        <Button icon={<UserAddOutlined />} onClick={() => { setCurrentTeam(record); setIsMemberModalVisible(true); }}>
            添加成员
        </Button>
      ),
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
        <h2>团队</h2>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setIsModalVisible(true)}>
          创建团队
        </Button>
      </div>
      <Table columns={columns} dataSource={teams} rowKey="id" loading={loading} />

      <Modal
        title="创建团队"
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        onOk={() => form.submit()}
      >
        <Form form={form} onFinish={handleCreateTeam} layout="vertical">
          <Form.Item name="name" label="团队名称" rules={[{ required: true, message: '请输入团队名称!' }]}>
            <Input />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={`添加成员到 ${currentTeam?.name}`}
        open={isMemberModalVisible}
        onCancel={() => setIsMemberModalVisible(false)}
        onOk={() => memberForm.submit()}
      >
          <Form form={memberForm} onFinish={handleAddMember} layout="vertical">
              <Form.Item name="userId" label="用户 ID" rules={[{ required: true, message: '请输入用户 ID!' }]}>
                  <Input type="number" placeholder="输入用户 ID 邀请" />
              </Form.Item>
              <p style={{color: 'gray', fontSize: '12px'}}>* 在实际应用中，这将通过邮箱搜索用户。</p>
          </Form>
      </Modal>
    </div>
  );
};

export default TeamsPage;
