export type RoomType = 'Lý thuyết' | 'Thực hành' | 'Hội trường';

export interface RoomRecord {
	id: string;
	maPhong: string;
	tenPhong: string;
	soChoNgoi: number;
	loaiPhong: RoomType;
	nguoiPhuTrach: string;
}
