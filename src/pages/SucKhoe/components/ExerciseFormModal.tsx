import { Button, Form, Input, InputNumber, Modal, Select } from 'antd';
import { useEffect } from 'react';
import type { ExerciseRecord } from '../types';
import { exerciseDifficulties, muscleGroups } from '../utils';

interface ExerciseFormModalProps {
	visible: boolean;
	record?: ExerciseRecord;
	onSubmit: (value: ExerciseRecord) => void;
	onCancel: () => void;
}

const ExerciseFormModal = ({ visible, record, onSubmit, onCancel }: ExerciseFormModalProps) => {
	const [form] = Form.useForm();

	useEffect(() => {
		if (visible) {
			form.setFieldsValue(record || {});
		}
	}, [form, record, visible]);

	return (
		<Modal destroyOnClose visible={visible} title={record ? 'Sửa bài tập' : 'Thêm bài tập'} footer={null} onCancel={onCancel}>
			<Form
				form={form}
				layout='vertical'
				onFinish={(values) => {
					onSubmit({
						...(record || { id: '' }),
						...values,
						caloriesPerHour: Number(values.caloriesPerHour || 0),
					});
					form.resetFields();
				}}
			>
				<Form.Item name='name' label='Tên bài tập' rules={[{ required: true, message: 'Vui lòng nhập tên bài tập' }]}>
					<Input />
				</Form.Item>
				<Form.Item name='muscleGroup' label='Nhóm cơ tác động' rules={[{ required: true, message: 'Vui lòng chọn nhóm cơ' }]}>
					<Select options={muscleGroups.map((item) => ({ value: item, label: item }))} />
				</Form.Item>
				<Form.Item name='difficulty' label='Mức độ khó' rules={[{ required: true, message: 'Vui lòng chọn mức độ khó' }]}>
					<Select options={exerciseDifficulties.map((item) => ({ value: item, label: item }))} />
				</Form.Item>
				<Form.Item name='description' label='Mô tả ngắn' rules={[{ required: true, message: 'Vui lòng nhập mô tả' }]}>
					<Input.TextArea rows={3} />
				</Form.Item>
				<Form.Item name='caloriesPerHour' label='Calo đốt trung bình/giờ' rules={[{ required: true, message: 'Vui lòng nhập calo' }]}>
					<InputNumber style={{ width: '100%' }} min={0} />
				</Form.Item>
				<Form.Item name='instructions' label='Hướng dẫn thực hiện' rules={[{ required: true, message: 'Vui lòng nhập hướng dẫn' }]}>
					<Input.TextArea rows={5} />
				</Form.Item>
				<div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
					<Button onClick={onCancel}>Hủy</Button>
					<Button type='primary' htmlType='submit'>Lưu</Button>
				</div>
			</Form>
		</Modal>
	);
};

export default ExerciseFormModal;