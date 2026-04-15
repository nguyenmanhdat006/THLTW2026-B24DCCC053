import type { RoomRecord, RoomType } from './types';

export const STORAGE_KEY = 'room-classrooms';

export const ROOM_TYPES: RoomType[] = ['Lý thuyết', 'Thực hành', 'Hội trường'];

export const RESPONSIBLE_PEOPLE = ['Nguyễn Văn An', 'Trần Thị Bình', 'Lê Quốc Cường', 'Phạm Thị Dung'];

export const DEFAULT_ROOMS: RoomRecord[] = [
	{
		id: 'room-1',
		maPhong: 'A101',
		tenPhong: 'Phòng học A101',
		soChoNgoi: 45,
		loaiPhong: 'Lý thuyết',
		nguoiPhuTrach: 'Nguyễn Văn An',
	},
	{
		id: 'room-2',
		maPhong: 'B201',
		tenPhong: 'Phòng máy B201',
		soChoNgoi: 28,
		loaiPhong: 'Thực hành',
		nguoiPhuTrach: 'Trần Thị Bình',
	},
	{
		id: 'room-3',
		maPhong: 'C301',
		tenPhong: 'Hội trường C301',
		soChoNgoi: 180,
		loaiPhong: 'Hội trường',
		nguoiPhuTrach: 'Lê Quốc Cường',
	},
	{
		id: 'room-4',
		maPhong: 'D105',
		tenPhong: 'Phòng học D105',
		soChoNgoi: 60,
		loaiPhong: 'Lý thuyết',
		nguoiPhuTrach: 'Phạm Thị Dung',
	},
	{
		id: 'room-5',
		maPhong: 'E208',
		tenPhong: 'Phòng thí nghiệm E208',
		soChoNgoi: 24,
		loaiPhong: 'Thực hành',
		nguoiPhuTrach: 'Nguyễn Văn An',
	},
];
