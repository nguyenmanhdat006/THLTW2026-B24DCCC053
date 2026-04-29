import { Button, DatePicker, Form, InputNumber, Modal } from 'antd';
import moment from 'moment';
import { useEffect } from 'react';
import type { HealthMetricRecord } from '../types';

interface HealthMetricModalProps {
	visible: boolean;
	record?: HealthMetricRecord;
	onSubmit: (value: HealthMetricRecord) => void;
	onCancel: () => void;
}

const HealthMetricModal = ({ visible, record, onSubmit, onCancel }: HealthMetricModalProps) => {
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
		<Modal destroyOnClose visible={visible} title={record ? 'Sửa chỉ số sức khỏe' : 'Thêm chỉ số sức khỏe'} footer={null} onCancel={onCancel}>
			<Form
				form={form}
				layout='vertical'
				onFinish={(values) => {
					onSubmit({
						...(record || { id: '' }),
						...values,
						date: values.date.format('YYYY-MM-DD'),
						weight: Number(values.weight || 0),
						height: Number(values.height || 0),
						restingHeartRate: Number(values.restingHeartRate || 0),
						sleepHours: Number(values.sleepHours || 0),
					});
					form.resetFields();
				}}
			>
				<Form.Item name='date' label='Ngày' rules={[{ required: true, message: 'Vui lòng chọn ngày' }]}>
					<DatePicker style={{ width: '100%' }} />
				</Form.Item>
				<Form.Item name='weight' label='Cân nặng (kg)' rules={[{ required: true, message: 'Vui lòng nhập cân nặng' }]}>
					<InputNumber style={{ width: '100%' }} min={1} step={0.1} />
				</Form.Item>
				<Form.Item name='height' label='Chiều cao (cm)' rules={[{ required: true, message: 'Vui lòng nhập chiều cao' }]}>
					<InputNumber style={{ width: '100%' }} min={1} />
				</Form.Item>
				<Form.Item name='restingHeartRate' label='Nhịp tim lúc nghỉ (bpm)' rules={[{ required: true, message: 'Vui lòng nhập nhịp tim' }]}>
					<InputNumber style={{ width: '100%' }} min={1} />
				</Form.Item>
				<Form.Item name='sleepHours' label='Giờ ngủ' rules={[{ required: true, message: 'Vui lòng nhập giờ ngủ' }]}>
					<InputNumber style={{ width: '100%' }} min={0} step={0.1} />
				</Form.Item>
				<div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
					<Button onClick={onCancel}>Hủy</Button>
					<Button type='primary' htmlType='submit'>Lưu</Button>
				</div>
			</Form>
		</Modal>
	);
};

export default HealthMetricModal;