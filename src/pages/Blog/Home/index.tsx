import { Button, Col, Empty, Pagination, Row, Space, Typography } from 'antd';
import { useMemo, useState } from 'react';
import { useModel } from 'umi';
import PostCard from './components/PostCard';
import SearchBar from './components/SearchBar';
import TagFilter from './components/TagFilter';
import useDebouncedValue from '../shared/useDebouncedValue';
import type { BlogAuthor, BlogPost, BlogTag } from '../shared/types';

const PAGE_SIZE = 9;

interface BlogModelState {
	publishedPosts: BlogPost[];
	tags: BlogTag[];
	authors: BlogAuthor[];
}

const BlogHomePage = () => {
	const { publishedPosts, tags, authors } = useModel<any>('blog' as any) as BlogModelState;
	const [keyword, setKeyword] = useState('');
	const [activeTag, setActiveTag] = useState('');
	const [page, setPage] = useState(1);
	const debouncedKeyword = useDebouncedValue(keyword, 300);

	const filteredPosts = useMemo(() => {
		return publishedPosts.filter((post) => {
			const matchKeyword = `${post.title} ${post.summary} ${post.content}`
				.toLowerCase()
				.includes(debouncedKeyword.trim().toLowerCase());
			const matchTag = activeTag ? post.tagSlugs.includes(activeTag) : true;
			return matchKeyword && matchTag;
		});
	}, [publishedPosts, activeTag, debouncedKeyword]);

	const pagedPosts = useMemo(() => {
		const start = (page - 1) * PAGE_SIZE;
		return filteredPosts.slice(start, start + PAGE_SIZE);
	}, [filteredPosts, page]);

	return (
		<Space direction='vertical' size={16} style={{ width: '100%' }}>
			<Typography.Title level={2}>Blog Cá Nhân</Typography.Title>
			<SearchBar
				value={keyword}
				onChange={(value) => {
					setPage(1);
					setKeyword(value);
				}}
			/>
			<TagFilter
				tags={tags}
				activeTag={activeTag}
				onChange={(slug) => {
					setPage(1);
					setActiveTag(slug);
				}}
			/>
			<Space>
				<Typography.Text type='secondary'>
					{`Kết quả: ${filteredPosts.length} bài viết`}
				</Typography.Text>
				<Button
					onClick={() => {
						setKeyword('');
						setActiveTag('');
						setPage(1);
					}}
				>
					Xóa bộ lọc
				</Button>
			</Space>

			{pagedPosts.length === 0 ? (
				<Empty description='Không tìm thấy bài viết phù hợp' />
			) : (
				<Row gutter={[16, 16]}>
					{pagedPosts.map((post) => (
						<Col key={post.id} xs={24} md={12} xl={8}>
							<PostCard
								post={post}
								author={authors.find((author) => author.id === post.authorId)}
								tags={tags}
								onSelectTag={(slug) => {
									setPage(1);
									setActiveTag(slug);
								}}
							/>
						</Col>
					))}
				</Row>
			)}

			<Pagination
				current={page}
				pageSize={PAGE_SIZE}
				total={filteredPosts.length}
				onChange={setPage}
				showSizeChanger={false}
			/>
		</Space>
	);
};

export default BlogHomePage;
