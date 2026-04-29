import moment from 'moment';
import {
	ExerciseDifficulty,
	ExerciseRecord,
	GoalRecord,
	GoalStatus,
	GoalType,
	HealthMetricRecord,
	MuscleGroup,
	WorkoutRecord,
	WorkoutStatus,
	WorkoutType,
} from './types';

export const workoutTypes: WorkoutType[] = ['Cardio', 'Strength', 'Yoga', 'HIIT', 'Other'];
export const workoutStatuses: WorkoutStatus[] = ['Hoàn thành', 'Bỏ lỡ'];
export const goalTypes: GoalType[] = ['Giảm cân', 'Tăng cơ', 'Cải thiện sức bền', 'Khác'];
export const goalStatuses: GoalStatus[] = ['Đang thực hiện', 'Đã đạt', 'Đã hủy'];
export const muscleGroups: MuscleGroup[] = ['Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core', 'Full Body'];
export const exerciseDifficulties: ExerciseDifficulty[] = ['Dễ', 'Trung bình', 'Khó'];

export const muscleGroupLabels: Record<MuscleGroup, string> = {
	Chest: 'Chest',
	Back: 'Back',
	Legs: 'Legs',
	Shoulders: 'Shoulders',
	Arms: 'Arms',
	Core: 'Core',
	'Full Body': 'Full Body',
};

export const difficultyColorMap: Record<ExerciseDifficulty, string> = {
	Dễ: 'green',
	'Trung bình': 'gold',
	Khó: 'red',
};

export const bmiColorMap = {
	under: 'blue',
	normal: 'green',
	over: 'gold',
	obese: 'red',
};

export const formatDate = (value: string) => moment(value).format('DD/MM/YYYY');

export const createId = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export const getBmi = (weight: number, height: number) => {
	if (!weight || !height) return 0;
	const heightInMeter = height / 100;
	return Number((weight / (heightInMeter * heightInMeter)).toFixed(1));
};

export const getBmiMeta = (bmi: number) => {
	if (bmi < 18.5) return { label: 'Thiếu cân', color: bmiColorMap.under };
	if (bmi < 25) return { label: 'Bình thường', color: bmiColorMap.normal };
	if (bmi < 30) return { label: 'Thừa cân', color: bmiColorMap.over };
	return { label: 'Béo phì', color: bmiColorMap.obese };
};

export const getGoalProgress = (record: GoalRecord) => {
	if (!record.targetValue) return 0;
	return Math.min(100, Math.round((record.currentValue / record.targetValue) * 100));
};

export const getWorkoutStreak = (workouts: WorkoutRecord[]) => {
	const dates = new Set(
		workouts.filter((item) => item.status === 'Hoàn thành').map((item) => moment(item.date).format('YYYY-MM-DD')),
	);
	let streak = 0;
	let cursor = moment().startOf('day');
	while (dates.has(cursor.format('YYYY-MM-DD'))) {
		streak += 1;
		cursor = cursor.subtract(1, 'day');
	}
	return streak;
};

export const getWorkoutMonthTotal = (workouts: WorkoutRecord[]) =>
	workouts.filter((item) => moment(item.date).isSame(moment(), 'month')).length;

export const getWorkoutMonthCalories = (workouts: WorkoutRecord[]) =>
	workouts
		.filter((item) => moment(item.date).isSame(moment(), 'month'))
		.reduce((total, item) => total + item.calories, 0);

export const getGoalCompletionRate = (goals: GoalRecord[]) => {
	if (!goals.length) return 0;
	const total = goals.reduce((sum, goal) => sum + getGoalProgress(goal), 0);
	return Math.round(total / goals.length);
};

export const getWorkoutWeeklyData = (workouts: WorkoutRecord[]) => {
	const monthStart = moment().startOf('month');
	const monthEnd = moment().endOf('month');
	const labels: string[] = [];
	const values: number[] = [];
	let cursor = monthStart.clone().startOf('week');
	while (cursor.isBefore(monthEnd, 'day') || cursor.isSame(monthEnd, 'day')) {
		const weekStart = cursor.clone().startOf('day');
		const weekEnd = cursor.clone().endOf('week');
		labels.push(`T${weekStart.week()}`);
		values.push(
			workouts.filter((item) => {
				const dateValue = moment(item.date);
				return dateValue.isSameOrAfter(weekStart, 'day') && dateValue.isSameOrBefore(weekEnd, 'day');
			}).length,
		);
		cursor = cursor.add(1, 'week');
	}
	return { labels, values };
};

