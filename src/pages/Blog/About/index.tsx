import { Empty, Space, Typography } from 'antd';
import { useModel } from 'umi';
import AuthorCard from './components/AuthorCard';
import type { BlogAuthor } from '../shared/types';

interface BlogModelState {
	authors: BlogAuthor[];
}

const BlogAboutPage = () => {
	const { authors } = useModel<any>('blog' as any) as BlogModelState;
	const author = authors[0];

	if (!author) return <Empty description='Không có thông tin tác giả' />;

	return (
		<Space direction='vertical' size={16} style={{ width: '100%' }}>
			<Typography.Title level={2}>Giới Thiệu Tác Giả</Typography.Title>
			<AuthorCard author={author} />
		</Space>
	);
};

export default BlogAboutPage;
