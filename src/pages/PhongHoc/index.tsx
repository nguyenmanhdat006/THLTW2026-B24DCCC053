import { Card, Empty, message, Space, Typography } from 'antd';
import { useMemo, useState } from 'react';
import RoomFilterBar from './components/RoomFilterBar';
import RoomFormModal from './components/RoomFormModal';
import RoomTable from './components/RoomTable';
import { DEFAULT_ROOMS, STORAGE_KEY } from './constants';
import type { RoomRecord } from './types';

const normalizeText = (value: string) => value.trim().toLowerCase();

const getInitialRooms = () => {
	if (typeof window === 'undefined') {
		return DEFAULT_ROOMS;
	}

	const savedRooms = localStorage.getItem(STORAGE_KEY);
	if (!savedRooms) {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_ROOMS));
		return DEFAULT_ROOMS;
	}

	try {
		const parsedRooms = JSON.parse(savedRooms) as RoomRecord[];
		return Array.isArray(parsedRooms) ? parsedRooms : DEFAULT_ROOMS;
	} catch {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_ROOMS));
		return DEFAULT_ROOMS;
	}
};

const PhongHocPage = () => {
	const [rooms, setRooms] = useState<RoomRecord[]>(() => getInitialRooms());
	const [keyword, setKeyword] = useState('');
	const [roomType, setRoomType] = useState<string | undefined>();
	const [responsible, setResponsible] = useState<string | undefined>();
	const [visible, setVisible] = useState(false);
	const [editingRoom, setEditingRoom] = useState<RoomRecord | undefined>();

	const filteredRooms = useMemo(() => {
		const searchValue = normalizeText(keyword);

		return rooms.filter((room) => {
			const matchesKeyword =
				!searchValue ||
				normalizeText(room.maPhong).includes(searchValue) ||
				normalizeText(room.tenPhong).includes(searchValue);
			const matchesType = !roomType || room.loaiPhong === roomType;
			const matchesResponsible = !responsible || room.nguoiPhuTrach === responsible;

			return matchesKeyword && matchesType && matchesResponsible;
		});
	}, [rooms, keyword, roomType, responsible]);

	const saveRooms = (nextRooms: RoomRecord[]) => {
		setRooms(nextRooms);
		localStorage.setItem(STORAGE_KEY, JSON.stringify(nextRooms));
	};

	const handleCreate = () => {
		setEditingRoom(undefined);
		setVisible(true);
	};

	const handleEdit = (room: RoomRecord) => {
		setEditingRoom(room);
		setVisible(true);
	};

	const handleDelete = (roomId: string) => {
		const nextRooms = rooms.filter((room) => room.id !== roomId);
		saveRooms(nextRooms);
		message.success('Đã xóa phòng học');
	};

	const handleSubmit = (values: Omit<RoomRecord, 'id'>) => {
		const nextRoom: RoomRecord = {
			id: editingRoom?.id ?? `${Date.now()}`,
			...values,
		};
		const nextRooms = editingRoom
			? rooms.map((room) => (room.id === editingRoom.id ? nextRoom : room))
			: [nextRoom, ...rooms];

		saveRooms(nextRooms);
		setVisible(false);
		setEditingRoom(undefined);
		message.success(editingRoom ? 'Đã cập nhật phòng học' : 'Đã thêm phòng học');
	};

	return (
		<Space direction="vertical" size={16} style={{ width: '100%' }}>
			<Card>
				<Typography.Title level={3} style={{ marginBottom: 4 }}>
					Quản lý phòng học
				</Typography.Title>
				<Typography.Paragraph style={{ marginBottom: 0 }}>
					Tìm kiếm, lọc, sắp xếp và quản lý danh sách phòng học trong trường đại học.
				</Typography.Paragraph>
			</Card>

			<RoomFilterBar
				keyword={keyword}
				roomType={roomType}
				responsible={responsible}
				onKeywordChange={setKeyword}
				onRoomTypeChange={setRoomType}
				onResponsibleChange={setResponsible}
				onCreate={handleCreate}
				onReset={() => {
					setKeyword('');
					setRoomType(undefined);
					setResponsible(undefined);
				}}
			/>

			<Card>
				{filteredRooms.length > 0 ? (
					<RoomTable rooms={filteredRooms} onEdit={handleEdit} onDelete={handleDelete} />
				) : (
					<Empty description="Không có phòng học phù hợp" />
				)}
			</Card>

			<RoomFormModal
				visible={visible}
				editingRoom={editingRoom}
				rooms={rooms}
				onCancel={() => {
					setVisible(false);
					setEditingRoom(undefined);
				}}
				onSubmit={handleSubmit}
			/>
		</Space>
	);
};

export default PhongHocPage;