export const getWeightTrendData = (metrics: HealthMetricRecord[]) => {
	const sorted = [...metrics].sort((a, b) => moment(a.date).valueOf() - moment(b.date).valueOf());
	return {
		labels: sorted.map((item) => moment(item.date).format('DD/MM')),
		values: sorted.map((item) => item.weight),
	};
};

export const createSeedWorkouts = (): WorkoutRecord[] => {
	const today = moment();
	return [
		{
			id: createId('workout'),
			date: today.clone().format('YYYY-MM-DD'),
			name: 'Cardio sáng',
			type: 'Cardio',
			duration: 40,
			calories: 320,
			note: 'Chạy bộ nhẹ và giãn cơ',
			status: 'Hoàn thành',
		},
		{
			id: createId('workout'),
			date: today.clone().subtract(1, 'day').format('YYYY-MM-DD'),
			name: 'HIIT buổi tối',
			type: 'HIIT',
			duration: 25,
			calories: 260,
			note: '4 vòng bài tập cường độ cao',
			status: 'Hoàn thành',
		},
		{
			id: createId('workout'),
			date: today.clone().subtract(2, 'day').format('YYYY-MM-DD'),
			name: 'Strength thân trên',
			type: 'Strength',
			duration: 50,
			calories: 410,
			note: 'Ưu tiên ngực và vai',
			status: 'Hoàn thành',
		},
		{
			id: createId('workout'),
			date: today.clone().subtract(4, 'day').format('YYYY-MM-DD'),
			name: 'Yoga phục hồi',
			type: 'Yoga',
			duration: 30,
			calories: 140,
			note: 'Tập trung hít thở',
			status: 'Hoàn thành',
		},
		{
			id: createId('workout'),
			date: today.clone().subtract(6, 'day').format('YYYY-MM-DD'),
			name: 'Cardio nhẹ',
			type: 'Cardio',
			duration: 35,
			calories: 250,
			note: 'Đi bộ nhanh ngoài trời',
			status: 'Hoàn thành',
		},
		{
			id: createId('workout'),
			date: today.clone().subtract(9, 'day').format('YYYY-MM-DD'),
			name: 'Strength chân',
			type: 'Strength',
			duration: 55,
			calories: 390,
			note: 'Squat và lunge',
			status: 'Bỏ lỡ',
		},
		{
			id: createId('workout'),
			date: today.clone().subtract(13, 'day').format('YYYY-MM-DD'),
			name: 'HIIT nhanh',
			type: 'HIIT',
			duration: 20,
			calories: 220,
			note: 'Tập ngắn cường độ cao',
			status: 'Hoàn thành',
		},
		{
			id: createId('workout'),
			date: today.clone().subtract(16, 'day').format('YYYY-MM-DD'),
			name: 'Bodyweight core',
			type: 'Other',
			duration: 30,
			calories: 180,
			note: 'Plank, mountain climber',
			status: 'Hoàn thành',
		},
	];
};

export const createSeedHealthMetrics = (): HealthMetricRecord[] => {
	const today = moment();
	return [
		{
			id: createId('metric'),
			date: today.clone().subtract(30, 'day').format('YYYY-MM-DD'),
			weight: 72.4,
			height: 170,
			restingHeartRate: 74,
			sleepHours: 7.1,
		},
		{
			id: createId('metric'),
			date: today.clone().subtract(21, 'day').format('YYYY-MM-DD'),
			weight: 71.8,
			height: 170,
			restingHeartRate: 73,
			sleepHours: 6.8,
		},
		{
			id: createId('metric'),
			date: today.clone().subtract(14, 'day').format('YYYY-MM-DD'),
			weight: 71.1,
			height: 170,
			restingHeartRate: 72,
			sleepHours: 7.4,
		},
		{
			id: createId('metric'),
			date: today.clone().subtract(7, 'day').format('YYYY-MM-DD'),
			weight: 70.5,
			height: 170,
			restingHeartRate: 71,
			sleepHours: 7.2,
		},
		{
			id: createId('metric'),
			date: today.clone().subtract(2, 'day').format('YYYY-MM-DD'),
			weight: 70.1,
			height: 170,
			restingHeartRate: 70,
			sleepHours: 7.6,
		},
		{
			id: createId('metric'),
			date: today.clone().format('YYYY-MM-DD'),
			weight: 69.8,
			height: 170,
			restingHeartRate: 69,
			sleepHours: 7.8,
		},
	];
};

