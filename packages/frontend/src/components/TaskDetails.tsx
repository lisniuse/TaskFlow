import React, { useState, useEffect } from 'react';
import { Drawer, Descriptions, List, Button, Input, Checkbox, Tag, Timeline } from 'antd';
import { getTask, updateTask, addComment, createTask } from '../api/tasks';
import dayjs from 'dayjs';

interface TaskDetailsProps {
  taskId: number | null;
  open: boolean;
  onClose: () => void;
  onUpdate: () => void;
}

const getActionLabel = (actionType: string) => {
  const map: Record<string, string> = {
    'CREATE': '创建任务',
    'UPDATE': '更新任务',
    'DELETE': '删除任务',
    'COMMENT': '发表评论',
    'STATUS_CHANGE': '更新状态',
    'ASSIGN': '指派成员',
    'UNASSIGN': '移除成员'
  };
  return map[actionType] || actionType;
};

const TaskDetails: React.FC<TaskDetailsProps> = ({ taskId, open, onClose, onUpdate }) => {
  const [task, setTask] = useState<any>(null);
  const [comment, setComment] = useState('');
  const [subTaskTitle, setSubTaskTitle] = useState('');

  useEffect(() => {
    if (taskId && open) {
      fetchTask();
    }
  }, [taskId, open]);

  const fetchTask = async () => {
    if (!taskId) return;
    const data = await getTask(taskId);
    setTask(data);
  };

  const handleStatusChange = async (checked: boolean) => {
      await updateTask(task.id, { status: checked ? 'DONE' : 'TODO' });
      fetchTask();
      onUpdate();
  };
  
  const handleAddComment = async () => {
      if (!comment) return;
      await addComment(task.id, comment);
      setComment('');
      fetchTask();
  };

  const handleAddSubTask = async () => {
      if (!subTaskTitle) return;
      await createTask({
          title: subTaskTitle,
          teamId: task.teamId,
          parentTaskId: task.id,
      });
      setSubTaskTitle('');
      fetchTask();
      onUpdate();
  };

  const handleSubTaskStatusChange = async (subTaskId: number, checked: boolean) => {
      await updateTask(subTaskId, { status: checked ? 'DONE' : 'TODO' });
      fetchTask();
      onUpdate();
  };

  if (!task) return null;

  return (
    <Drawer title="任务详情" width={600} open={open} onClose={onClose}>
      <div style={{ marginBottom: 16 }}>
          <Checkbox checked={task.status === 'DONE'} onChange={(e) => handleStatusChange(e.target.checked)}>
              <span style={{ fontSize: '18px', fontWeight: 'bold', textDecoration: task.status === 'DONE' ? 'line-through' : 'none' }}>
                  {task.title}
              </span>
          </Checkbox>
      </div>
      
      <Descriptions column={1}>
          <Descriptions.Item label="描述">{task.description || '暂无描述'}</Descriptions.Item>
          <Descriptions.Item label="截止日期">{task.dueDate ? dayjs(task.dueDate).format('YYYY-MM-DD') : '-'}</Descriptions.Item>
          <Descriptions.Item label="负责人">
              {task.assignees?.map((u: any) => <Tag key={u.id}>{u.username}</Tag>)}
          </Descriptions.Item>
      </Descriptions>

      <div style={{ marginTop: 24 }}>
          <h3>子任务</h3>
          <List
            dataSource={task.subTasks || []}
            renderItem={(item: any) => (
                <List.Item>
                    <Checkbox 
                        checked={item.status === 'DONE'} 
                        onChange={(e) => handleSubTaskStatusChange(item.id, e.target.checked)}
                    >
                        {item.title}
                    </Checkbox>
                </List.Item>
            )}
          />
          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              <Input 
                  placeholder="新建子任务" 
                  value={subTaskTitle} 
                  onChange={(e) => setSubTaskTitle(e.target.value)} 
                  onPressEnter={handleAddSubTask}
              />
              <Button onClick={handleAddSubTask}>添加</Button>
          </div>
      </div>

      <div style={{ marginTop: 24 }}>
          <h3>历史与评论</h3>
          <Timeline mode="left">
              {task.history?.map((h: any) => (
                  <Timeline.Item key={h.id} color={h.actionType === 'COMMENT' ? 'blue' : 'gray'}>
                      <p style={{ margin: 0 }}>
                          <strong>{h.operator.username}</strong> - {getActionLabel(h.actionType)}
                          <span style={{ float: 'right', color: 'gray', fontSize: '12px' }}>
                              {dayjs(h.createdAt).format('MM-DD HH:mm')}
                          </span>
                      </p>
                      {h.content && <p style={{ margin: 0, color: '#666' }}>{h.content}</p>}
                  </Timeline.Item>
              ))}
          </Timeline>
          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              <Input.TextArea 
                  rows={2} 
                  value={comment} 
                  onChange={(e) => setComment(e.target.value)} 
                  placeholder="添加评论..."
              />
              <Button type="primary" onClick={handleAddComment}>发送</Button>
          </div>
      </div>
    </Drawer>
  );
};

export default TaskDetails;
