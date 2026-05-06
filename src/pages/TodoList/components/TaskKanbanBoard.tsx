import { Col, Row } from 'antd';
import { DragDropContext, type DropResult } from 'react-beautiful-dnd';
import { TASK_STATUS_META } from '../constants';
import type { TaskItem, TaskStatus } from '../types';
import TaskColumn from './TaskColumn';

interface TaskKanbanBoardProps {
	groupedTasks: Record<TaskStatus, TaskItem[]>;
	onEdit: (task: TaskItem) => void;
	onDelete: (taskId: string) => void;
	onMove: (sourceStatus: TaskStatus, sourceIndex: number, destinationStatus: TaskStatus, destinationIndex: number) => void;
}

const TaskKanbanBoard = ({ groupedTasks, onEdit, onDelete, onMove }: TaskKanbanBoardProps) => {
	const handleDragEnd = (result: DropResult) => {
		if (!result.destination) {
			return;
		}

		const sourceStatus = result.source.droppableId as TaskStatus;
		const destinationStatus = result.destination.droppableId as TaskStatus;

		onMove(sourceStatus, result.source.index, destinationStatus, result.destination.index);
	};

	return (
		<DragDropContext onDragEnd={handleDragEnd}>
			<Row gutter={[16, 16]}>
				{(Object.keys(TASK_STATUS_META) as TaskStatus[]).map((status) => (
					<Col key={status} xs={24} lg={8}>
						<TaskColumn status={status} tasks={groupedTasks[status]} onEdit={onEdit} onDelete={onDelete} />
					</Col>
				))}
			</Row>
		</DragDropContext>
	);
};

export default TaskKanbanBoard;