import {
	createSeedExercises,
	createSeedGoals,
	createSeedHealthMetrics,
	createSeedWorkouts,
} from '@/pages/SucKhoe/utils';
import { ExerciseRecord, GoalRecord, HealthMetricRecord, WorkoutRecord } from '@/pages/SucKhoe/types';
import { useState } from 'react';

const readStorage = <T>(key: string, fallback: T) => {
	const raw = localStorage.getItem(key);
	if (!raw) {
		localStorage.setItem(key, JSON.stringify(fallback));
		return fallback;
	}
	try {
		return JSON.parse(raw) as T;
	} catch {
		localStorage.setItem(key, JSON.stringify(fallback));
		return fallback;
	}
};

const syncStorage = <T>(key: string, value: T) => {
	localStorage.setItem(key, JSON.stringify(value));
	return value;
};

const sortByDateDesc = <T extends { date: string }>(items: T[]) =>
	[...items].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

const useSuckhoeModel = () => {
	const [workouts, setWorkouts] = useState<WorkoutRecord[]>(() =>
		sortByDateDesc(readStorage('suckhoe-workouts', createSeedWorkouts())),
	);
	const [healthMetrics, setHealthMetrics] = useState<HealthMetricRecord[]>(() =>
		sortByDateDesc(readStorage('suckhoe-health-metrics', createSeedHealthMetrics())),
	);
	const [goals, setGoals] = useState<GoalRecord[]>(() => readStorage('suckhoe-goals', createSeedGoals()));
	const [exercises, setExercises] = useState<ExerciseRecord[]>(() =>
		readStorage('suckhoe-exercises', createSeedExercises()),
	);

	const addWorkout = (record: WorkoutRecord) => {
		setWorkouts((current) => syncStorage('suckhoe-workouts', sortByDateDesc([record, ...current])));
	};

	const updateWorkout = (id: string, record: WorkoutRecord) => {
		setWorkouts((current) =>
			syncStorage(
				'suckhoe-workouts',
				sortByDateDesc(current.map((item) => (item.id === id ? { ...record, id } : item))),
			),
		);
	};

	const deleteWorkout = (id: string) => {
		setWorkouts((current) =>
			syncStorage(
				'suckhoe-workouts',
				current.filter((item) => item.id !== id),
			),
		);
	};

	const addHealthMetric = (record: HealthMetricRecord) => {
		setHealthMetrics((current) => syncStorage('suckhoe-health-metrics', sortByDateDesc([record, ...current])));
	};

	const updateHealthMetric = (id: string, record: HealthMetricRecord) => {
		setHealthMetrics((current) =>
			syncStorage(
				'suckhoe-health-metrics',
				sortByDateDesc(current.map((item) => (item.id === id ? { ...record, id } : item))),
			),
		);
	};

	const deleteHealthMetric = (id: string) => {
		setHealthMetrics((current) =>
			syncStorage(
				'suckhoe-health-metrics',
				current.filter((item) => item.id !== id),
			),
		);
	};

	const addGoal = (record: GoalRecord) => {
		setGoals((current) => syncStorage('suckhoe-goals', [record, ...current]));
	};

	const updateGoal = (id: string, record: GoalRecord) => {
		setGoals((current) =>
			syncStorage(
				'suckhoe-goals',
				current.map((item) => (item.id === id ? { ...record, id } : item)),
			),
		);
	};

	const updateGoalCurrentValue = (id: string, currentValue: number) => {
		setGoals((current) =>
			syncStorage(
				'suckhoe-goals',
				current.map((item) => (item.id === id ? { ...item, currentValue } : item)),
			),
		);
	};

	const deleteGoal = (id: string) => {
		setGoals((current) =>
			syncStorage(
				'suckhoe-goals',
				current.filter((item) => item.id !== id),
			),
		);
	};

	const addExercise = (record: ExerciseRecord) => {
		setExercises((current) => syncStorage('suckhoe-exercises', [record, ...current]));
	};

	const updateExercise = (id: string, record: ExerciseRecord) => {
		setExercises((current) =>
			syncStorage(
				'suckhoe-exercises',
				current.map((item) => (item.id === id ? { ...record, id } : item)),
			),
		);
	};

	const deleteExercise = (id: string) => {
		setExercises((current) =>
			syncStorage(
				'suckhoe-exercises',
				current.filter((item) => item.id !== id),
			),
		);
	};

	return {
		workouts,
		healthMetrics,
		goals,
		exercises,
		addWorkout,
		updateWorkout,
		deleteWorkout,
		addHealthMetric,
		updateHealthMetric,
		deleteHealthMetric,
		addGoal,
		updateGoal,
		updateGoalCurrentValue,
		deleteGoal,
		addExercise,
		updateExercise,
		deleteExercise,
	};
};

export default useSuckhoeModel;
