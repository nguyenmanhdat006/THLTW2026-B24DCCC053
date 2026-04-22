import { Empty, List, Typography } from 'antd';
import { Link } from 'umi';
import type { BlogPost } from '../../shared/types';

interface RelatedPostsProps {
	posts: BlogPost[];
}

const RelatedPosts = ({ posts }: RelatedPostsProps) => {
	return (
		<>
			<Typography.Title level={4}>Bài viết liên quan</Typography.Title>
			{posts.length === 0 ? (
				<Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description='Chưa có bài viết liên quan' />
			) : (
				<List
					size='small'
					dataSource={posts}
					renderItem={(item) => (
						<List.Item>
							<Link to={`/blog/${item.slug}`}>{item.title}</Link>
						</List.Item>
					)}
				/>
			)}
		</>
	);
};

export default RelatedPosts;
