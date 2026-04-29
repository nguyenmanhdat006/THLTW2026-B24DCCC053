export type WorkoutType = 'Cardio' | 'Strength' | 'Yoga' | 'HIIT' | 'Other';

export type WorkoutStatus = 'Hoàn thành' | 'Bỏ lỡ';

export type GoalType = 'Giảm cân' | 'Tăng cơ' | 'Cải thiện sức bền' | 'Khác';

export type GoalStatus = 'Đang thực hiện' | 'Đã đạt' | 'Đã hủy';

export type MuscleGroup = 'Chest' | 'Back' | 'Legs' | 'Shoulders' | 'Arms' | 'Core' | 'Full Body';

export type ExerciseDifficulty = 'Dễ' | 'Trung bình' | 'Khó';

export interface WorkoutRecord {
	id: string;
	date: string;
	name: string;
	type: WorkoutType;
	duration: number;
	calories: number;
	note: string;
	status: WorkoutStatus;
}

export interface HealthMetricRecord {
	id: string;
	date: string;
	weight: number;
	height: number;
	restingHeartRate: number;
	sleepHours: number;
}

export interface GoalRecord {
	id: string;
	name: string;
	type: GoalType;
	targetValue: number;
	currentValue: number;
	deadline: string;
	status: GoalStatus;
}

export interface ExerciseRecord {
	id: string;
	name: string;
	muscleGroup: MuscleGroup;
	difficulty: ExerciseDifficulty;
	description: string;
	caloriesPerHour: number;
	instructions: string;
}

export interface SuckhoeModel {
	workouts: WorkoutRecord[];
	healthMetrics: HealthMetricRecord[];
	goals: GoalRecord[];
	exercises: ExerciseRecord[];
	addWorkout: (record: WorkoutRecord) => void;
	updateWorkout: (id: string, record: WorkoutRecord) => void;
	deleteWorkout: (id: string) => void;
	addHealthMetric: (record: HealthMetricRecord) => void;
	updateHealthMetric: (id: string, record: HealthMetricRecord) => void;
	deleteHealthMetric: (id: string) => void;
	addGoal: (record: GoalRecord) => void;
	updateGoal: (id: string, record: GoalRecord) => void;
	updateGoalCurrentValue: (id: string, currentValue: number) => void;
	deleteGoal: (id: string) => void;
	addExercise: (record: ExerciseRecord) => void;
	updateExercise: (id: string, record: ExerciseRecord) => void;
	deleteExercise: (id: string) => void;
}