export const createSeedGoals = (): GoalRecord[] => {
	const today = moment();
	return [
		{
			id: createId('goal'),
			name: 'Giảm 3kg trong 8 tuần',
			type: 'Giảm cân',
			targetValue: 3,
			currentValue: 1.8,
			deadline: today.clone().add(30, 'day').format('YYYY-MM-DD'),
			status: 'Đang thực hiện',
		},
		{
			id: createId('goal'),
			name: 'Tập 16 buổi/tháng',
			type: 'Cải thiện sức bền',
			targetValue: 16,
			currentValue: 12,
			deadline: today.clone().add(18, 'day').format('YYYY-MM-DD'),
			status: 'Đang thực hiện',
		},
		{
			id: createId('goal'),
			name: 'Tăng cơ thân trên',
			type: 'Tăng cơ',
			targetValue: 10,
			currentValue: 10,
			deadline: today.clone().add(12, 'day').format('YYYY-MM-DD'),
			status: 'Đã đạt',
		},
		{
			id: createId('goal'),
			name: 'Ngủ đủ 7 tiếng',
			type: 'Khác',
			targetValue: 7,
			currentValue: 6.9,
			deadline: today.clone().add(45, 'day').format('YYYY-MM-DD'),
			status: 'Đang thực hiện',
		},
	];
};

export const createSeedExercises = (): ExerciseRecord[] => [
	{
		id: createId('exercise'),
		name: 'Push Up',
		muscleGroup: 'Chest',
		difficulty: 'Trung bình',
		description: 'Bài đẩy ngực với trọng lượng cơ thể.',
		caloriesPerHour: 420,
		instructions: 'Đặt tay rộng hơn vai, giữ thân thẳng, hạ ngực xuống gần sàn rồi đẩy lên.',
	},
	{
		id: createId('exercise'),
		name: 'Pull Up',
		muscleGroup: 'Back',
		difficulty: 'Khó',
		description: 'Bài kéo xà phát triển lưng và tay.',
		caloriesPerHour: 450,
		instructions: 'Nắm xà rộng hơn vai, kéo cằm qua xà, hạ người chậm và kiểm soát.',
	},
	{
		id: createId('exercise'),
		name: 'Squat',
		muscleGroup: 'Legs',
		difficulty: 'Dễ',
		description: 'Bài cơ bản cho đùi và mông.',
		caloriesPerHour: 380,
		instructions: 'Đứng thẳng, hạ hông xuống như ngồi ghế, giữ gối cùng hướng mũi chân rồi đứng lên.',
	},
	{
		id: createId('exercise'),
		name: 'Shoulder Press',
		muscleGroup: 'Shoulders',
		difficulty: 'Trung bình',
		description: 'Đẩy tạ qua đầu để phát triển vai.',
		caloriesPerHour: 360,
		instructions: 'Giữ tạ ngang vai, siết core, đẩy tạ thẳng lên rồi hạ có kiểm soát.',
	},
	{
		id: createId('exercise'),
		name: 'Biceps Curl',
		muscleGroup: 'Arms',
		difficulty: 'Dễ',
		description: 'Tập trung vào cơ tay trước.',
		caloriesPerHour: 300,
		instructions: 'Giữ khuỷu sát thân, cuốn tạ lên, siết cơ tay trước rồi hạ chậm.',
	},
	{
		id: createId('exercise'),
		name: 'Plank',
		muscleGroup: 'Core',
		difficulty: 'Dễ',
		description: 'Giữ thân người ổn định và siết bụng.',
		caloriesPerHour: 280,
		instructions: 'Chống khuỷu tay, giữ đầu tới gót chân thành một đường thẳng và hít thở đều.',
	},
	{
		id: createId('exercise'),
		name: 'Burpee',
		muscleGroup: 'Full Body',
		difficulty: 'Khó',
		description: 'Bài toàn thân cường độ cao.',
		caloriesPerHour: 520,
		instructions: 'Xuống squat, chống tay, nhảy chân ra sau, hít đất, thu chân về và bật nhảy lên.',
	},
	{
		id: createId('exercise'),
		name: 'Lunge',
		muscleGroup: 'Legs',
		difficulty: 'Trung bình',
		description: 'Phát triển chân và giữ thăng bằng.',
		caloriesPerHour: 340,
		instructions: 'Bước một chân lên trước, hạ gối sau gần sàn, đẩy lên và đổi bên.',
	},
];
