import { Card, Empty, Space } from 'antd';
import { useEffect, useMemo, useRef } from 'react';
import { history, useModel, useParams } from 'umi';
import MarkdownBody from './components/MarkdownBody';
import PostHeader from './components/PostHeader';
import RelatedPosts from './components/RelatedPosts';
import type { BlogAuthor, BlogPost, BlogTag } from '../shared/types';

interface BlogModelState {
	tags: BlogTag[];
	posts: BlogPost[];
	authors: BlogAuthor[];
	getPostBySlug: (slug: string) => BlogPost | undefined;
	increaseView: (postId: string) => void;
}

const BlogDetailPage = () => {
	const params = useParams<{ slug: string }>();
	const { tags, posts, authors, getPostBySlug, increaseView } = useModel<any>('blog' as any) as BlogModelState;
	const post = getPostBySlug(params.slug);
	const viewedSlugRef = useRef<string>('');

	useEffect(() => {
		if (!post) return;
		if (viewedSlugRef.current === post.slug) return;
		viewedSlugRef.current = post.slug;
		increaseView(post.id);
	}, [post, increaseView]);

	const relatedPosts = useMemo(() => {
		if (!post) return [];
		return posts
			.filter((item) => item.id !== post.id && item.status === 'published')
			.filter((item) => item.tagSlugs.some((tag) => post.tagSlugs.includes(tag)))
			.slice(0, 5);
	}, [posts, post]);

	if (!post || post.status !== 'published') {
		return <Empty description='Bài viết không tồn tại' />;
	}

	return (
		<Space direction='vertical' size={16} style={{ width: '100%' }}>
			<PostHeader
				post={post}
				author={authors.find((author) => author.id === post.authorId)}
				tags={tags}
				onBack={() => history.push('/blog')}
			/>
			<MarkdownBody content={post.content} />
			<Card>
				<RelatedPosts posts={relatedPosts} />
			</Card>
		</Space>
	);
};

export default BlogDetailPage;
