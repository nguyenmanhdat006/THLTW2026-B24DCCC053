import { Col, Row } from 'antd';
import type { GoalRecord, HealthMetricRecord, WorkoutRecord } from '../types';
import { getGoalCompletionRate, getWorkoutMonthCalories, getWorkoutMonthTotal, getWorkoutStreak, getWorkoutWeeklyData, getWeightTrendData } from '../utils';
import DashboardStats from './DashboardStats';
import RecentWorkoutTimeline from './RecentWorkoutTimeline';
import WeightTrendChart from './WeightTrendChart';
import WorkoutWeeklyChart from './WorkoutWeeklyChart';

interface DashboardSectionProps {
	workouts: WorkoutRecord[];
	healthMetrics: HealthMetricRecord[];
	goals: GoalRecord[];
}

const DashboardSection = ({ workouts, healthMetrics, goals }: DashboardSectionProps) => {
	const weeklyData = getWorkoutWeeklyData(workouts);
	const weightTrendData = getWeightTrendData(healthMetrics);
	const recentWorkouts = [...workouts].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5);

	return (
		<div>
			<DashboardStats
				completedGoals={getGoalCompletionRate(goals)}
				monthlyCalories={getWorkoutMonthCalories(workouts)}
				monthlyWorkouts={getWorkoutMonthTotal(workouts)}
				streak={getWorkoutStreak(workouts)}
			/>
			<Row gutter={[16, 16]} className='dashboard-grid'>
				<Col xs={24} lg={12}>
					<WorkoutWeeklyChart labels={weeklyData.labels} values={weeklyData.values} />
				</Col>
				<Col xs={24} lg={12}>
					<WeightTrendChart labels={weightTrendData.labels} values={weightTrendData.values} />
				</Col>
				<Col xs={24}>
					<RecentWorkoutTimeline workouts={recentWorkouts} />
				</Col>
			</Row>
		</div>
	);
};

export default DashboardSection;