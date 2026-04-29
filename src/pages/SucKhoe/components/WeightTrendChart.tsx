import { Card } from 'antd';
import Chart from 'react-apexcharts';

interface WeightTrendChartProps {
	labels: string[];
	values: number[];
}

const WeightTrendChart = ({ labels, values }: WeightTrendChartProps) => {
	return (
		<Card className='section-card chart-card' title='Thay đổi cân nặng'>
			<Chart
				type='line'
				height={300}
				series={[{ name: 'Cân nặng', data: values }]}
				options={{
					chart: { toolbar: { show: false } },
					xaxis: { categories: labels },
					stroke: { curve: 'smooth', width: 3 },
					markers: { size: 4 },
					colors: ['#17324d'],
					grid: { strokeDashArray: 4 },
				}}
			/>
		</Card>
	);
};

export default WeightTrendChart;