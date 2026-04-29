import { Card } from 'antd';
import moment from 'moment';
import { useState } from 'react';
import { useModel } from 'umi';
import type { SuckhoeModel, WorkoutRecord, WorkoutType } from '../types';
import WorkoutFilters from './WorkoutFilters';
import WorkoutFormModal from './WorkoutFormModal';
import WorkoutTable from './WorkoutTable';

const WorkoutLogSection = () => {
	const { workouts, addWorkout, updateWorkout, deleteWorkout } = useModel('suckhoe' as any) as SuckhoeModel;
	const [visible, setVisible] = useState(false);
	const [editingRecord, setEditingRecord] = useState<WorkoutRecord | undefined>();
	const [searchText, setSearchText] = useState('');
	const [typeFilter, setTypeFilter] = useState<WorkoutType | 'Tất cả'>('Tất cả');
	const [dateRange, setDateRange] = useState<[string, string] | null>(null);

	const filteredData = workouts.filter((item: WorkoutRecord) => {
		const matchedName = item.name.toLowerCase().includes(searchText.toLowerCase().trim());
		const matchedType = typeFilter === 'Tất cả' || item.type === typeFilter;
		const matchedDate = !dateRange
			? true
			: moment(item.date).valueOf() >= moment(dateRange[0]).startOf('day').valueOf() &&
			  moment(item.date).valueOf() <= moment(dateRange[1]).endOf('day').valueOf();
		return matchedName && matchedType && matchedDate;
	});

	return (
		<Card className='section-card' title='Nhật ký tập luyện'>
			<WorkoutFilters
				searchText={searchText}
				setSearchText={setSearchText}
				typeFilter={typeFilter}
				setTypeFilter={setTypeFilter}
				dateRange={dateRange}
				setDateRange={setDateRange}
				onCreate={() => {
					setEditingRecord(undefined);
					setVisible(true);
				}}
				onReset={() => {
					setSearchText('');
					setTypeFilter('Tất cả');
					setDateRange(null);
				}}
			/>
			<WorkoutTable
				data={filteredData}
				onEdit={(record) => {
					setEditingRecord(record);
					setVisible(true);
				}}
				onDelete={(id) => deleteWorkout(id)}
			/>
			<WorkoutFormModal
				visible={visible}
				record={editingRecord}
				onSubmit={(value) => {
					if (editingRecord) updateWorkout(editingRecord.id, value);
					else addWorkout({ ...value, id: `workout-${Date.now()}` });
					setVisible(false);
					setEditingRecord(undefined);
				}}
				onCancel={() => {
					setVisible(false);
					setEditingRecord(undefined);
				}}
			/>
		</Card>
	);
};

export default WorkoutLogSection;