import { DeleteOutlined, EditOutlined } from '@ant-design/icons';
import { Button, Popconfirm, Space, Table, Tag } from 'antd';
import type { HealthMetricRecord } from '../types';
import { formatDate, getBmi, getBmiMeta } from '../utils';

interface HealthMetricsTableProps {
	data: HealthMetricRecord[];
	onEdit: (record: HealthMetricRecord) => void;
	onDelete: (id: string) => void;
}

const HealthMetricsTable = ({ data, onEdit, onDelete }: HealthMetricsTableProps) => {
	return (
		<Table
			rowKey='id'
			pagination={{ pageSize: 6 }}
			dataSource={data}
			columns={[
				{ title: 'Ngày', dataIndex: 'date', render: (value) => formatDate(value) },
				{ title: 'Cân nặng (kg)', dataIndex: 'weight' },
				{ title: 'Chiều cao (cm)', dataIndex: 'height' },
				{
					title: 'BMI',
					render: (_, record) => {
						const bmi = getBmi(record.weight, record.height);
						const meta = getBmiMeta(bmi);
						return <Tag color={meta.color}>{`${bmi} - ${meta.label}`}</Tag>;
					},
				},
				{ title: 'Nhịp tim lúc nghỉ (bpm)', dataIndex: 'restingHeartRate' },
				{ title: 'Giờ ngủ', dataIndex: 'sleepHours' },
				{
					title: 'Thao tác',
					render: (_, record) => (
						<Space>
							<Button icon={<EditOutlined />} onClick={() => onEdit(record)} />
							<Popconfirm title='Xóa chỉ số này?' onConfirm={() => onDelete(record.id)}>
								<Button danger icon={<DeleteOutlined />} />
							</Popconfirm>
						</Space>
					),
				},
			]}
		/>
	);
};

export default HealthMetricsTable;