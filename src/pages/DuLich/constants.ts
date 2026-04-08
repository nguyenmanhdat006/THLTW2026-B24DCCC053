import type { Destination } from './types';

export const STORAGE_KEY = 'travel-planner-v1';
export const DEFAULT_BUDGET = 7000000;
export const DEFAULT_IMAGE =
	'https://upload.wikimedia.org/wikipedia/commons/2/29/V%E1%BB%8Bnh_H%E1%BA%A1_Long_-_NKS.jpg';

export const initialDestinations: Destination[] = [
	{
		id: 'des-1',
		name: 'Biển Mỹ Khê',
		location: 'Đà Nẵng',
		category: 'Biển',
		image: 'https://upload.wikimedia.org/wikipedia/commons/2/29/V%E1%BB%8Bnh_H%E1%BA%A1_Long_-_NKS.jpg',
		description: 'Bãi biển nổi tiếng với cát mịn và nhiều hoạt động thể thao biển.',
		rating: 4.7,
		visitHours: 5,
		foodCost: 350000,
		lodgingCost: 900000,
		transportCost: 450000,
	},
	{
		id: 'des-2',
		name: 'Sa Pa',
		location: 'Lào Cai',
		category: 'Núi',
		image: 'https://upload.wikimedia.org/wikipedia/commons/2/29/V%E1%BB%8Bnh_H%E1%BA%A1_Long_-_NKS.jpg',
		description: 'Khí hậu mát mẻ quanh năm, phù hợp trekking và khám phá bản làng.',
		rating: 4.8,
		visitHours: 8,
		foodCost: 300000,
		lodgingCost: 800000,
		transportCost: 700000,
	},
	{
		id: 'des-3',
		name: 'Phố cổ Hội An',
		location: 'Quảng Nam',
		category: 'Thành phố',
		image: 'https://upload.wikimedia.org/wikipedia/commons/2/29/V%E1%BB%8Bnh_H%E1%BA%A1_Long_-_NKS.jpg',
		description: 'Không gian cổ kính, ẩm thực đa dạng và hoạt động đêm sôi động.',
		rating: 4.6,
		visitHours: 6,
		foodCost: 400000,
		lodgingCost: 650000,
		transportCost: 350000,
	},
	{
		id: 'des-4',
		name: 'Vịnh Hạ Long',
		location: 'Quảng Ninh',
		category: 'Biển',
		image: 'https://upload.wikimedia.org/wikipedia/commons/2/29/V%E1%BB%8Bnh_H%E1%BA%A1_Long_-_NKS.jpg',
		description: 'Di sản thiên nhiên thế giới, phù hợp du thuyền và nghỉ dưỡng.',
		rating: 4.9,
		visitHours: 9,
		foodCost: 450000,
		lodgingCost: 1200000,
		transportCost: 600000,
	},
	{
		id: 'des-5',
		name: 'Đà Lạt',
		location: 'Lâm Đồng',
		category: 'Núi',
		image: 'https://upload.wikimedia.org/wikipedia/commons/2/29/V%E1%BB%8Bnh_H%E1%BA%A1_Long_-_NKS.jpg',
		description: 'Thành phố sương mù với khí hậu dễ chịu và nhiều quán cafe đẹp.',
		rating: 4.5,
		visitHours: 7,
		foodCost: 320000,
		lodgingCost: 780000,
		transportCost: 520000,
	},
];
