import { DEFAULT_BUDGET, STORAGE_KEY, initialDestinations } from './constants';
import type { Destination, PlanSnapshot, TravelStorageState } from './types';

export const taoId = () => `${Date.now()}-${Math.random().toString(16).slice(2)}`;

const anhMauChot = 'https://upload.wikimedia.org/wikipedia/commons/2/29/V%E1%BB%8Bnh_H%E1%BA%A1_Long_-_NKS.jpg';

const chuanHoaAnhDiemDen = (danhSach: Destination[]) =>
	danhSach.map((item) => ({
		...item,
		image: anhMauChot,
	}));

export const dinhDangTien = (value: number) =>
	new Intl.NumberFormat('vi-VN', {
		style: 'currency',
		currency: 'VND',
		maximumFractionDigits: 0,
	}).format(value);

export const tinhTongChiPhi = (item: Destination) => item.foodCost + item.lodgingCost + item.transportCost;

const tinhKhoangCachTheoTen = (from: string, to: string) => {
	const tenNguon = from.trim().toLowerCase();
	const tenDich = to.trim().toLowerCase();
	const doLech = Math.abs(
		Array.from(tenNguon).reduce((sum, char) => sum + char.charCodeAt(0), 0) -
			Array.from(tenDich).reduce((sum, char) => sum + char.charCodeAt(0), 0),
	);
	return 25 + (doLech % 280);
};

export const tinhSoPhutDiChuyen = (from: Destination, to: Destination) => {
	const soKm = tinhKhoangCachTheoTen(from.location, to.location);
	const tocDoTrungBinh = 45;
	return Math.round((soKm / tocDoTrungBinh) * 60) + 20;
};

export const doiSangBase64 = (file: File) =>
	new Promise<string>((resolve, reject) => {
		const reader = new FileReader();
		reader.readAsDataURL(file);
		reader.onload = () => resolve(reader.result as string);
		reader.onerror = reject;
	});

export const taiTrangThaiDuLich = (): TravelStorageState => {
	try {
		const duLieuDaLuu = localStorage.getItem(STORAGE_KEY);
		if (!duLieuDaLuu) {
			return {
				destinations: chuanHoaAnhDiemDen(initialDestinations),
				itineraryItems: [],
				planHistory: [],
				budgetLimit: DEFAULT_BUDGET,
			};
		}

		const duLieuPhanTich = JSON.parse(duLieuDaLuu) as {
			destinations?: Destination[];
			itineraryItems?: TravelStorageState['itineraryItems'];
			planHistory?: PlanSnapshot[];
			budgetLimit?: number;
		};

		return {
			destinations: duLieuPhanTich.destinations?.length
				? chuanHoaAnhDiemDen(duLieuPhanTich.destinations)
				: chuanHoaAnhDiemDen(initialDestinations),
			itineraryItems: duLieuPhanTich.itineraryItems || [],
			planHistory: duLieuPhanTich.planHistory || [],
			budgetLimit: duLieuPhanTich.budgetLimit || DEFAULT_BUDGET,
		};
	} catch {
		return {
			destinations: chuanHoaAnhDiemDen(initialDestinations),
			itineraryItems: [],
			planHistory: [],
			budgetLimit: DEFAULT_BUDGET,
		};
	}
};

export const luuTrangThaiDuLich = (state: TravelStorageState) => {
	localStorage.setItem(
		STORAGE_KEY,
		JSON.stringify({
			...state,
			destinations: chuanHoaAnhDiemDen(state.destinations),
		}),
	);
};
