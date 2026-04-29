import { Card, Col, Progress, Row, Statistic } from 'antd';

interface DashboardStatsProps {
	monthlyWorkouts: number;
	monthlyCalories: number;
	streak: number;
	completedGoals: number;
}

const DashboardStats = ({ monthlyWorkouts, monthlyCalories, streak, completedGoals }: DashboardStatsProps) => {
	return (
		<Row gutter={[16, 16]}>
			<Col xs={24} md={6}>
				<Card className='metric-card'>
					<Statistic title='Tổng buổi tập trong tháng' value={monthlyWorkouts} suffix='buổi' />
				</Card>
			</Col>
			<Col xs={24} md={6}>
				<Card className='metric-card'>
					<Statistic title='Tổng calo đã đốt' value={monthlyCalories} suffix='kcal' />
				</Card>
			</Col>
			<Col xs={24} md={6}>
				<Card className='metric-card'>
					<Statistic title='Số ngày tập liên tiếp' value={streak} suffix='ngày' />
				</Card>
			</Col>
			<Col xs={24} md={6}>
				<Card className='metric-card'>
					<Statistic title='Mục tiêu hoàn thành' value={completedGoals} suffix='%' />
					<Progress percent={completedGoals} status={completedGoals >= 100 ? 'success' : 'active'} />
				</Card>
			</Col>
		</Row>
	);
};

export default DashboardStats;