import { Button, Col, DatePicker, Input, Row, Select, Space } from 'antd';
import moment from 'moment';
import type { WorkoutType } from '../types';
import { workoutTypes } from '../utils';

const { RangePicker } = DatePicker;

interface WorkoutFiltersProps {
	searchText: string;
	setSearchText: (value: string) => void;
	typeFilter: WorkoutType | 'Tất cả';
	setTypeFilter: (value: WorkoutType | 'Tất cả') => void;
	dateRange: [string, string] | null;
	setDateRange: (value: [string, string] | null) => void;
	onCreate: () => void;
	onReset: () => void;
}

const WorkoutFilters = ({ searchText, setSearchText, typeFilter, setTypeFilter, dateRange, setDateRange, onCreate, onReset }: WorkoutFiltersProps) => {
	return (
		<Row gutter={[12, 12]} align='middle' style={{ marginBottom: 16 }}>
			<Col xs={24} md={7}>
				<Input.Search placeholder='Tìm theo tên bài tập' allowClear value={searchText} onChange={(event) => setSearchText(event.target.value)} />
			</Col>
			<Col xs={24} md={5}>
				<Select
					style={{ width: '100%' }}
					value={typeFilter}
					options={[{ value: 'Tất cả', label: 'Tất cả loại' }, ...workoutTypes.map((item) => ({ value: item, label: item }))]}
					onChange={(value) => setTypeFilter(value)}
				/>
			</Col>
			<Col xs={24} md={7}>
				<RangePicker
					style={{ width: '100%' }}
					value={dateRange ? [moment(dateRange[0]), moment(dateRange[1])] : undefined}
					onChange={(values) => {
						if (!values) {
							setDateRange(null);
							return;
						}
						setDateRange([values[0]?.format('YYYY-MM-DD') || '', values[1]?.format('YYYY-MM-DD') || '']);
					}}
				/>
			</Col>
			<Col xs={24} md={5}>
				<Space>
					<Button type='primary' onClick={onCreate}>
						Thêm buổi tập
					</Button>
					<Button onClick={onReset}>Đặt lại</Button>
				</Space>
			</Col>
		</Row>
	);
};

export default WorkoutFilters;