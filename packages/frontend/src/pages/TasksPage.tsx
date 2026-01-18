import React, { useEffect, useState } from 'react';
import { Table, Button, Modal, Form, Input, DatePicker, Select, message, Tag, Space, Avatar, Tabs, Dropdown, Menu } from 'antd';
import { PlusOutlined, FilterOutlined, SortAscendingOutlined, GroupOutlined, SwapOutlined, DownOutlined, CheckSquareOutlined, ProjectOutlined } from '@ant-design/icons';
import { 
  DndContext, 
  DragOverlay, 
  closestCorners, 
  KeyboardSensor, 
  PointerSensor, 
  useSensor, 
  useSensors,
  useDroppable
} from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import { 
  sortableKeyboardCoordinates, 
  useSortable,
  verticalListSortingStrategy,
  SortableContext
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { getTasks, createTask, updateTask } from '../api/tasks';
import { getTeams } from '../api/teams';
import TaskDetails from '../components/TaskDetails';
import KanbanBoard from '../components/KanbanBoard';
import dayjs from 'dayjs';
import { useSearchParams } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

import { getSections, createSection } from '../api/sections';

interface DraggableRowProps extends React.HTMLAttributes<HTMLTableRowElement> {
  'data-row-key': string;
}

const DraggableRow = ({ children, ...props }: DraggableRowProps) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: props['data-row-key'],
  });

  const style: React.CSSProperties = {
    ...props.style,
    transform: CSS.Translate.toString(transform),
    transition,
    cursor: 'grab',
    ...(isDragging ? { position: 'relative', zIndex: 9999, background: '#e6f7ff', opacity: 0.8 } : {}),
  };

  return (
    <tr {...props} ref={setNodeRef} style={style} {...attributes} {...listeners}>
      {children}
    </tr>
  );
};

const DroppableContainer = ({ id, children, style }: { id: string, children: React.ReactNode, style?: React.CSSProperties }) => {
    const { setNodeRef, isOver } = useDroppable({ id });
    const containerStyle = {
        ...style,
        backgroundColor: isOver ? '#f0f5ff' : undefined,
        transition: 'background-color 0.2s',
        borderRadius: '8px',
        padding: '8px',
        border: isOver ? '1px dashed #1890ff' : '1px solid transparent'
    };
    return <div ref={setNodeRef} style={containerStyle}>{children}</div>;
};

