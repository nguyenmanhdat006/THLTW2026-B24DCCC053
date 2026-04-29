import { Card } from 'antd';
import Chart from 'react-apexcharts';

interface WorkoutWeeklyChartProps {
	labels: string[];
	values: number[];
}

const WorkoutWeeklyChart = ({ labels, values }: WorkoutWeeklyChartProps) => {
	return (
		<Card className='section-card chart-card' title='Số buổi tập theo tuần'>
			<Chart
				type='bar'
				height={300}
				series={[{ name: 'Buổi tập', data: values }]}
				options={{
					chart: { toolbar: { show: false } },
					plotOptions: { bar: { borderRadius: 8, columnWidth: '45%' } },
					dataLabels: { enabled: false },
					xaxis: { categories: labels },
					colors: ['#1b6b67'],
					grid: { strokeDashArray: 4 },
				}}
			/>
		</Card>
	);
};

export default WorkoutWeeklyChart;