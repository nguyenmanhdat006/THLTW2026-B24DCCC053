import { Button, Space, Table, Tag, Typography } from 'antd';
import type { ColumnsType } from 'antd/lib/table';
import { TASK_PRIORITY_META, TASK_STATUS_META } from '../constants';
import { formatTaskDeadline } from '../utils/tasks';
import type { TaskItem, TaskPriority, TaskStatus } from '../types';

interface TaskTableProps {
	tasks: TaskItem[];
	onEdit: (task: TaskItem) => void;
	onDelete: (taskId: string) => void;
}

const TaskTable = ({ tasks, onEdit, onDelete }: TaskTableProps) => {
	const columns: ColumnsType<TaskItem> = [
		{
			title: 'Tên task',
			dataIndex: 'name',
			key: 'name',
			render: (value: string, record) => (
				<Space direction='vertical' size={2}>
					<Typography.Text strong>{value}</Typography.Text>
					<Typography.Text type='secondary'>{record.description || 'Không có mô tả'}</Typography.Text>
				</Space>
			),
		},
		{
			title: 'Trạng thái',
			dataIndex: 'status',
			key: 'status',
			render: (value: TaskStatus) => <Tag color={TASK_STATUS_META[value].color}>{TASK_STATUS_META[value].label}</Tag>,
		},
		{
			title: 'Ưu tiên',
			dataIndex: 'priority',
			key: 'priority',
			render: (value: TaskPriority) => <Tag color={TASK_PRIORITY_META[value].color}>{TASK_PRIORITY_META[value].label}</Tag>,
		},
		{
			title: 'Deadline',
			dataIndex: 'deadline',
			key: 'deadline',
			render: (value: string) => formatTaskDeadline(value),
		},
		{
			title: 'Tag',
			dataIndex: 'tags',
			key: 'tags',
			render: (value: string[]) => (
				<Space size={[4, 4]} wrap>
					{value.length ? value.map((tag) => <Tag key={tag}>{tag}</Tag>) : <Typography.Text type='secondary'>-</Typography.Text>}
				</Space>
			),
		},
		{
			title: 'Thao tác',
			key: 'actions',
			render: (_, record) => (
				<Space>
					<Button size='small' onClick={() => onEdit(record)}>
						Sửa
					</Button>
					<Button danger size='small' onClick={() => onDelete(record.id)}>
						Xóa
					</Button>
				</Space>
			),
		},
	];

	return <Table rowKey='id' columns={columns} dataSource={tasks} pagination={false} />;
};

export default TaskTable;