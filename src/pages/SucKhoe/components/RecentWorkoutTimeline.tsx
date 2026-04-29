import { Card, Timeline, Typography } from 'antd';
import type { WorkoutRecord } from '../types';
import { formatDate } from '../utils';

interface RecentWorkoutTimelineProps {
	workouts: WorkoutRecord[];
}

const RecentWorkoutTimeline = ({ workouts }: RecentWorkoutTimelineProps) => {
	return (
		<Card className='section-card' title='5 buổi tập gần nhất'>
			<Timeline>
				{workouts.map((item) => (
					<Timeline.Item key={item.id} color={item.status === 'Hoàn thành' ? 'green' : 'gray'}>
						<Typography.Text strong>{item.name}</Typography.Text>
						<div>{`${formatDate(item.date)} - ${item.type} - ${item.duration} phút - ${item.calories} kcal`}</div>
						<Typography.Text type='secondary'>{item.note}</Typography.Text>
					</Timeline.Item>
				))}
			</Timeline>
		</Card>
	);
};

export default RecentWorkoutTimeline;