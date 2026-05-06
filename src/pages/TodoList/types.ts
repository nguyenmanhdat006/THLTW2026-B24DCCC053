import type { Moment } from 'moment';

export type TaskStatus = 'todo' | 'doing' | 'done';

export type TaskPriority = 'high' | 'medium' | 'low';

export type TaskSortOrder = 'asc' | 'desc';

export type TaskFilterStatus = TaskStatus | 'all';

export interface TaskItem {
	id: string;
	name: string;
	description: string;
	deadline: string;
	priority: TaskPriority;
	tags: string[];
	status: TaskStatus;
	createdAt: string;
	updatedAt: string;
}

export interface TaskFormValues {
	name: string;
	description?: string;
	deadline: Moment;
	priority: TaskPriority;
	tags?: string[];
}

export interface TaskStats {
	total: number;
	completed: number;
	overdue: number;
}
