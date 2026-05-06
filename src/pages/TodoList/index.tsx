import { Button, Card, Space, Typography } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import './index.less';
import DashboardStats from './components/DashboardStats';
import TaskFilters from './components/TaskFilters';
import TaskFormModal from './components/TaskFormModal';
import TaskKanbanBoard from './components/TaskKanbanBoard';
import TaskTable from './components/TaskTable';
import { useTaskBoard } from './hooks/useTaskBoard';

const TodoList = () => {
	const {
		stats,
		filteredTasks,
		groupedTasks,
		keyword,
		setKeyword,
		statusFilter,
		setStatusFilter,
		sortOrder,
		setSortOrder,
		activeTask,
		isModalVisible,
		openCreateModal,
		openEditModal,
		closeModal,
		handleSaveTask,
		handleDeleteTask,
		handleMoveTask,
	} = useTaskBoard();

	return (
		<div className='task-board-page'>
			<div className='task-board-page__header'>
				<div>
					<Typography.Title className='task-board-page__title'>Quản lý công việc cá nhân</Typography.Title>
					<Typography.Paragraph className='task-board-page__subtitle'>Theo dõi task, kéo thả giữa các cột, lọc danh sách và lưu tự động vào localStorage.</Typography.Paragraph>
				</div>
				<Button icon={<PlusOutlined />} type='primary' onClick={openCreateModal}>
					Thêm task
				</Button>
			</div>

			<DashboardStats stats={stats} />

			<Card className='task-board-page__section' bordered={false}>
				<Space direction='vertical' size={16} style={{ width: '100%' }}>
					<TaskFilters
						keyword={keyword}
						statusFilter={statusFilter}
						sortOrder={sortOrder}
						onKeywordChange={setKeyword}
						onStatusChange={setStatusFilter}
						onSortChange={setSortOrder}
					/>
					<TaskTable tasks={filteredTasks} onEdit={openEditModal} onDelete={handleDeleteTask} />
				</Space>
			</Card>

			<div className='task-board-page__section'>
				<Typography.Title level={3}>Kanban board</Typography.Title>
				<TaskKanbanBoard groupedTasks={groupedTasks} onEdit={openEditModal} onDelete={handleDeleteTask} onMove={handleMoveTask} />
			</div>

			<TaskFormModal visible={isModalVisible} task={activeTask} onCancel={closeModal} onSubmit={handleSaveTask} />
		</div>
	);
};

export default TodoList;
