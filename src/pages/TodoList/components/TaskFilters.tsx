import { Input, Select, Space } from 'antd';
import { TASK_SORT_OPTIONS, TASK_STATUS_OPTIONS } from '../constants';
import type { TaskFilterStatus, TaskSortOrder } from '../types';

interface TaskFiltersProps {
	keyword: string;
	statusFilter: TaskFilterStatus;
	sortOrder: TaskSortOrder;
	onKeywordChange: (value: string) => void;
	onStatusChange: (value: TaskFilterStatus) => void;
	onSortChange: (value: TaskSortOrder) => void;
}

const TaskFilters = ({ keyword, statusFilter, sortOrder, onKeywordChange, onStatusChange, onSortChange }: TaskFiltersProps) => {
	return (
		<Space size={12} wrap style={{ width: '100%', justifyContent: 'space-between' }}>
			<Input.Search allowClear placeholder='Tìm theo tên task' style={{ maxWidth: 320 }} value={keyword} onChange={(event) => onKeywordChange(event.target.value)} />
			<Space size={12} wrap>
				<Select value={statusFilter} style={{ width: 180 }} options={[{ label: 'Tất cả trạng thái', value: 'all' }, ...TASK_STATUS_OPTIONS]} onChange={onStatusChange} />
				<Select value={sortOrder} style={{ width: 180 }} options={TASK_SORT_OPTIONS} onChange={onSortChange} />
			</Space>
		</Space>
	);
};

export default TaskFilters;