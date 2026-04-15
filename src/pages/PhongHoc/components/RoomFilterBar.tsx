import { Button, Card, Col, Input, Row, Select, Space } from 'antd';
import { ROOM_TYPES, RESPONSIBLE_PEOPLE } from '../constants';

interface Props {
	keyword: string;
	roomType?: string;
	responsible?: string;
	onKeywordChange: (value: string) => void;
	onRoomTypeChange: (value?: string) => void;
	onResponsibleChange: (value?: string) => void;
	onCreate: () => void;
	onReset: () => void;
}

const RoomFilterBar = ({
	keyword,
	roomType,
	responsible,
	onKeywordChange,
	onRoomTypeChange,
	onResponsibleChange,
	onCreate,
	onReset,
}: Props) => {
	return (
		<Card>
			<Row gutter={[12, 12]} align="middle">
				<Col xs={24} md={8}>
					<Input.Search
						allowClear
						placeholder="Tìm theo mã phòng hoặc tên phòng"
						value={keyword}
						onChange={(event) => onKeywordChange(event.target.value)}
					/>
				</Col>
				<Col xs={24} md={6}>
					<Select
						allowClear
						placeholder="Lọc theo loại phòng"
						value={roomType}
						onChange={onRoomTypeChange}
						options={ROOM_TYPES.map((item) => ({ value: item, label: item }))}
						style={{ width: '100%' }}
					/>
				</Col>
				<Col xs={24} md={6}>
					<Select
						allowClear
						placeholder="Lọc theo người phụ trách"
						value={responsible}
						onChange={onResponsibleChange}
						options={RESPONSIBLE_PEOPLE.map((item) => ({ value: item, label: item }))}
						style={{ width: '100%' }}
					/>
				</Col>
				<Col xs={24} md={4}>
					<Space>
						<Button type="primary" onClick={onCreate}>
							Thêm phòng
						</Button>
						<Button onClick={onReset}>Đặt lại</Button>
					</Space>
				</Col>
			</Row>
		</Card>
	);
};

export default RoomFilterBar;
