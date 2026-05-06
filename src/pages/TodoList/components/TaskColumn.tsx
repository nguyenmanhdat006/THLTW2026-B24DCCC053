import { Card, Empty, Space, Typography } from 'antd';
import { Draggable, Droppable } from 'react-beautiful-dnd';
import { TASK_STATUS_META } from '../constants';
import type { TaskItem, TaskStatus } from '../types';
import TaskCard from './TaskCard';

interface TaskColumnProps {
	status: TaskStatus;
	tasks: TaskItem[];
	onEdit: (task: TaskItem) => void;
	onDelete: (taskId: string) => void;
}

const TaskColumn = ({ status, tasks, onEdit, onDelete }: TaskColumnProps) => {
	return (
		<Card className='task-column' bordered={false}>
			<Space direction='vertical' size={16} style={{ width: '100%' }}>
				<div className='task-column__header'>
					<Typography.Title level={4} style={{ margin: 0 }}>
						{TASK_STATUS_META[status].label}
					</Typography.Title>
					<Typography.Text type='secondary'>{tasks.length} task</Typography.Text>
				</div>
				<Droppable droppableId={status}>
					{(provided, snapshot) => (
						<div ref={provided.innerRef} {...provided.droppableProps} className={snapshot.isDraggingOver ? 'task-column__drop-zone task-column__drop-zone--active' : 'task-column__drop-zone'}>
							{tasks.length ? (
								tasks.map((task, index) => (
									<Draggable key={task.id} draggableId={task.id} index={index}>
										{(draggableProvided, draggableSnapshot) => (
											<TaskCard task={task} provided={draggableProvided} snapshot={draggableSnapshot} onEdit={onEdit} onDelete={onDelete} />
										)}
									</Draggable>
								))
							) : (
								<Empty description='Chưa có task' image={Empty.PRESENTED_IMAGE_SIMPLE} />
							)}
							{provided.placeholder}
						</div>
					)}
				</Droppable>
			</Space>
		</Card>
	);
};

export default TaskColumn;