const TasksPage: React.FC = () => {
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isSectionModalVisible, setIsSectionModalVisible] = useState(false);
  const [teams, setTeams] = useState([]);
  const [sections, setSections] = useState<any[]>([]);
  const [form] = Form.useForm();
  const [sectionForm] = Form.useForm();
  
  const [selectedTaskId, setSelectedTaskId] = useState<number | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  
  const [searchParams] = useSearchParams();
  const filterType = searchParams.get('filter') || 'all';
  const { user } = useAuthStore();
  
  const [filters, setFilters] = useState<any>({});
  const [activeTab, setActiveTab] = useState('list');
  const [groupBy, setGroupBy] = useState<string>('section'); // 'none', 'status', 'assignee', 'section'

  const fetchTasks = async () => {
    setLoading(true);
    try {
      // Merge URL filters with local filters
      const query: any = { ...filters };
      
      if (filterType === 'assigned' && user) {
          query.assigneeId = user.id;
      } else if (filterType === 'created' && user) {
          query.creatorId = user.id;
      } else if (filterType === 'done') {
          query.status = 'DONE';
      }
      
      const data = await getTasks(query);
      setTasks(data);
    } catch (error) {
      message.error('加载任务失败');
    } finally {
      setLoading(false);
    }
  };

  const fetchSections = async () => {
      try {
          const data = await getSections();
          setSections(data);
      } catch (e) {
          console.error("Failed to load sections", e);
      }
  };

  const handleCreateGroup = () => {
      setIsSectionModalVisible(true);
  };

  const handleCreateSection = async (values: any) => {
      try {
          // Assume using the first team for now or select from dropdown
          const teamId = teams.length > 0 ? (teams[0] as any).id : 1; 
          await createSection({ ...values, teamId });
          message.success('分组已创建');
          setIsSectionModalVisible(false);
          sectionForm.resetFields();
          fetchSections();
          // Switch to group by section view
          setGroupBy('section');
      } catch (error) {
          message.error('创建分组失败');
      }
  };

  const filterMenu = {
      items: [
          { key: 'all', label: '全部任务', onClick: () => { const { status, ...rest } = filters; setFilters(rest); } },
          { key: 'incomplete', label: '未完成', onClick: () => setFilters({ ...filters, status: 'TODO' }) }, 
          { key: 'done', label: '已完成', onClick: () => setFilters({ ...filters, status: 'DONE' }) },
      ]
  };

  const groupMenu = {
      items: [
          { key: 'none', label: '不分组', onClick: () => setGroupBy('none') },
          { key: 'status', label: '按状态分组', onClick: () => setGroupBy('status') },
          { key: 'assignee', label: '按负责人分组', onClick: () => setGroupBy('assignee') },
          { key: 'section', label: '按自定义分组', onClick: () => setGroupBy('section') },
      ]
  };


  const fetchTeams = async () => {
      try {
        const data = await getTeams();
        setTeams(data);
      } catch (e) {
        console.error("Failed to load teams", e);
      }
  }

  useEffect(() => {
    fetchTeams();
    fetchSections();
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [filters, filterType, user]);

  const handleCreateTask = async (values: any) => {
    try {
      await createTask(values);
      message.success('任务已创建');
      setIsModalVisible(false);
      form.resetFields();
      fetchTasks();
    } catch (error) {
      message.error('创建任务失败');
    }
  };

  const columns = [
    {
      title: '任务标题',
      dataIndex: 'title',
      key: 'title',
      render: (text: string, record: any) => (
          <Space>
             <CheckSquareOutlined style={{ color: record.status === 'DONE' ? 'green' : 'gray' }} />
             <a onClick={() => { setSelectedTaskId(record.id); setDetailsOpen(true); }} 
                style={{ textDecoration: record.status === 'DONE' ? 'line-through' : 'none', color: record.status === 'DONE' ? 'gray' : 'inherit' }}>
                 {text}
             </a>
          </Space>
      )
    },
    {
        title: '截止时间',
        dataIndex: 'dueDate',
        key: 'dueDate',
        render: (date: string) => date ? dayjs(date).format('MM-DD') : '-'
    },
    {
      title: '建立者',
      dataIndex: ['creator', 'username'],
      key: 'creator',
      render: (text: string) => <Avatar size="small" style={{ backgroundColor: '#f56a00' }}>{text?.[0]}</Avatar>
    },
    {
        title: '建立时间',
        dataIndex: 'createdAt',
        key: 'createdAt',
        render: (date: string) => dayjs(date).format('MM-DD HH:mm')
    },
    {
        title: '任务 ID',
        dataIndex: 'id',
        key: 'id',
        render: (id: number) => <span style={{ color: '#999' }}>#{id}</span>
    }
  ];

  const getPageTitle = () => {
      switch(filterType) {
          case 'assigned': return '我负责的';
          case 'created': return '我建立的';
          case 'done': return '已完成';
          case 'all': return '全部任务';
          case 'followed': return '关注的任务';
          default: return '任务';
      }
  }

  const handleStatusChange = async (taskId: number, newStatus: string) => {
      // Optimistic update
      const updatedTasks = tasks.map(t => 
          t.id === taskId ? { ...t, status: newStatus } : t
      );
      setTasks(updatedTasks);

      try {
          await updateTask(taskId, { status: newStatus });
          // message.success('状态已更新'); // Optional: too noisy for drag and drop
      } catch (e) {
          message.error('更新状态失败');
          fetchTasks(); // Revert
      }
  };

  const handleTaskMove = async (taskId: number, newGroupId: string | number | null, groupType: 'status' | 'assignee' | 'section') => {
      // Optimistic update
      const updatedTasks = tasks.map(t => {
          if (t.id !== taskId) return t;
          if (groupType === 'section') return { ...t, sectionId: newGroupId };
          if (groupType === 'assignee') {
              if (newGroupId === null) return { ...t, assignees: [] };
              const allUsers = teams.flatMap((t: any) => t.members?.map((m: any) => m.user) || []);
              const user = allUsers.find((u: any) => u.id === newGroupId);
              return { ...t, assignees: user ? [user] : [] };
          }
          if (groupType === 'status') return { ...t, status: newGroupId };
          return t;
      });
      setTasks(updatedTasks);

      try {
          if (groupType === 'section') {
              await updateTask(taskId, { sectionId: newGroupId as number });
          } else if (groupType === 'assignee') {
              await updateTask(taskId, { assigneeIds: newGroupId ? [newGroupId as number] : [] });
          } else if (groupType === 'status') {
              await updateTask(taskId, { status: newGroupId as string });
          }
      } catch (e) {
          message.error('更新失败');
          fetchTasks();
      }
  };

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over) return;

    const activeTaskId = Number(active.id);
    const overId = String(over.id);

    // If dropped on a container (section/group)
    if (overId.startsWith('group-')) {
        const groupIdRaw = overId.replace('group-', '');
        let newGroupId: string | number | null = groupIdRaw === 'null' ? null : groupIdRaw;
        
        // Determine group type
        let groupType: 'section' | 'status' | 'assignee' = 'section';
        if (groupBy === 'status') groupType = 'status';
        else if (groupBy === 'assignee') groupType = 'assignee';
        else if (groupBy === 'section') {
             newGroupId = groupIdRaw === 'null' ? null : Number(groupIdRaw);
             groupType = 'section';
        }

        // Find current task
        const task = tasks.find(t => t.id === activeTaskId);
        if (!task) return;

        // Check if actually changed
        let changed = false;
        if (groupType === 'section' && task.sectionId !== newGroupId) changed = true;
        if (groupType === 'status' && task.status !== newGroupId) changed = true;
        if (groupType === 'assignee') {
             const currentAssigneeId = task.assignees && task.assignees.length > 0 ? task.assignees[0].id : null;
             const newAssigneeId = newGroupId ? Number(newGroupId) : null;
             if (currentAssigneeId !== newAssigneeId) {
                 changed = true;
                 newGroupId = newAssigneeId;
             }
        }

        if (changed) {
            handleTaskMove(activeTaskId, newGroupId, groupType);
        }
    }
  };

  const getGroupedTasks = () => {
      if (groupBy === 'none') return { '全部任务': tasks };
      
      const groups: any = {};
      
      if (groupBy === 'section') {
          // Do not pre-initialize groups to avoid duplication in rendering logic
          // sections.forEach(section => {
          //     groups[section.name] = [];
          // });
          
          tasks.forEach(task => {
              const sectionId = task.sectionId;
              const section = sections.find(s => s.id === sectionId);
              const key = section ? section.name : '未分组';
              if (!groups[key]) groups[key] = [];
              groups[key].push(task);
          });
      } else {
        tasks.forEach(task => {
            let key = '未分组';
            if (groupBy === 'status') {
                key = task.status === 'TODO' ? '待办' : task.status === 'IN_PROGRESS' ? '进行中' : '已完成';
            } else if (groupBy === 'assignee') {
                key = task.assignees && task.assignees.length > 0 ? task.assignees[0].username : '未分配';
            }
            if (!groups[key]) groups[key] = [];
            groups[key].push(task);
        });
      }
      return groups;
  };

  const groupedTasks = getGroupedTasks();

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '16px 24px 0', borderBottom: '1px solid #f0f0f0' }}>
          <div style={{ marginBottom: '16px' }}>
              <h1 style={{ fontSize: '20px', margin: 0 }}>{getPageTitle()}</h1>
          </div>
          
          <Tabs 
            activeKey={activeTab} 
            onChange={setActiveTab}
            items={[
                { key: 'list', label: '清单' },
                { key: 'kanban', label: '看板' }
            ]}
            style={{ marginBottom: '-1px' }}
          />
      </div>
      
      <div style={{ padding: '12px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f0f0f0' }}>
          <Space>
             <Button type="primary" icon={<PlusOutlined />} onClick={() => setIsModalVisible(true)}>
                新增任务
             </Button>
             <Dropdown menu={{ items: [{ key: '1', label: '新增分組', onClick: handleCreateGroup }] }}>
                <Button icon={<DownOutlined />}> </Button>
             </Dropdown>
          </Space>
          
          <Space size="middle">
              <Dropdown menu={filterMenu} trigger={['click']}>
                  <Button type="text" icon={<FilterOutlined />}>
                      {filters.status === 'DONE' ? '已完成' : filters.status === 'TODO' ? '未完成' : '全部状态'} <DownOutlined />
                  </Button>
              </Dropdown>
              <Button type="text" icon={<SortAscendingOutlined />}>排序: 拖曳以自订 <DownOutlined /></Button>
              <Dropdown menu={groupMenu} trigger={['click']}>
                  <Button type="text" icon={<GroupOutlined />}>
                      分组: {groupBy === 'none' ? '不分组' : groupBy === 'status' ? '按状态' : groupBy === 'assignee' ? '按负责人' : '按自定义分组'} <DownOutlined />
                  </Button>
              </Dropdown>
              <Button type="text" icon={<SwapOutlined />} />
          </Space>
      </div>

      <div style={{ flex: 1, padding: '24px', overflow: 'auto', background: activeTab === 'kanban' ? '#fff' : '#fff' }}>
          <DndContext sensors={sensors} collisionDetection={closestCorners} onDragEnd={handleDragEnd}>
              {activeTab === 'list' ? (
                  <>
                     {groupBy === 'section' ? (
                         <>
                            {sections.map(section => {
                                const groupTasks = groupedTasks[section.name] || [];
                                return (
                                    <DroppableContainer key={section.id} id={`group-${section.id}`} style={{ marginBottom: '24px' }}>
                                        <div style={{ marginBottom: '16px', fontWeight: 'bold', color: '#666' }}>
                                            <DownOutlined style={{ marginRight: '8px' }} /> {section.name} <span style={{ fontWeight: 'normal', color: '#999' }}>{groupTasks.length}</span>
                                        </div>
                                        <SortableContext items={groupTasks.map((t: any) => t.id)} strategy={verticalListSortingStrategy}>
                                            {groupTasks.length > 0 ? (
                                                <Table 
                                                    columns={columns} 
                                                    dataSource={groupTasks} 
                                                    rowKey="id" 
                                                    loading={loading} 
                                                    pagination={false} 
                                                    showHeader={true}
                                                    size="middle"
                                                    components={{ body: { row: DraggableRow } }}
                                                    onRow={(record) => ({ 'data-row-key': record.id } as any)}
                                                />
                                            ) : (
                                                <div style={{ padding: '16px', textAlign: 'center', color: '#999', border: '1px dashed #d9d9d9', borderRadius: '4px' }}>
                                                    暂无任务
                                                </div>
                                            )}
                                        </SortableContext>
                                    </DroppableContainer>
                                );
                            })}
                            {/* 处理未分组 */}
                            {groupedTasks['未分组'] && groupedTasks['未分组'].length > 0 && (
                                 <DroppableContainer id="group-null" style={{ marginBottom: '24px' }}>
                                     <div style={{ marginBottom: '16px', fontWeight: 'bold', color: '#666' }}>
                                         <DownOutlined style={{ marginRight: '8px' }} /> 未分组 <span style={{ fontWeight: 'normal', color: '#999' }}>{groupedTasks['未分组'].length}</span>
                                     </div>
                                     <SortableContext items={groupedTasks['未分组'].map((t: any) => t.id)} strategy={verticalListSortingStrategy}>
                                         <Table 
                                            columns={columns} 
                                            dataSource={groupedTasks['未分组']} 
                                            rowKey="id" 
                                            loading={loading} 
                                            pagination={false} 
                                            showHeader={true}
                                            size="middle"
                                            components={{ body: { row: DraggableRow } }}
                                            onRow={(record) => ({ 'data-row-key': record.id } as any)}
                                         />
                                     </SortableContext>
                                 </DroppableContainer>
                            )}
                         </>
                     ) : (
                         Object.entries(groupedTasks).map(([groupTitle, groupTasks]: [string, any]) => {
                             let groupId = groupTitle;
                             if (groupBy === 'status') {
                                 const statusMap: any = { '待办': 'TODO', '进行中': 'IN_PROGRESS', '已完成': 'DONE' };
                                 groupId = statusMap[groupTitle] || groupTitle;
                             } else if (groupBy === 'assignee') {
                                 if (groupTitle === '未分配') groupId = 'null';
                                 else {
                                     const user = teams.flatMap((t: any) => t.members || []).find((m: any) => m.user.username === groupTitle)?.user;
                                     groupId = user ? String(user.id) : groupTitle;
                                 }
                             }
                             return (
                                 <DroppableContainer key={groupTitle} id={`group-${groupId}`} style={{ marginBottom: '24px' }}>
                                     <div style={{ marginBottom: '16px', fontWeight: 'bold', color: '#666' }}>
                                         <DownOutlined style={{ marginRight: '8px' }} /> {groupTitle} <span style={{ fontWeight: 'normal', color: '#999' }}>{groupTasks.length}</span>
                                     </div>
                                     <SortableContext items={groupTasks.map((t: any) => t.id)} strategy={verticalListSortingStrategy}>
                                         <Table 
                                            columns={columns} 
                                            dataSource={groupTasks} 
                                            rowKey="id" 
                                            loading={loading} 
                                            pagination={false} 
                                            showHeader={true}
                                            size="middle"
                                            components={{ body: { row: DraggableRow } }}
                                            onRow={(record) => ({ 'data-row-key': record.id } as any)}
                                         />
                                     </SortableContext>
                                     {groupBy === 'none' && (
                                         <Button type="text" icon={<PlusOutlined />} style={{ marginTop: '16px', color: '#999' }} onClick={handleCreateGroup}>建立新分组</Button>
                                     )}
                                 </DroppableContainer>
                             );
                         })
                     )}
                  </>
              ) : (
                  <KanbanBoard 
                      tasks={tasks} 
                      groupBy={groupBy as any}
                      sections={sections}
                      members={Array.from(new Map(teams.flatMap((t: any) => t.members?.map((m: any) => [m.user.id, m.user]) || [])).values())}
                      onTaskClick={(id) => { setSelectedTaskId(id); setDetailsOpen(true); }}
                      onStatusChange={handleStatusChange}
                      onTaskMove={handleTaskMove}
                  />
              )}
          </DndContext>
      </div>


      <Modal
        title="创建任务"
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        onOk={() => form.submit()}
      >
        <Form form={form} onFinish={handleCreateTask} layout="vertical">
          <Form.Item name="title" label="标题" rules={[{ required: true, message: '请输入标题!' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input.TextArea />
          </Form.Item>
          <Form.Item name="teamId" label="团队" rules={[{ required: true, message: '请选择团队!' }]}>
             <Select>
                {teams.map((t: any) => <Select.Option key={t.id} value={t.id}>{t.name}</Select.Option>)}
             </Select>
          </Form.Item>
          <Form.Item name="dueDate" label="截止日期">
             <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="sectionId" label="分组">
             <Select allowClear>
                {sections.map((s: any) => <Select.Option key={s.id} value={s.id}>{s.name}</Select.Option>)}
             </Select>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="创建新分组"
        open={isSectionModalVisible}
        onCancel={() => setIsSectionModalVisible(false)}
        onOk={() => sectionForm.submit()}
      >
        <Form form={sectionForm} onFinish={handleCreateSection} layout="vertical">
            <Form.Item name="name" label="分组名称" rules={[{ required: true, message: '请输入分组名称!' }]}>
                <Input placeholder="例如：待办事项、进行中..." />
            </Form.Item>
        </Form>
      </Modal>

      <TaskDetails 
          taskId={selectedTaskId} 
          open={detailsOpen} 
          onClose={() => setDetailsOpen(false)} 
          onUpdate={fetchTasks}
      />
    </div>
  );
};

export default TasksPage;
