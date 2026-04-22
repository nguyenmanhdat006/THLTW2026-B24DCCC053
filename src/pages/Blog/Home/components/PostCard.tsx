import { Card, Tag, Typography } from 'antd';
import moment from 'moment';
import { history } from 'umi';
import type { BlogAuthor, BlogPost, BlogTag } from '../../shared/types';

interface PostCardProps {
	post: BlogPost;
	author?: BlogAuthor;
	tags: BlogTag[];
	onSelectTag: (slug: string) => void;
}

const PostCard = ({ post, author, tags, onSelectTag }: PostCardProps) => {
	const postTags = tags.filter((tag) => post.tagSlugs.includes(tag.slug));

	return (
		<Card
			hoverable
			cover={<img src={post.thumbnail} alt={post.title} style={{ height: 180, objectFit: 'cover' }} />}
			onClick={() => history.push(`/blog/${post.slug}`)}
		>
			<Typography.Title level={4}>{post.title}</Typography.Title>
			<Typography.Paragraph ellipsis={{ rows: 2 }}>{post.summary}</Typography.Paragraph>
			<Typography.Text type='secondary'>
				{moment(post.createdAt).format('DD/MM/YYYY')} - {author?.name || 'Không rõ'}
			</Typography.Text>
			<div style={{ marginTop: 12 }} onClick={(e) => e.stopPropagation()}>
				{postTags.map((tag) => (
					<Tag key={tag.id} onClick={() => onSelectTag(tag.slug)} style={{ cursor: 'pointer' }}>
						{tag.name}
					</Tag>
				))}
			</div>
		</Card>
	);
};

export default PostCard;
