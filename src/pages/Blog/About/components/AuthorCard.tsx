import { Avatar, Card, Space, Tag, Typography } from 'antd';
import type { BlogAuthor } from '../../shared/types';

interface AuthorCardProps {
	author: BlogAuthor;
}

const AuthorCard = ({ author }: AuthorCardProps) => {
	return (
		<Card>
			<Space direction='vertical' size={12} style={{ width: '100%' }}>
				<Space>
					<Avatar src={author.avatar} size={72} />
					<div>
						<Typography.Title level={3} style={{ marginBottom: 0 }}>
							{author.name}
						</Typography.Title>
						<Typography.Text type='secondary'>{author.bio}</Typography.Text>
					</div>
				</Space>
				<Space wrap>
					{author.skills.map((skill) => (
						<Tag key={skill} color='blue'>
							{skill}
						</Tag>
					))}
				</Space>
				<Space wrap>
					{author.socials.map((social) => (
						<a key={social.label} href={social.url} target='_blank' rel='noreferrer'>
							{social.label}
						</a>
					))}
				</Space>
			</Space>
		</Card>
	);
};

export default AuthorCard;
