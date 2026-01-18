import React, { useState } from 'react';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  defaultDropAnimationSideEffects,
} from '@dnd-kit/core';
import type {
  DragStartEvent,
  DragOverEvent,
  DragEndEvent,
  DropAnimation,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Avatar, Space } from 'antd';
import dayjs from 'dayjs';

interface Task {
  id: number;
  title: string;
  status: string;
  assignees?: any[];
  dueDate?: string;
  sectionId?: number;
  [key: string]: any;
}

interface KanbanBoardProps {
  tasks: Task[];
  groupBy?: 'none' | 'status' | 'assignee' | 'section';
  sections?: any[];
  members?: any[];
  onTaskClick: (taskId: number) => void;
  onStatusChange: (taskId: number, newStatus: string) => void;
  onTaskMove?: (taskId: number, newGroupId: string | number | null, groupType: 'status' | 'assignee' | 'section') => void;
}

const SortableTaskItem = ({ task, onClick }: { task: Task; onClick: () => void }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id, data: { task } });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    background: 'white',
    padding: '12px',
    borderRadius: '4px',
    boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
    cursor: 'grab',
    marginBottom: '8px',
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners} onClick={onClick}>
      <div style={{ marginBottom: '8px' }}>{task.title}</div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Space size={4}>
          {task.assignees?.map((u: any) => (
            <Avatar key={u.id} size={20} style={{ fontSize: '12px', backgroundColor: '#87d068' }}>
              {u.username[0]}
            </Avatar>
          ))}
        </Space>
        {task.dueDate && (
          <span
            style={{
              fontSize: '12px',
              color: dayjs(task.dueDate).isBefore(dayjs()) ? 'red' : '#999',
            }}
          >
            {dayjs(task.dueDate).format('MM/DD')}
          </span>
        )}
      </div>
    </div>
  );
};

const KanbanColumn = ({
  id,
  title,
  tasks,
  color,
  onTaskClick,
}: {
  id: string;
  title: string;
  tasks: Task[];
  color: string;
  onTaskClick: (taskId: number) => void;
}) => {
  const { setNodeRef } = useSortable({ id: id, data: { type: 'Column' } });

  return (
    <div
      ref={setNodeRef}
      style={{
        flex: 1,
        background: '#f5f5f5',
        padding: '12px',
        borderRadius: '8px',
        minWidth: '280px',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div
        style={{
          marginBottom: '12px',
          fontWeight: 'bold',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
        }}
      >
        <span
          style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            background: color,
          }}
        ></span>
        {title}{' '}
        <span style={{ color: '#999', fontWeight: 'normal' }}>{tasks.length}</span>
      </div>
      <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
        <div style={{ flex: 1, minHeight: '100px' }}>
          {tasks.map((task) => (
            <SortableTaskItem key={task.id} task={task} onClick={() => onTaskClick(task.id)} />
          ))}
        </div>
      </SortableContext>
    </div>
  );
};

