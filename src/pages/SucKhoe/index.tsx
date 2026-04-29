import { Tabs } from 'antd';
import { useModel } from 'umi';
import DashboardSection from './components/DashboardSection';
import ExerciseLibrarySection from './components/ExerciseLibrarySection';
import GoalSection from './components/GoalSection';
import HealthMetricsSection from './components/HealthMetricsSection';
import WorkoutLogSection from './components/WorkoutLogSection';
import type { SuckhoeModel } from './types';
import './style.less';

const SucKhoePage = () => {
	const model = useModel('suckhoe' as any) as SuckhoeModel;

	return (
		<div className='suc-khoe-page'>
			<div className='hero-card'>
				<div className='hero-subtitle'>Ứng dụng thể dục và theo dõi sức khỏe</div>
				<h1>Quản lý tập luyện, chỉ số và mục tiêu trong một nơi</h1>
				<p>Theo dõi tiến độ, nhật ký và thư viện bài tập với dữ liệu mẫu có thể chỉnh sửa trực tiếp.</p>
			</div>
			<Tabs defaultActiveKey='dashboard'>
				<Tabs.TabPane tab='Dashboard' key='dashboard'>
					<DashboardSection workouts={model.workouts} healthMetrics={model.healthMetrics} goals={model.goals} />
				</Tabs.TabPane>
				<Tabs.TabPane tab='Nhật ký tập luyện' key='workout-log'>
					<WorkoutLogSection />
				</Tabs.TabPane>
				<Tabs.TabPane tab='Nhật ký chỉ số sức khỏe' key='health-metrics'>
					<HealthMetricsSection />
				</Tabs.TabPane>
				<Tabs.TabPane tab='Quản lý mục tiêu' key='goals'>
					<GoalSection />
				</Tabs.TabPane>
				<Tabs.TabPane tab='Thư viện bài tập' key='exercise-library'>
					<ExerciseLibrarySection />
				</Tabs.TabPane>
			</Tabs>
		</div>
	);
};

export default SucKhoePage;