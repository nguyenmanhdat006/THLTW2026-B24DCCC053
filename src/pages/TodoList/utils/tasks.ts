import moment from 'moment';
import { TASK_STORAGE_KEY } from '../constants';
import type { TaskFilterStatus, TaskFormValues, TaskItem, TaskSortOrder, TaskStats, TaskStatus } from '../types';

const parseDeadline = (value: string) => moment(value, 'YYYY-MM-DD', true);

const createId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

export const loadTasks = (): TaskItem[] => {
	if (typeof window === 'undefined') {
		return [];
	}

	try {
		const rawValue = window.localStorage.getItem(TASK_STORAGE_KEY);
		if (!rawValue) {
			return [];
		}

		const parsedValue = JSON.parse(rawValue) as TaskItem[];
		return Array.isArray(parsedValue) ? parsedValue.filter((task) => task?.id && task?.name) : [];
	} catch {
		return [];
	}
};

export const saveTasks = (tasks: TaskItem[]) => {
	if (typeof window === 'undefined') {
		return;
	}

	window.localStorage.setItem(TASK_STORAGE_KEY, JSON.stringify(tasks));
};

export const createTaskFromValues = (values: TaskFormValues, status: TaskStatus): TaskItem => {
	const now = moment().toISOString();

	return {
		id: createId(),
		name: values.name.trim(),
		description: values.description?.trim() || '',
		deadline: values.deadline.format('YYYY-MM-DD'),
		priority: values.priority,
		tags: values.tags?.filter(Boolean) || [],
		status,
		createdAt: now,
		updatedAt: now,
	};
};

export const updateTaskFromValues = (task: TaskItem, values: TaskFormValues): TaskItem => ({
	...task,
	name: values.name.trim(),
	description: values.description?.trim() || '',
	deadline: values.deadline.format('YYYY-MM-DD'),
	priority: values.priority,
	tags: values.tags?.filter(Boolean) || [],
	updatedAt: moment().toISOString(),
});

export const calculateTaskStats = (tasks: TaskItem[]): TaskStats => {
	const today = moment().startOf('day');

	return tasks.reduce(
		(stats, task) => {
			const deadline = parseDeadline(task.deadline);
			const isOverdue = task.status !== 'done' && deadline.isValid() && deadline.isBefore(today, 'day');

			return {
				total: stats.total + 1,
				completed: stats.completed + (task.status === 'done' ? 1 : 0),
				overdue: stats.overdue + (isOverdue ? 1 : 0),
			};
		},
		{ total: 0, completed: 0, overdue: 0 },
	);
};

export const filterAndSortTasks = (
	tasks: TaskItem[],
	keyword: string,
	status: TaskFilterStatus,
	sortOrder: TaskSortOrder,
) => {
	const normalizedKeyword = keyword.trim().toLowerCase();

	return tasks
		.filter((task) => {
			const matchesKeyword =
				!normalizedKeyword ||
				[task.name, task.description, task.tags.join(' ')].join(' ').toLowerCase().includes(normalizedKeyword);
			const matchesStatus = status === 'all' || task.status === status;

			return matchesKeyword && matchesStatus;
		})
		.sort((left, right) => {
			const leftDeadline = parseDeadline(left.deadline).valueOf();
			const rightDeadline = parseDeadline(right.deadline).valueOf();

			return sortOrder === 'asc' ? leftDeadline - rightDeadline : rightDeadline - leftDeadline;
		});
};

export const groupTasksByStatus = (tasks: TaskItem[]) => {
	return tasks.reduce<Record<TaskStatus, TaskItem[]>>(
		(accumulator, task) => {
			accumulator[task.status].push(task);
			return accumulator;
		},
		{ todo: [], doing: [], done: [] },
	);
};

export const deleteTaskById = (tasks: TaskItem[], taskId: string) => tasks.filter((task) => task.id !== taskId);

export const formatTaskDeadline = (deadline: string) => parseDeadline(deadline).format('DD/MM/YYYY');

export const moveTask = (
	tasks: TaskItem[],
	sourceStatus: TaskStatus,
	sourceIndex: number,
	destinationStatus: TaskStatus,
	destinationIndex: number,
): TaskItem[] => {
	const groupedTasks = groupTasksByStatus(tasks);
	const sourceTasks = [...groupedTasks[sourceStatus]];
	const destinationTasks = sourceStatus === destinationStatus ? sourceTasks : [...groupedTasks[destinationStatus]];
	const [movedTask] = sourceTasks.splice(sourceIndex, 1);

	if (!movedTask) {
		return tasks;
	}

	const updatedTask = {
		...movedTask,
		status: destinationStatus,
		updatedAt: moment().toISOString(),
	};

	destinationTasks.splice(destinationIndex, 0, updatedTask);

	if (sourceStatus === destinationStatus) {
		groupedTasks[sourceStatus] = destinationTasks;
	} else {
		groupedTasks[sourceStatus] = sourceTasks;
		groupedTasks[destinationStatus] = destinationTasks;
	}

	return [...groupedTasks.todo, ...groupedTasks.doing, ...groupedTasks.done];
};
