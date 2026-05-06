import { Button, DatePicker, Form, Input, Modal, Select } from 'antd';
import moment from 'moment';
import { useEffect } from 'react';
import { TASK_PRIORITY_OPTIONS } from '../constants';
import type { TaskFormValues, TaskItem } from '../types';

interface TaskFormModalProps {
	visible: boolean;
	task: TaskItem | null;
	onCancel: () => void;
	onSubmit: (values: TaskFormValues) => void;
}

const TaskFormModal = ({ visible, task, onCancel, onSubmit }: TaskFormModalProps) => {
	const [form] = Form.useForm<TaskFormValues>();

	useEffect(() => {
		if (visible) {
			form.setFieldsValue({
				name: task?.name || '',
				description: task?.description || '',
				deadline: task?.deadline ? moment(task.deadline, 'YYYY-MM-DD') : moment(),
				priority: task?.priority || 'medium',
				tags: task?.tags || [],
			});
		}
	}, [form, task, visible]);

	return (
		<Modal destroyOnClose footer={null} title={task ? 'Chỉnh sửa task' : 'Thêm task mới'} visible={visible} onCancel={onCancel}>
			<Form form={form} layout='vertical' onFinish={onSubmit}>
				<Form.Item name='name' label='Tên task' rules={[{ required: true, message: 'Vui lòng nhập tên task' }]}>
					<Input placeholder='Ví dụ: Hoàn thành báo cáo tuần' />
				</Form.Item>
				<Form.Item name='description' label='Mô tả'>
					<Input.TextArea rows={4} placeholder='Mô tả ngắn cho task' />
				</Form.Item>
				<Form.Item name='deadline' label='Deadline' rules={[{ required: true, message: 'Vui lòng chọn deadline' }]}>
					<DatePicker style={{ width: '100%' }} format='DD/MM/YYYY' />
				</Form.Item>
				<Form.Item name='priority' label='Mức độ ưu tiên' rules={[{ required: true, message: 'Vui lòng chọn mức độ ưu tiên' }]}>
					<Select options={TASK_PRIORITY_OPTIONS} />
				</Form.Item>
				<Form.Item name='tags' label='Tag'>
					<Select mode='tags' placeholder='Nhập tag rồi nhấn Enter' tokenSeparators={[',']} />
				</Form.Item>
				<div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
					<Button onClick={onCancel}>Hủy</Button>
					<Button htmlType='submit' type='primary'>
						{task ? 'Cập nhật' : 'Thêm mới'}
					</Button>
				</div>
			</Form>
		</Modal>
	);
};

export default TaskFormModal;