import { DeleteOutlined, EditOutlined } from '@ant-design/icons';
import { Button, Popconfirm, Space, Table, Tag } from 'antd';
import type { WorkoutRecord } from '../types';
import { formatDate } from '../utils';

interface WorkoutTableProps {
	data: WorkoutRecord[];
	onEdit: (record: WorkoutRecord) => void;
	onDelete: (id: string) => void;
}

const WorkoutTable = ({ data, onEdit, onDelete }: WorkoutTableProps) => {
	return (
		<Table
			rowKey='id'
			pagination={{ pageSize: 6 }}
			dataSource={data}
			columns={[
				{ title: 'Tên bài tập', dataIndex: 'name' },
				{ title: 'Ngày', dataIndex: 'date', render: (value) => formatDate(value) },
				{ title: 'Loại bài tập', dataIndex: 'type', render: (value) => <Tag>{value}</Tag> },
				{ title: 'Thời lượng (phút)', dataIndex: 'duration' },
				{ title: 'Calo đốt', dataIndex: 'calories' },
				{ title: 'Ghi chú', dataIndex: 'note' },
				{ title: 'Trạng thái', dataIndex: 'status', render: (value) => <Tag color={value === 'Hoàn thành' ? 'green' : 'red'}>{value}</Tag> },
				{
					title: 'Thao tác',
					render: (_, record) => (
						<Space>
							<Button icon={<EditOutlined />} onClick={() => onEdit(record)} />
							<Popconfirm title='Xóa buổi tập này?' onConfirm={() => onDelete(record.id)}>
								<Button danger icon={<DeleteOutlined />} />
							</Popconfirm>
						</Space>
					),
				},
			]}
		/>
	);
};

export default WorkoutTable;