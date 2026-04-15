import { Button, Form, Input, InputNumber, Modal, Select } from 'antd';
import { useEffect } from 'react';
import { ROOM_TYPES, RESPONSIBLE_PEOPLE } from '../constants';
import type { RoomRecord } from '../types';

interface Props {
	visible: boolean;
	editingRoom?: RoomRecord;
	rooms: RoomRecord[];
	onCancel: () => void;
	onSubmit: (values: Omit<RoomRecord, 'id'>) => void;
}

const RoomFormModal = ({ visible, editingRoom, rooms, onCancel, onSubmit }: Props) => {
	const [form] = Form.useForm();

	useEffect(() => {
		if (visible) {
			form.setFieldsValue(editingRoom ?? { loaiPhong: ROOM_TYPES[0], nguoiPhuTrach: RESPONSIBLE_PEOPLE[0] });
		} else {
			form.resetFields();
		}
	}, [visible, editingRoom, form]);

	return (
		<Modal
			destroyOnClose
			footer={null}
			maskClosable={false}
			title={editingRoom ? 'Chỉnh sửa phòng học' : 'Thêm phòng học'}
			visible={visible}
			onCancel={onCancel}
		>
			<Form
				form={form}
				layout="vertical"
				onFinish={(values: Omit<RoomRecord, 'id'>) => {
					onSubmit({
						maPhong: values.maPhong.trim(),
						tenPhong: values.tenPhong.trim(),
						soChoNgoi: values.soChoNgoi,
						loaiPhong: values.loaiPhong,
						nguoiPhuTrach: values.nguoiPhuTrach,
					});
				}}
			>
				<Form.Item
					label="Mã phòng"
					name="maPhong"
					rules={[
						{ required: true, message: 'Vui lòng nhập mã phòng' },
						{ whitespace: true, message: 'Mã phòng không được để trống' },
						{ max: 10, message: 'Mã phòng tối đa 10 ký tự' },
						{
							validator: (_, value) => {
								const currentValue = String(value ?? '').trim().toLowerCase();
								const existed = rooms.some((item) => item.id !== editingRoom?.id && item.maPhong.trim().toLowerCase() === currentValue);
								return existed ? Promise.reject(new Error('Mã phòng đã tồn tại')) : Promise.resolve();
							},
						},
					]}
				>
					<Input maxLength={10} placeholder="Nhập mã phòng" />
				</Form.Item>

				<Form.Item
					label="Tên phòng"
					name="tenPhong"
					rules={[
						{ required: true, message: 'Vui lòng nhập tên phòng' },
						{ whitespace: true, message: 'Tên phòng không được để trống' },
						{ max: 50, message: 'Tên phòng tối đa 50 ký tự' },
						{
							validator: (_, value) => {
								const currentValue = String(value ?? '').trim().toLowerCase();
								const existed = rooms.some((item) => item.id !== editingRoom?.id && item.tenPhong.trim().toLowerCase() === currentValue);
								return existed ? Promise.reject(new Error('Tên phòng đã tồn tại')) : Promise.resolve();
							},
						},
					]}
				>
					<Input maxLength={50} placeholder="Nhập tên phòng" />
				</Form.Item>

				<Form.Item
					label="Người phụ trách"
					name="nguoiPhuTrach"
					rules={[{ required: true, message: 'Vui lòng chọn người phụ trách' }]}
				>
					<Select
						placeholder="Chọn người phụ trách"
						showSearch
						optionFilterProp="label"
						options={RESPONSIBLE_PEOPLE.map((item) => ({ value: item, label: item }))}
					/>
				</Form.Item>

				<Form.Item
					label="Số chỗ ngồi"
					name="soChoNgoi"
					rules={[
						{ required: true, message: 'Vui lòng nhập số chỗ ngồi' },
						{
							validator: (_, value) => {
								if (value === undefined || value === null) {
									return Promise.resolve();
								}
								if (value < 10) {
									return Promise.reject(new Error('Số chỗ ngồi tối thiểu 10'));
								}
								if (value > 200) {
									return Promise.reject(new Error('Số chỗ ngồi tối đa 200'));
								}
								return Promise.resolve();
							},
						},
					]}
				>
					<InputNumber min={10} max={200} style={{ width: '100%' }} placeholder="Nhập số chỗ ngồi" />
				</Form.Item>

				<Form.Item
					label="Loại phòng"
					name="loaiPhong"
					rules={[{ required: true, message: 'Vui lòng chọn loại phòng' }]}
				>
					<Select options={ROOM_TYPES.map((item) => ({ value: item, label: item }))} />
				</Form.Item>

				<div className="form-footer">
					<Button htmlType="submit" type="primary">
						{editingRoom ? 'Lưu lại' : 'Thêm mới'}
					</Button>
					<Button onClick={onCancel}>Hủy</Button>
				</div>
			</Form>
		</Modal>
	);
};

export default RoomFormModal;
