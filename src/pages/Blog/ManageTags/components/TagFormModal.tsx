import { Form, Input, Modal } from 'antd';
import { useEffect } from 'react';

interface TagFormModalProps {
	open: boolean;
	initialName?: string;
	onCancel: () => void;
	onSubmit: (name: string) => void;
}

const TagFormModal = ({ open, initialName, onCancel, onSubmit }: TagFormModalProps) => {
	const [form] = Form.useForm<{ name: string }>();

	useEffect(() => {
		if (open) form.setFieldsValue({ name: initialName || '' });
	}, [open, initialName]);

	return (
		<Modal
			visible={open}
			title={initialName ? 'Sửa thẻ' : 'Thêm thẻ'}
			onCancel={onCancel}
			onOk={() => form.submit()}
			destroyOnClose
		>
			<Form
				form={form}
				layout='vertical'
				onFinish={(values) => {
					onSubmit(values.name.trim());
				}}
			>
				<Form.Item
					name='name'
					label='Tên thẻ'
					rules={[
						{ required: true, message: 'Nhập tên thẻ' },
						{ whitespace: true, message: 'Tên thẻ không hợp lệ' },
					]}
				>
					<Input />
				</Form.Item>
			</Form>
		</Modal>
	);
};

export default TagFormModal;
