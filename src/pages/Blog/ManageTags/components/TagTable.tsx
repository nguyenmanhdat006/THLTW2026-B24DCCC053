import { DeleteOutlined, EditOutlined } from '@ant-design/icons';
import { Button, Popconfirm, Space, Table } from 'antd';
import type { BlogTag } from '../../shared/types';

interface TagTableProps {
	tags: BlogTag[];
	getCount: (slug: string) => number;
	onEdit: (tag: BlogTag) => void;
	onDelete: (tag: BlogTag) => void;
}

const TagTable = ({ tags, getCount, onEdit, onDelete }: TagTableProps) => {
	return (
		<Table<BlogTag>
			rowKey='id'
			dataSource={tags}
			columns={[
				{ title: 'Tên thẻ', dataIndex: 'name' },
				{ title: 'Số bài viết sử dụng', render: (_, record) => getCount(record.slug) },
				{
					title: 'Hành động',
					render: (_, record) => (
						<Space>
							<Button icon={<EditOutlined />} onClick={() => onEdit(record)} />
							<Popconfirm title='Xóa thẻ này?' onConfirm={() => onDelete(record)}>
								<Button danger icon={<DeleteOutlined />} />
							</Popconfirm>
						</Space>
					),
				},
			]}
		/>
	);
};

export default TagTable;
