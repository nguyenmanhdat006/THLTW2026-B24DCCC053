import { Button, Space, Typography, message } from 'antd';
import { useMemo, useState } from 'react';
import { useModel } from 'umi';
import TagFormModal from './components/TagFormModal';
import TagTable from './components/TagTable';
import type { BlogPost, BlogTag } from '../shared/types';

interface BlogModelState {
	tags: BlogTag[];
	posts: BlogPost[];
	addTag: (name: string) => boolean;
	updateTag: (tagId: string, name: string) => void;
	deleteTag: (tagId: string) => void;
}

const BlogManageTagsPage = () => {
	const { tags, posts, addTag, updateTag, deleteTag } = useModel<any>('blog' as any) as BlogModelState;
	const [open, setOpen] = useState(false);
	const [editingTag, setEditingTag] = useState<BlogTag>();

	const countBySlug = useMemo(() => {
		const map: Record<string, number> = {};
		posts.forEach((post) => {
			post.tagSlugs.forEach((slug) => {
				map[slug] = (map[slug] || 0) + 1;
			});
		});
		return map;
	}, [posts]);

	return (
		<Space direction='vertical' size={16} style={{ width: '100%' }}>
			<Typography.Title level={2}>Quản Lý Thẻ</Typography.Title>
			<Button
				type='primary'
				onClick={() => {
					setEditingTag(undefined);
					setOpen(true);
				}}
			>
				Thêm thẻ
			</Button>
			<TagTable
				tags={tags}
				getCount={(slug) => countBySlug[slug] || 0}
				onEdit={(tag) => {
					setEditingTag(tag);
					setOpen(true);
				}}
				onDelete={(tag) => {
					deleteTag(tag.id);
					message.success('Đã xóa thẻ');
				}}
			/>
			<TagFormModal
				open={open}
				initialName={editingTag?.name}
				onCancel={() => {
					setOpen(false);
					setEditingTag(undefined);
				}}
				onSubmit={(name) => {
					if (editingTag) {
						updateTag(editingTag.id, name);
						message.success('Đã cập nhật thẻ');
					} else {
						const ok = addTag(name);
						if (!ok) {
							message.error('Thẻ đã tồn tại');
							return;
						}
						message.success('Đã thêm thẻ');
					}
					setOpen(false);
					setEditingTag(undefined);
				}}
			/>
		</Space>
	);
};

export default BlogManageTagsPage;
