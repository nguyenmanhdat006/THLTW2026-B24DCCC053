import { Button, Card } from 'antd';
import { useState } from 'react';
import { useModel } from 'umi';
import type { HealthMetricRecord, SuckhoeModel } from '../types';
import HealthMetricModal from './HealthMetricModal';
import HealthMetricsTable from './HealthMetricsTable';

const HealthMetricsSection = () => {
	const { healthMetrics, addHealthMetric, updateHealthMetric, deleteHealthMetric } = useModel('suckhoe' as any) as SuckhoeModel;
	const [visible, setVisible] = useState(false);
	const [editingRecord, setEditingRecord] = useState<HealthMetricRecord | undefined>();

	return (
		<Card
			className='section-card'
			title='Nhật ký chỉ số sức khỏe'
			extra={<Button type='primary' onClick={() => { setEditingRecord(undefined); setVisible(true); }}>Thêm chỉ số</Button>}
		>
			<HealthMetricsTable
				data={healthMetrics}
				onEdit={(record) => {
					setEditingRecord(record);
					setVisible(true);
				}}
				onDelete={(id) => deleteHealthMetric(id)}
			/>
			<HealthMetricModal
				visible={visible}
				record={editingRecord}
				onSubmit={(value) => {
					if (editingRecord) updateHealthMetric(editingRecord.id, value);
					else addHealthMetric({ ...value, id: `metric-${Date.now()}` });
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

export default HealthMetricsSection;