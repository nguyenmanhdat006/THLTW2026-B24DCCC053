import { Button, DatePicker, Drawer, Form, Input, InputNumber, Select } from 'antd';
import moment from 'moment';
import { useEffect } from 'react';
import type { GoalRecord } from '../types';
import { goalStatuses, goalTypes } from '../utils';

interface GoalDrawerFormProps {
	visible: boolean;
	record?: GoalRecord;
	onSubmit: (value: GoalRecord) => void;
	onCancel: () => void;
}

const GoalDrawerForm = ({ visible, record, onSubmit, onCancel }: GoalDrawerFormProps) => {
	const [form] = Form.useForm();

	useEffect(() => {
		if (visible) {
			form.setFieldsValue({
				...record,
				deadline: record?.deadline ? moment(record.deadline) : moment().add(1, 'month'),
			});
		}
	}, [form, record, visible]);

	return (
		<Drawer visible={visible} title={record ? 'Sửa mục tiêu' : 'Thêm mục tiêu'} width={420} onClose={onCancel} destroyOnClose>
			<Form
				layout='vertical'
				form={form}
				onFinish={(values) => {
					onSubmit({
						...(record || { id: '' }),
						...values,
						deadline: values.deadline.format('YYYY-MM-DD'),
						targetValue: Number(values.targetValue || 0),
						currentValue: Number(values.currentValue || 0),
					});
					form.resetFields();
				}}
			>
				<Form.Item name='name' label='Tên mục tiêu' rules={[{ required: true, message: 'Vui lòng nhập tên mục tiêu' }]}>
					<Input />
				</Form.Item>
				<Form.Item name='type' label='Loại' rules={[{ required: true, message: 'Vui lòng chọn loại' }]}>
					<Select options={goalTypes.map((item) => ({ value: item, label: item }))} />
				</Form.Item>
				<Form.Item name='targetValue' label='Giá trị mục tiêu' rules={[{ required: true, message: 'Vui lòng nhập giá trị mục tiêu' }]}>
					<InputNumber style={{ width: '100%' }} min={0} />
				</Form.Item>
				<Form.Item name='currentValue' label='Giá trị hiện tại' rules={[{ required: true, message: 'Vui lòng nhập giá trị hiện tại' }]}>
					<InputNumber style={{ width: '100%' }} min={0} />
				</Form.Item>
				<Form.Item name='deadline' label='Deadline' rules={[{ required: true, message: 'Vui lòng chọn deadline' }]}>
					<DatePicker style={{ width: '100%' }} />
				</Form.Item>
				<Form.Item name='status' label='Trạng thái' rules={[{ required: true, message: 'Vui lòng chọn trạng thái' }]}>
					<Select options={goalStatuses.map((item) => ({ value: item, label: item }))} />
				</Form.Item>
				<div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
					<Button onClick={onCancel}>Hủy</Button>
					<Button type='primary' htmlType='submit'>Lưu</Button>
				</div>
			</Form>
		</Drawer>
	);
};

export default GoalDrawerForm;