const KanbanBoard: React.FC<KanbanBoardProps> = ({ 
  tasks, 
  groupBy = 'status', 
  sections = [], 
  members = [], 
  onTaskClick, 
  onStatusChange,
  onTaskMove 
}) => {
  const [activeId, setActiveId] = useState<number | null>(null);
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
        activationConstraint: {
            distance: 5, 
        },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const getColumns = () => {
    if (groupBy === 'section') {
      const cols = sections.map(s => ({ id: `section-${s.id}`, title: s.name, color: '#1890ff', originalId: s.id }));
      cols.unshift({ id: 'section-null', title: '未分组', color: '#d9d9d9', originalId: null });
      return cols;
    }
    if (groupBy === 'assignee') {
      const cols = members.map(m => ({ id: `user-${m.id}`, title: m.username || m.name, color: '#87d068', originalId: m.id }));
      cols.unshift({ id: 'user-unassigned', title: '未分配', color: '#d9d9d9', originalId: null });
      return cols;
    }
    // Default status
    return [
      { id: 'TODO', title: '待办', color: '#faad14', originalId: 'TODO' },
      { id: 'IN_PROGRESS', title: '进行中', color: '#1890ff', originalId: 'IN_PROGRESS' },
      { id: 'DONE', title: '已完成', color: '#52c41a', originalId: 'DONE' },
    ];
  };

  const columns = getColumns();

  // Helper to get tasks for a column
  const getTasksByColumn = (columnId: string) => {
    if (groupBy === 'section') {
        const sectionId = columnId === 'section-null' ? null : parseInt(columnId.replace('section-', ''));
        return tasks.filter(t => t.sectionId === sectionId || (t.sectionId === undefined && sectionId === null));
    }
    if (groupBy === 'assignee') {
        const userId = columnId === 'user-unassigned' ? null : parseInt(columnId.replace('user-', ''));
        if (userId === null) {
            return tasks.filter(t => !t.assignees || t.assignees.length === 0);
        }
        return tasks.filter(t => t.assignees?.some((a: any) => a.id === userId));
    }
    // Default status
    return tasks.filter((t) => t.status === columnId);
  };

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    setActiveId(active.id as number);
    setActiveTask(tasks.find((t) => t.id === active.id) || null);
  };

  const handleDragOver = (event: DragOverEvent) => {
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);
    setActiveTask(null);

    if (!over) return;

    const activeTaskId = active.id as number;
    const overId = over.id as string; 

    const task = tasks.find((t) => t.id === activeTaskId);
    if (!task) return;

    let targetColumnId: string | null = null;

    if (columns.some(c => c.id === overId)) {
        targetColumnId = overId;
    } else {
        const overTask = tasks.find(t => t.id === overId);
        if (overTask) {
            // Find which column this task belongs to in the current view
            const col = columns.find(c => getTasksByColumn(c.id).some(t => t.id === overTask.id));
            if (col) targetColumnId = col.id;
        }
    }

    if (targetColumnId) {
        const column = columns.find(c => c.id === targetColumnId);
        if (!column) return;

        // Determine what changed
        if (groupBy === 'section') {
            const newSectionId = column.originalId;
            if (task.sectionId !== newSectionId) {
                 if (onTaskMove) onTaskMove(activeTaskId, newSectionId, 'section');
            }
        } else if (groupBy === 'assignee') {
             const newAssigneeId = column.originalId;
             if (onTaskMove) onTaskMove(activeTaskId, newAssigneeId, 'assignee');
        } else {
            // Status
            const newStatus = column.originalId as string;
            if (task.status !== newStatus) {
                onStatusChange(activeTaskId, newStatus);
            }
        }
    }
  };

  const dropAnimation: DropAnimation = {
    sideEffects: defaultDropAnimationSideEffects({
      styles: {
        active: {
          opacity: '0.5',
        },
      },
    }),
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div
        style={{
          display: 'flex',
          gap: '16px',
          overflowX: 'auto',
          paddingBottom: '16px',
          height: 'calc(100vh - 200px)',
        }}
      >
        {columns.map((col) => (
          <KanbanColumn
            key={col.id}
            id={col.id}
            title={col.title}
            color={col.color}
            tasks={getTasksByColumn(col.id)}
            onTaskClick={onTaskClick}
          />
        ))}
      </div>

      <DragOverlay dropAnimation={dropAnimation}>
        {activeTask ? (
            <div style={{
                background: 'white',
                padding: '12px',
                borderRadius: '4px',
                boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
                cursor: 'grabbing',
                width: '280px' 
            }}>
                <div style={{ marginBottom: '8px' }}>{activeTask.title}</div>
                 <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Space size={4}>
                    {activeTask.assignees?.map((u: any) => (
                        <Avatar key={u.id} size={20} style={{ fontSize: '12px', backgroundColor: '#87d068' }}>
                        {u.username[0]}
                        </Avatar>
                    ))}
                    </Space>
                </div>
            </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
};

export default KanbanBoard;
