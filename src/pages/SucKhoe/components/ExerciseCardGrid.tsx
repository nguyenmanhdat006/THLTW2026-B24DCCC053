import { DeleteOutlined, EditOutlined, EyeOutlined } from '@ant-design/icons';
import { Button, Card, Col, Popconfirm, Row, Space, Tag, Typography } from 'antd';
import type { ExerciseRecord } from '../types';
import { difficultyColorMap, muscleGroupLabels } from '../utils';

interface ExerciseCardGridProps {
	items: ExerciseRecord[];
	onView: (record: ExerciseRecord) => void;
	onEdit: (record: ExerciseRecord) => void;
	onDelete: (id: string) => void;
}

const ExerciseCardGrid = ({ items, onView, onEdit, onDelete }: ExerciseCardGridProps) => {
	return (
		<Row gutter={[16, 16]}>
			{items.map((item) => (
				<Col key={item.id} xs={24} md={12} lg={8}>
					<Card className='exercise-card' title={item.name} extra={<Tag color={difficultyColorMap[item.difficulty]}>{item.difficulty}</Tag>} onClick={() => onView(item)}>
						<Typography.Text type='secondary'>{muscleGroupLabels[item.muscleGroup]}</Typography.Text>
						<div style={{ marginTop: 8, minHeight: 56 }}>{item.description}</div>
						<div>Calo đốt trung bình/giờ: {item.caloriesPerHour}</div>
						<div style={{ marginTop: 16, display: 'flex', justifyContent: 'flex-end' }}>
							<Space>
								<Button icon={<EyeOutlined />} onClick={(event) => { event.stopPropagation(); onView(item); }} />
								<Button icon={<EditOutlined />} onClick={(event) => { event.stopPropagation(); onEdit(item); }} />
								<Popconfirm title='Xóa bài tập này?' onConfirm={() => onDelete(item.id)}>
									<Button danger icon={<DeleteOutlined />} onClick={(event) => event.stopPropagation()} />
								</Popconfirm>
							</Space>
						</div>
					</Card>
				</Col>
			))}
		</Row>
	);
};

export default ExerciseCardGrid;