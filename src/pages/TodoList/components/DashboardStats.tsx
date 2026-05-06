import { Card, Col, Row, Statistic } from 'antd';
import type { TaskStats } from '../types';

interface DashboardStatsProps {
	stats: TaskStats;
}

const DashboardStats = ({ stats }: DashboardStatsProps) => {
	return (
		<Row gutter={[16, 16]}>
			<Col xs={24} md={8}>
				<Card bordered={false}>
					<Statistic title='Tổng số task' value={stats.total} />
				</Card>
			</Col>
			<Col xs={24} md={8}>
				<Card bordered={false}>
					<Statistic title='Task hoàn thành' value={stats.completed} />
				</Card>
			</Col>
			<Col xs={24} md={8}>
				<Card bordered={false}>
					<Statistic title='Task quá hạn' value={stats.overdue} />
				</Card>
			</Col>
		</Row>
	);
};

export default DashboardStats;