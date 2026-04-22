import { Button, Input, Select, Space } from 'antd';
import type { BlogPostStatus } from '../../shared/types';

interface PostFilterBarProps {
	keyword: string;
	status: 'all' | BlogPostStatus;
	onKeywordChange: (value: string) => void;
	onStatusChange: (value: 'all' | BlogPostStatus) => void;
	onCreate: () => void;
}

const PostFilterBar = ({ keyword, status, onKeywordChange, onStatusChange, onCreate }: PostFilterBarProps) => {
	return (
		<Space wrap>
			<Input.Search
				placeholder='Tìm theo tiêu đề'
				value={keyword}
				onChange={(e) => onKeywordChange(e.target.value)}
				allowClear
				style={{ width: 260 }}
			/>
			<Select<'all' | BlogPostStatus>
				value={status}
				onChange={onStatusChange}
				style={{ width: 160 }}
				options={[
					{ value: 'all', label: 'Tất cả' },
					{ value: 'draft', label: 'Nháp' },
					{ value: 'published', label: 'Đã đăng' },
				]}
			/>
			<Button type='primary' onClick={onCreate}>
				Thêm bài viết
			</Button>
		</Space>
	);
};

export default PostFilterBar;
