import { ArrowLeftOutlined, EyeOutlined } from '@ant-design/icons';
import { Button, Space, Tag, Typography } from 'antd';
import moment from 'moment';
import type { BlogAuthor, BlogPost, BlogTag } from '../../shared/types';

interface PostHeaderProps {
	post: BlogPost;
	author?: BlogAuthor;
	tags: BlogTag[];
	onBack: () => void;
}

const PostHeader = ({ post, author, tags, onBack }: PostHeaderProps) => {
	const postTags = tags.filter((tag) => post.tagSlugs.includes(tag.slug));

	return (
		<Space direction='vertical' size={8} style={{ width: '100%' }}>
			<Button icon={<ArrowLeftOutlined />} onClick={onBack}>
				Quay lại danh sách
			</Button>
			<Typography.Title level={2}>{post.title}</Typography.Title>
			<Space wrap>
				<Typography.Text type='secondary'>Tác giả: {author?.name || 'Không rõ'}</Typography.Text>
				<Typography.Text type='secondary'>Ngày đăng: {moment(post.createdAt).format('DD/MM/YYYY')}</Typography.Text>
				<Typography.Text type='secondary'>
					<EyeOutlined /> Lượt xem: {post.views}
				</Typography.Text>
			</Space>
			<Space wrap>
				{postTags.map((tag) => (
					<Tag key={tag.id}>{tag.name}</Tag>
				))}
			</Space>
		</Space>
	);
};

export default PostHeader;
