import { useEffect, useMemo, useState } from 'react';
import {
	calculateTaskStats,
	createTaskFromValues,
	deleteTaskById,
	filterAndSortTasks,
	groupTasksByStatus,
	loadTasks,
	moveTask,
	saveTasks,
	updateTaskFromValues,
} from '../utils/tasks';
import type { TaskFilterStatus, TaskFormValues, TaskItem, TaskSortOrder, TaskStatus } from '../types';

export const useTaskBoard = () => {
	const [tasks, setTasks] = useState<TaskItem[]>([]);
	const [keyword, setKeyword] = useState('');
	const [statusFilter, setStatusFilter] = useState<TaskFilterStatus>('all');
	const [sortOrder, setSortOrder] = useState<TaskSortOrder>('asc');
	const [activeTask, setActiveTask] = useState<TaskItem | null>(null);
	const [isModalVisible, setIsModalVisible] = useState(false);

	useEffect(() => {
		setTasks(loadTasks());
	}, []);

	useEffect(() => {
		saveTasks(tasks);
	}, [tasks]);

	const stats = useMemo(() => calculateTaskStats(tasks), [tasks]);
	const filteredTasks = useMemo(
		() => filterAndSortTasks(tasks, keyword, statusFilter, sortOrder),
		[keyword, sortOrder, statusFilter, tasks],
	);
	const groupedTasks = useMemo(() => groupTasksByStatus(tasks), [tasks]);

	const openCreateModal = () => {
		setActiveTask(null);
		setIsModalVisible(true);
	};

	const openEditModal = (task: TaskItem) => {
		setActiveTask(task);
		setIsModalVisible(true);
	};

	const closeModal = () => {
		setIsModalVisible(false);
	};

	const handleSaveTask = (values: TaskFormValues) => {
		setTasks((currentTasks) => {
			if (activeTask) {
				return currentTasks.map((task) => (task.id === activeTask.id ? updateTaskFromValues(task, values) : task));
			}

			return [createTaskFromValues(values, 'todo'), ...currentTasks];
		});
		setIsModalVisible(false);
	};

	const handleDeleteTask = (taskId: string) => {
		setTasks((currentTasks) => deleteTaskById(currentTasks, taskId));
	};

	const handleMoveTask = (
		sourceStatus: TaskStatus,
		sourceIndex: number,
		destinationStatus: TaskStatus,
		destinationIndex: number,
	) => {
		setTasks((currentTasks) => moveTask(currentTasks, sourceStatus, sourceIndex, destinationStatus, destinationIndex));
	};

	return {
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
	};
};
