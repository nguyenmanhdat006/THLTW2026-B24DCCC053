import { Button, Col, Input, Row, Select, Space } from 'antd';
import { ExerciseDifficulty, MuscleGroup } from '../types';
import { exerciseDifficulties, muscleGroups } from '../utils';

interface ExerciseFiltersProps {
	searchText: string;
	setSearchText: (value: string) => void;
	muscleFilter: MuscleGroup | 'Tất cả';
	setMuscleFilter: (value: MuscleGroup | 'Tất cả') => void;
	difficultyFilter: ExerciseDifficulty | 'Tất cả';
	setDifficultyFilter: (value: ExerciseDifficulty | 'Tất cả') => void;
	onCreate: () => void;
}

const ExerciseFilters = ({ searchText, setSearchText, muscleFilter, setMuscleFilter, difficultyFilter, setDifficultyFilter, onCreate }: ExerciseFiltersProps) => {
	return (
		<Row gutter={[12, 12]} align='middle' style={{ marginBottom: 16 }}>
			<Col xs={24} md={8}>
				<Input.Search placeholder='Tìm theo tên bài tập' allowClear value={searchText} onChange={(event) => setSearchText(event.target.value)} />
			</Col>
			<Col xs={24} md={5}>
				<Select
					style={{ width: '100%' }}
					value={muscleFilter}
					options={[{ value: 'Tất cả', label: 'Tất cả nhóm cơ' }, ...muscleGroups.map((item) => ({ value: item, label: item }))]}
					onChange={(value) => setMuscleFilter(value)}
				/>
			</Col>
			<Col xs={24} md={5}>
				<Select
					style={{ width: '100%' }}
					value={difficultyFilter}
					options={[{ value: 'Tất cả', label: 'Tất cả mức độ' }, ...exerciseDifficulties.map((item) => ({ value: item, label: item }))]}
					onChange={(value) => setDifficultyFilter(value)}
				/>
			</Col>
			<Col xs={24} md={6}>
				<Space>
					<Button type='primary' onClick={onCreate}>Thêm bài tập</Button>
				</Space>
			</Col>
		</Row>
	);
};

export default ExerciseFilters;