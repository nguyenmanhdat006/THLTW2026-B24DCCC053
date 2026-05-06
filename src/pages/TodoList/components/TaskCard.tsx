import { DeleteOutlined, EditOutlined } from '@ant-design/icons';
import { Button, Card, Space, Tag, Typography } from 'antd';
import type { DraggableProvided, DraggableStateSnapshot } from 'react-beautiful-dnd';
import { TASK_PRIORITY_META, TASK_STATUS_META } from '../constants';
import { formatTaskDeadline } from '../utils/tasks';
import type { TaskItem } from '../types';

interface TaskCardProps {
	task: TaskItem;
	provided: DraggableProvided;
	snapshot: DraggableStateSnapshot;
	onEdit: (task: TaskItem) => void;
	onDelete: (taskId: string) => void;
}

const TaskCard = ({ task, provided, snapshot, onEdit, onDelete }: TaskCardProps) => {
	return (
		<div
			ref={provided.innerRef}
			{...provided.draggableProps}
			{...provided.dragHandleProps}
			style={{
				marginBottom: 12,
				...provided.draggableProps.style,
			}}
		>
			<Card
				size='small'
				style={{
					borderRadius: 12,
					boxShadow: snapshot.isDragging ? '0 14px 30px rgba(15, 23, 42, 0.16)' : '0 6px 16px rgba(15, 23, 42, 0.08)',
					background: '#fff',
				}}
			>
				<Space direction='vertical' size={12} style={{ width: '100%' }}>
					<div>
						<Space wrap>
							<Tag color={TASK_STATUS_META[task.status].color}>{TASK_STATUS_META[task.status].label}</Tag>
							<Tag color={TASK_PRIORITY_META[task.priority].color}>{TASK_PRIORITY_META[task.priority].label}</Tag>
						</Space>
					</div>
					<Typography.Title level={5} style={{ margin: 0 }}>
						{task.name}
					</Typography.Title>
					{task.description ? (
						<Typography.Paragraph style={{ marginBottom: 0 }} ellipsis={{ rows: 3 }}>
							{task.description}
						</Typography.Paragraph>
					) : null}
					<div>
						<Space size={[6, 6]} wrap>
							<Tag>{formatTaskDeadline(task.deadline)}</Tag>
							{task.tags.map((tag) => (
								<Tag key={tag}>{tag}</Tag>
							))}
						</Space>
					</div>
					<div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
						<Button icon={<EditOutlined />} size='small' onClick={() => onEdit(task)}>
							Sửa
						</Button>
						<Button danger icon={<DeleteOutlined />} size='small' onClick={() => onDelete(task.id)}>
							Xóa
						</Button>
					</div>
				</Space>
			</Card>
		</div>
	);
};

export default TaskCard;