import { Space, Typography, message } from 'antd';
import { useMemo, useState } from 'react';
import { useModel } from 'umi';
import PostFilterBar from './components/PostFilterBar';
import PostFormModal from './components/PostFormModal';
import PostTable from './components/PostTable';
import useDebouncedValue from '../shared/useDebouncedValue';
import type { BlogAuthor, BlogPost, BlogPostStatus, BlogTag, PostFormValues } from '../shared/types';

interface BlogModelState {
	posts: BlogPost[];
	tags: BlogTag[];
	authors: BlogAuthor[];
	addPost: (values: PostFormValues) => void;
	updatePost: (postId: string, values: PostFormValues) => void;
	deletePost: (postId: string) => void;
}

const BlogManagePostsPage = () => {
	const { posts, tags, authors, addPost, updatePost, deletePost } = useModel<any>('blog' as any) as BlogModelState;
	const [keyword, setKeyword] = useState('');
	const [status, setStatus] = useState<'all' | BlogPostStatus>('all');
	const [open, setOpen] = useState(false);
	const [editingPost, setEditingPost] = useState<BlogPost>();
	const debouncedKeyword = useDebouncedValue(keyword, 300);

	const filteredPosts = useMemo(() => {
		return posts
			.filter((post: BlogPost) => post.title.toLowerCase().includes(debouncedKeyword.trim().toLowerCase()))
			.filter((post: BlogPost) => (status === 'all' ? true : post.status === status));
	}, [posts, debouncedKeyword, status]);

	const onSubmit = (values: PostFormValues) => {
		const duplicatedSlug = posts.some((post: BlogPost) => post.slug === values.slug && post.id !== editingPost?.id);
		if (duplicatedSlug) {
			message.error('Slug đã tồn tại');
			return;
		}
		if (editingPost) {
			updatePost(editingPost.id, values);
			message.success('Đã cập nhật bài viết');
		} else {
			addPost(values);
			message.success('Đã thêm bài viết');
		}
		setOpen(false);
		setEditingPost(undefined);
	};

	return (
		<Space direction='vertical' size={16} style={{ width: '100%' }}>
			<Typography.Title level={2}>Quản Lý Bài Viết</Typography.Title>
			<PostFilterBar
				keyword={keyword}
				status={status}
				onKeywordChange={setKeyword}
				onStatusChange={setStatus}
				onCreate={() => {
					setEditingPost(undefined);
					setOpen(true);
				}}
			/>
			<PostTable
				posts={filteredPosts}
				tags={tags}
				onEdit={(post) => {
					setEditingPost(post);
					setOpen(true);
				}}
				onDelete={(post) => {
					deletePost(post.id);
					message.success('Đã xóa bài viết');
				}}
			/>
			<PostFormModal
				open={open}
				editingPost={editingPost}
				tags={tags}
				authorOptions={authors.map((author: BlogAuthor) => ({ value: author.id, label: author.name }))}
				onCancel={() => {
					setOpen(false);
					setEditingPost(undefined);
				}}
				onSubmit={onSubmit}
			/>
		</Space>
	);
};

export default BlogManagePostsPage;
