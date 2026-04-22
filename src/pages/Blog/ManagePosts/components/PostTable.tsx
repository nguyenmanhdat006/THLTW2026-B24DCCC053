import { DeleteOutlined, EditOutlined } from '@ant-design/icons';
import { Button, Popconfirm, Space, Table, Tag } from 'antd';
import moment from 'moment';
import type { BlogPost, BlogTag } from '../../shared/types';

interface PostTableProps {
	posts: BlogPost[];
	tags: BlogTag[];
	onEdit: (post: BlogPost) => void;
	onDelete: (post: BlogPost) => void;
}

const PostTable = ({ posts, tags, onEdit, onDelete }: PostTableProps) => {
	return (
		<Table<BlogPost>
			rowKey='id'
			dataSource={posts}
			columns={[
				{ title: 'Tiêu đề', dataIndex: 'title' },
				{
					title: 'Trạng thái',
					dataIndex: 'status',
					render: (value) => <Tag color={value === 'published' ? 'green' : 'gold'}>{value === 'published' ? 'Đã đăng' : 'Nháp'}</Tag>,
				},
				{
					title: 'Thẻ',
					dataIndex: 'tagSlugs',
					render: (value: string[]) =>
						value.map((slug) => {
							const tag = tags.find((item) => item.slug === slug);
							if (!tag) return null;
							return <Tag key={slug}>{tag.name}</Tag>;
						}),
				},
				{ title: 'Lượt xem', dataIndex: 'views' },
				{
					title: 'Ngày tạo',
					dataIndex: 'createdAt',
					render: (value) => moment(value).format('DD/MM/YYYY'),
				},
				{
					title: 'Hành động',
					render: (_, record) => (
						<Space>
							<Button icon={<EditOutlined />} onClick={() => onEdit(record)} />
							<Popconfirm title='Xóa bài viết này?' onConfirm={() => onDelete(record)}>
								<Button danger icon={<DeleteOutlined />} />
							</Popconfirm>
						</Space>
					),
				},
			]}
		/>
	);
};

export default PostTable;
