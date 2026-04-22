import { Form, Input, Modal, Select } from 'antd';
import { useEffect } from 'react';
import type { BlogPost, BlogTag, PostFormValues } from '../../shared/types';

interface PostFormModalProps {
	open: boolean;
	editingPost?: BlogPost;
	tags: BlogTag[];
	authorOptions: { label: string; value: string }[];
	onCancel: () => void;
	onSubmit: (values: PostFormValues) => void;
}

const PostFormModal = ({ open, editingPost, tags, authorOptions, onCancel, onSubmit }: PostFormModalProps) => {
	const [form] = Form.useForm<PostFormValues>();

	useEffect(() => {
		if (!open) return;
		if (editingPost) {
			form.setFieldsValue({
				title: editingPost.title,
				slug: editingPost.slug,
				summary: editingPost.summary,
				content: editingPost.content,
				thumbnail: editingPost.thumbnail,
				authorId: editingPost.authorId,
				tagSlugs: editingPost.tagSlugs,
				status: editingPost.status,
			});
		} else {
			form.resetFields();
			form.setFieldsValue({ status: 'draft', tagSlugs: [], authorId: authorOptions[0]?.value || '' });
		}
	}, [open, editingPost?.id]);

	return (
		<Modal
			visible={open}
			title={editingPost ? 'Sửa bài viết' : 'Thêm bài viết'}
			onCancel={onCancel}
			onOk={() => form.submit()}
			destroyOnClose
			width={800}
		>
			<Form<PostFormValues> form={form} layout='vertical' onFinish={onSubmit}>
				<Form.Item name='title' label='Tiêu đề' rules={[{ required: true, message: 'Nhập tiêu đề' }]}>
					<Input />
				</Form.Item>
				<Form.Item name='slug' label='Slug' rules={[{ required: true, message: 'Nhập slug' }]}>
					<Input />
				</Form.Item>
				<Form.Item name='summary' label='Tóm tắt' rules={[{ required: true, message: 'Nhập tóm tắt' }]}>
					<Input.TextArea rows={3} />
				</Form.Item>
				<Form.Item name='content' label='Nội dung' rules={[{ required: true, message: 'Nhập nội dung' }]}>
					<Input.TextArea rows={8} />
				</Form.Item>
				<Form.Item
					name='thumbnail'
					label='Ảnh đại diện URL'
					rules={[{ required: true, message: 'Nhập URL ảnh đại diện' }]}
				>
					<Input />
				</Form.Item>
				<Form.Item name='authorId' label='Tác giả' rules={[{ required: true, message: 'Chọn tác giả' }]}>
					<Select options={authorOptions} />
				</Form.Item>
				<Form.Item name='tagSlugs' label='Thẻ tag'>
					<Select mode='multiple' options={tags.map((tag) => ({ value: tag.slug, label: tag.name }))} />
				</Form.Item>
				<Form.Item name='status' label='Trạng thái' rules={[{ required: true, message: 'Chọn trạng thái' }]}>
					<Select
						options={[
							{ value: 'draft', label: 'Nháp' },
							{ value: 'published', label: 'Đã đăng' },
						]}
					/>
				</Form.Item>
			</Form>
		</Modal>
	);
};

export default PostFormModal;
