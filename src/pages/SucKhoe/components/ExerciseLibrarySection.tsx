import { Card, Empty } from 'antd';
import { useState } from 'react';
import { useModel } from 'umi';
import type { ExerciseDifficulty, ExerciseRecord, MuscleGroup, SuckhoeModel } from '../types';
import ExerciseCardGrid from './ExerciseCardGrid';
import ExerciseDetailModal from './ExerciseDetailModal';
import ExerciseFilters from './ExerciseFilters';
import ExerciseFormModal from './ExerciseFormModal';

const ExerciseLibrarySection = () => {
	const { exercises, addExercise, updateExercise, deleteExercise } = useModel('suckhoe' as any) as SuckhoeModel;
	const [searchText, setSearchText] = useState('');
	const [muscleFilter, setMuscleFilter] = useState<MuscleGroup | 'Tất cả'>('Tất cả');
	const [difficultyFilter, setDifficultyFilter] = useState<ExerciseDifficulty | 'Tất cả'>('Tất cả');
	const [visibleForm, setVisibleForm] = useState(false);
	const [editingRecord, setEditingRecord] = useState<ExerciseRecord | undefined>();
	const [detailRecord, setDetailRecord] = useState<ExerciseRecord | undefined>();

	const filteredExercises = exercises.filter((item: ExerciseRecord) => {
		const matchedName = item.name.toLowerCase().includes(searchText.toLowerCase().trim());
		const matchedMuscle = muscleFilter === 'Tất cả' || item.muscleGroup === muscleFilter;
		const matchedDifficulty = difficultyFilter === 'Tất cả' || item.difficulty === difficultyFilter;
		return matchedName && matchedMuscle && matchedDifficulty;
	});

	return (
		<Card className='section-card' title='Thư viện bài tập'>
			<ExerciseFilters
				searchText={searchText}
				setSearchText={setSearchText}
				muscleFilter={muscleFilter}
				setMuscleFilter={setMuscleFilter}
				difficultyFilter={difficultyFilter}
				setDifficultyFilter={setDifficultyFilter}
				onCreate={() => {
					setEditingRecord(undefined);
					setVisibleForm(true);
				}}
			/>
			{filteredExercises.length ? (
				<ExerciseCardGrid
					items={filteredExercises}
					onView={setDetailRecord}
					onEdit={(record) => {
						setEditingRecord(record);
						setVisibleForm(true);
					}}
					onDelete={(id) => deleteExercise(id)}
				/>
			) : (
				<Empty description='Không có bài tập phù hợp' />
			)}
			<ExerciseDetailModal record={detailRecord} onClose={() => setDetailRecord(undefined)} />
			<ExerciseFormModal
				visible={visibleForm}
				record={editingRecord}
				onSubmit={(value) => {
					if (editingRecord) updateExercise(editingRecord.id, value);
					else addExercise({ ...value, id: `exercise-${Date.now()}` });
					setVisibleForm(false);
					setEditingRecord(undefined);
				}}
				onCancel={() => {
					setVisibleForm(false);
					setEditingRecord(undefined);
				}}
			/>
		</Card>
	);
};

export default ExerciseLibrarySection;