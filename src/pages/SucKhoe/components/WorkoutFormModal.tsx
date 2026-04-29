import { Button, DatePicker, Form, Input, InputNumber, Modal, Select } from 'antd';
import moment from 'moment';
import { useEffect } from 'react';
import type { WorkoutRecord } from '../types';
import { workoutStatuses, workoutTypes } from '../utils';

interface WorkoutFormModalProps {
	visible: boolean;
	record?: WorkoutRecord;
	onSubmit: (value: WorkoutRecord) => void;
	onCancel: () => void;
}

const WorkoutFormModal = ({ visible, record, onSubmit, onCancel }: WorkoutFormModalProps) => {
	const [form] = Form.useForm();

	useEffect(() => {
		if (visible) {
			form.setFieldsValue({
				...record,
				date: record?.date ? moment(record.date) : moment(),
			});
		}
	}, [form, record, visible]);

	return (
		<Modal destroyOnClose visible={visible} title={record ? 'Sửa buổi tập' : 'Thêm buổi tập mới'} footer={null} onCancel={onCancel}>
			<Form
				form={form}
				layout='vertical'
				onFinish={(values) => {
					onSubmit({
						...(record || { id: '' }),
						...values,
						date: values.date.format('YYYY-MM-DD'),
						duration: Number(values.duration || 0),
						calories: Number(values.calories || 0),
					});
					form.resetFields();
				}}
			>
				<Form.Item name='name' label='Tên bài tập' rules={[{ required: true, message: 'Vui lòng nhập tên bài tập' }]}>
					<Input placeholder='Nhập tên bài tập' />
				</Form.Item>
				<Form.Item name='date' label='Ngày tập' rules={[{ required: true, message: 'Vui lòng chọn ngày tập' }]}>
					<DatePicker style={{ width: '100%' }} />
				</Form.Item>
				<Form.Item name='type' label='Loại bài tập' rules={[{ required: true, message: 'Vui lòng chọn loại bài tập' }]}>
					<Select options={workoutTypes.map((item) => ({ value: item, label: item }))} />
				</Form.Item>
				<Form.Item name='duration' label='Thời lượng (phút)' rules={[{ required: true, message: 'Vui lòng nhập thời lượng' }]}>
					<InputNumber style={{ width: '100%' }} min={1} />
				</Form.Item>
				<Form.Item name='calories' label='Calo đốt' rules={[{ required: true, message: 'Vui lòng nhập calo' }]}>
					<InputNumber style={{ width: '100%' }} min={0} />
				</Form.Item>
				<Form.Item name='note' label='Ghi chú'>
					<Input.TextArea rows={3} placeholder='Ghi chú ngắn' />
				</Form.Item>
				<Form.Item name='status' label='Trạng thái' rules={[{ required: true, message: 'Vui lòng chọn trạng thái' }]}>
					<Select options={workoutStatuses.map((item) => ({ value: item, label: item }))} />
				</Form.Item>
				<div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
					<Button onClick={onCancel}>Hủy</Button>
					<Button type='primary' htmlType='submit'>
						Lưu
					</Button>
				</div>
			</Form>
		</Modal>
	);
};

export default WorkoutFormModal;