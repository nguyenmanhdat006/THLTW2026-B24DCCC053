import type { TaskPriority, TaskStatus } from './types';

export const TASK_STORAGE_KEY = 'personal-task-board';

export const TASK_STATUS_META: Record<TaskStatus, { label: string; color: string }> = {
	todo: {
		label: 'Cần làm',
		color: 'default',
	},
	doing: {
		label: 'Đang làm',
		color: 'processing',
	},
	done: {
		label: 'Hoàn thành',
		color: 'success',
	},
};

export const TASK_STATUS_OPTIONS = Object.entries(TASK_STATUS_META).map(([value, meta]) => ({
	label: meta.label,
	value,
}));

export const TASK_PRIORITY_META: Record<TaskPriority, { label: string; color: string }> = {
	high: {
		label: 'Cao',
		color: 'red',
	},
	medium: {
		label: 'Trung bình',
		color: 'gold',
	},
	low: {
		label: 'Thấp',
		color: 'green',
	},
};

export const TASK_PRIORITY_OPTIONS = Object.entries(TASK_PRIORITY_META).map(([value, meta]) => ({
	label: meta.label,
	value,
}));

export const TASK_SORT_OPTIONS = [
	{ label: 'Deadline gần nhất', value: 'asc' },
	{ label: 'Deadline xa nhất', value: 'desc' },
];
