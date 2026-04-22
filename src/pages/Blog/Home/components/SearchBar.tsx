import { Input } from 'antd';

interface SearchBarProps {
	value: string;
	onChange: (value: string) => void;
}

const SearchBar = ({ value, onChange }: SearchBarProps) => {
	return <Input.Search placeholder='Tìm kiếm bài viết...' value={value} onChange={(e) => onChange(e.target.value)} allowClear />;
};

export default SearchBar;
