import { Space, Tag } from 'antd';
import type { BlogTag } from '../../shared/types';

interface TagFilterProps {
	tags: BlogTag[];
	activeTag: string;
	onChange: (slug: string) => void;
}

const TagFilter = ({ tags, activeTag, onChange }: TagFilterProps) => {
	return (
		<Space wrap>
			<Tag color={activeTag === '' ? 'blue' : 'default'} onClick={() => onChange('')} style={{ cursor: 'pointer' }}>
				Tất cả
			</Tag>
			{tags.map((tag) => (
				<Tag
					key={tag.id}
					color={activeTag === tag.slug ? 'blue' : 'default'}
					onClick={() => onChange(tag.slug)}
					style={{ cursor: 'pointer' }}
				>
					{tag.name}
				</Tag>
			))}
		</Space>
	);
};

export default TagFilter;
