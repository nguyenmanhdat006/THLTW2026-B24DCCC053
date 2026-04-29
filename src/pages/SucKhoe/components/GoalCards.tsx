import { Card, InputNumber, Popconfirm, Progress, Space, Tag, Typography } from 'antd';
import type { GoalRecord } from '../types';
import { formatDate, getGoalProgress } from '../utils';

interface GoalCardsProps {
	goals: GoalRecord[];
	onEdit: (record: GoalRecord) => void;
	onDelete: (id: string) => void;
	onUpdateCurrentValue: (id: string, value: number) => void;
}

const GoalCards = ({ goals, onEdit, onDelete, onUpdateCurrentValue }: GoalCardsProps) => {
	return (
		<Space direction='vertical' style={{ width: '100%' }} size={16}>
			{goals.map((goal) => {
				const progress = getGoalProgress(goal);
				return (
					<Card
						key={goal.id}
						className='goal-card'
						title={goal.name}
						extra={
							<Space>
								<Tag>{goal.type}</Tag>
								<Tag color={goal.status === 'Đã đạt' ? 'green' : goal.status === 'Đã hủy' ? 'red' : 'blue'}>{goal.status}</Tag>
							</Space>
						}
						actions={[
							<a key='edit' onClick={() => onEdit(goal)}>
								Chỉnh sửa
							</a>,
							<Popconfirm key='delete' title='Xóa mục tiêu này?' onConfirm={() => onDelete(goal.id)}>
								<a>Xóa</a>
							</Popconfirm>,
						]}
					>
						<Typography.Text type='secondary'>Deadline: {formatDate(goal.deadline)}</Typography.Text>
						<div style={{ marginTop: 12 }}>Giá trị mục tiêu: {goal.targetValue}</div>
						<div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
							<span>Giá trị hiện tại</span>
							<InputNumber min={0} value={goal.currentValue} onChange={(value) => onUpdateCurrentValue(goal.id, Number(value || 0))} />
						</div>
						<div style={{ marginTop: 12 }}>
							<Progress percent={progress} status={progress >= 100 ? 'success' : 'active'} />
						</div>
					</Card>
				);
			})}
		</Space>
	);
};

export default GoalCards;