import { Button, Card, Empty } from 'antd';
import { useState } from 'react';
import { useModel } from 'umi';
import type { GoalRecord, GoalStatus, SuckhoeModel } from '../types';
import GoalCards from './GoalCards';
import GoalDrawerForm from './GoalDrawerForm';
import GoalFilters from './GoalFilters';

const GoalSection = () => {
	const { goals, addGoal, updateGoal, updateGoalCurrentValue, deleteGoal } = useModel('suckhoe' as any) as SuckhoeModel;
	const [visible, setVisible] = useState(false);
	const [editingRecord, setEditingRecord] = useState<GoalRecord | undefined>();
	const [statusFilter, setStatusFilter] = useState<GoalStatus | 'Tất cả'>('Tất cả');

	const filteredGoals = goals.filter((goal: GoalRecord) => statusFilter === 'Tất cả' || goal.status === statusFilter);

	return (
		<Card className='section-card' title='Quản lý mục tiêu' extra={<Button type='primary' onClick={() => { setEditingRecord(undefined); setVisible(true); }}>Thêm mục tiêu</Button>}>
			<div style={{ marginBottom: 16 }}>
				<GoalFilters statusFilter={statusFilter} onChange={setStatusFilter} />
			</div>
			{filteredGoals.length ? (
				<GoalCards
					goals={filteredGoals}
					onEdit={(record) => {
						setEditingRecord(record);
						setVisible(true);
					}}
					onDelete={(id) => deleteGoal(id)}
					onUpdateCurrentValue={(id, value) => updateGoalCurrentValue(id, value)}
				/>
			) : (
				<Empty description='Không có mục tiêu phù hợp' />
			)}
			<GoalDrawerForm
				visible={visible}
				record={editingRecord}
				onSubmit={(value) => {
					if (editingRecord) updateGoal(editingRecord.id, value);
					else addGoal({ ...value, id: `goal-${Date.now()}` });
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

export default GoalSection;