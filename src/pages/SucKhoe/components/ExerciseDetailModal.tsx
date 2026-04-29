import { Descriptions, Modal } from 'antd';
import type { ExerciseRecord } from '../types';
import { muscleGroupLabels } from '../utils';

interface ExerciseDetailModalProps {
	record?: ExerciseRecord;
	onClose: () => void;
}

const ExerciseDetailModal = ({ record, onClose }: ExerciseDetailModalProps) => {
	return (
		<Modal visible={!!record} title={record?.name} footer={null} onCancel={onClose} destroyOnClose>
			{record ? (
				<Descriptions column={1} bordered size='small'>
					<Descriptions.Item label='Nhóm cơ'>{muscleGroupLabels[record.muscleGroup]}</Descriptions.Item>
					<Descriptions.Item label='Mức độ khó'>{record.difficulty}</Descriptions.Item>
					<Descriptions.Item label='Calo đốt trung bình/giờ'>{record.caloriesPerHour}</Descriptions.Item>
					<Descriptions.Item label='Mô tả'>{record.description}</Descriptions.Item>
					<Descriptions.Item label='Hướng dẫn'>{record.instructions}</Descriptions.Item>
				</Descriptions>
			) : null}
		</Modal>
	);
};

export default ExerciseDetailModal;