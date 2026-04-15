import { DeleteOutlined, EditOutlined } from '@ant-design/icons';
import { Button, Popconfirm, Space, Table, Tooltip } from 'antd';
import type { RoomRecord } from '../types';

interface Props {
	rooms: RoomRecord[];
	onEdit: (room: RoomRecord) => void;
	onDelete: (roomId: string) => void;
}

const RoomTable = ({ rooms, onEdit, onDelete }: Props) => {
	return (
		<Table
			rowKey="id"
			dataSource={rooms}
			pagination={false}
			columns={[
				{
					title: 'Mã phòng',
					dataIndex: 'maPhong',
					width: 120,
				},
				{
					title: 'Tên phòng',
					dataIndex: 'tenPhong',
					width: 220,
				},
				{
					title: 'Số chỗ ngồi',
					dataIndex: 'soChoNgoi',
					align: 'center',
					width: 140,
					sorter: (a: RoomRecord, b: RoomRecord) => a.soChoNgoi - b.soChoNgoi,
				},
				{
					title: 'Loại phòng',
					dataIndex: 'loaiPhong',
					width: 140,
				},
				{
					title: 'Người phụ trách',
					dataIndex: 'nguoiPhuTrach',
					width: 180,
				},
				{
					title: 'Thao tác',
					align: 'center',
					width: 130,
					render: (_: unknown, record: RoomRecord) => {
						const canDelete = record.soChoNgoi < 30;

						return (
							<Space>
								<Tooltip title="Chỉnh sửa phòng học">
									<Button type="link" icon={<EditOutlined />} onClick={() => onEdit(record)} />
								</Tooltip>
								{canDelete ? (
									<Popconfirm
										title="Bạn có chắc chắn muốn xóa phòng học này?"
										okText="Xóa"
										cancelText="Hủy"
										onConfirm={() => onDelete(record.id)}
									>
										<Button danger type="link" icon={<DeleteOutlined />} />
									</Popconfirm>
								) : (
									<Tooltip title="Chỉ được xóa phòng dưới 30 chỗ ngồi">
										<span>
											<Button danger disabled type="link" icon={<DeleteOutlined />} />
										</span>
									</Tooltip>
								)}
							</Space>
						);
					},
				},
			]}
		/>
	);
};

export default RoomTable;
