import { Segmented } from 'antd';
import { GoalStatus } from '../types';

interface GoalFiltersProps {
	statusFilter: GoalStatus | 'Tất cả';
	onChange: (value: GoalStatus | 'Tất cả') => void;
}

const GoalFilters = ({ statusFilter, onChange }: GoalFiltersProps) => {
	return <Segmented value={statusFilter} onChange={(value) => onChange(value as GoalStatus | 'Tất cả')} options={['Tất cả', 'Đang thực hiện', 'Đã đạt', 'Đã hủy']} />;
};

export default GoalFilters;