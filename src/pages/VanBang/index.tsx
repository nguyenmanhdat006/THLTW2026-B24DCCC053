import React, { useMemo, useState } from 'react';
import {
  Button,
  Card,
  Col,
  DatePicker,
  Descriptions,
  Divider,
  Form,
  Input,
  InputNumber,
  message,
  Modal,
  Popconfirm,
  Row,
  Select,
  Space,
  Table,
  Tabs,
  Tag,
} from 'antd';
import moment, { type Moment } from 'moment';

type KieuDuLieu = 'string' | 'number' | 'date';

interface SoVanBang {
  id: string;
  year: number;
  nextEntryNumber: number;
  createdAt: string;
}

interface QuyetDinh {
  id: string;
  soQuyetDinh: string;
  ngayBanHanh: string;
  trichYeu: string;
  bookId: string;
  lookupCount: number;
}

interface TruongBoSung {
  id: string;
  name: string;
  dataType: KieuDuLieu;
}

interface VanBang {
  id: string;
  bookId: string;
  decisionId: string;
  soVaoSo: number;
  soHieuVanBang: string;
  maSinhVien: string;
  hoTen: string;
  ngaySinh: string;
  extraData: Record<string, string | number>;
}

interface DuLieuTrang {
  books: SoVanBang[];
  decisions: QuyetDinh[];
  templateFields: TruongBoSung[];
  diplomas: VanBang[];
}

interface FormTraCuu {
  soHieuVanBang?: string;
  soVaoSo?: number;
  maSinhVien?: string;
  hoTen?: string;
  ngaySinh?: Moment;
}

const STORAGE_KEY = 'vb-tot-nghiep-v1';

const duLieuMacDinh: DuLieuTrang = {
  books: [],
  decisions: [],
  templateFields: [],
  diplomas: [],
};

const layDuLieuLocal = (): DuLieuTrang => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return duLieuMacDinh;
    const parsed = JSON.parse(raw) as DuLieuTrang;
    return {
      books: parsed.books || [],
      decisions: parsed.decisions || [],
      templateFields: parsed.templateFields || [],
      diplomas: parsed.diplomas || [],
    };
  } catch {
    return duLieuMacDinh;
  }
};

const luuDuLieuLocal = (duLieu: DuLieuTrang) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(duLieu));
};

const taoId = () => `${Date.now()}-${Math.random().toString(16).slice(2)}`;

const VanBangPage: React.FC = () => {
  const [duLieu, setDuLieu] = useState<DuLieuTrang>(layDuLieuLocal);

  const [showModalSo, setShowModalSo] = useState(false);
  const [soDangSua, setSoDangSua] = useState<SoVanBang | null>(null);

  const [showModalQd, setShowModalQd] = useState(false);
  const [qdDangSua, setQdDangSua] = useState<QuyetDinh | null>(null);

  const [showModalTruong, setShowModalTruong] = useState(false);
  const [truongDangSua, setTruongDangSua] = useState<TruongBoSung | null>(null);

  const [showModalVanBang, setShowModalVanBang] = useState(false);
  const [vanBangDangSua, setVanBangDangSua] = useState<VanBang | null>(null);

  const [searchForm] = Form.useForm<FormTraCuu>();
  const [searchResults, setSearchResults] = useState<VanBang[]>([]);
  const [selectedResult, setSelectedResult] = useState<VanBang | null>(null);

  const [bookForm] = Form.useForm<{ year: number }>();
  const [decisionForm] = Form.useForm<{
    soQuyetDinh: string;
    ngayBanHanh: Moment;
    trichYeu: string;
    bookId: string;
  }>();
  const [fieldForm] = Form.useForm<{ name: string; dataType: KieuDuLieu }>();
  const [diplomaForm] = Form.useForm<{
    decisionId: string;
    soHieuVanBang: string;
    maSinhVien: string;
    hoTen: string;
    ngaySinh: Moment;
    extraData: Record<string, string | number | Moment>;
  }>();

  const decisionDangChon = Form.useWatch('decisionId', diplomaForm);

  const soVaoSoDuKien = useMemo(() => {
    if (vanBangDangSua) return vanBangDangSua.soVaoSo;
    const qd = duLieu.decisions.find((item) => item.id === decisionDangChon);
    if (!qd) return '';
    const so = duLieu.books.find((item) => item.id === qd.bookId);
    return so?.nextEntryNumber || '';
  }, [duLieu.books, duLieu.decisions, decisionDangChon, vanBangDangSua]);

  const capNhatDuLieu = (next: DuLieuTrang) => {
    setDuLieu(next);
    luuDuLieuLocal(next);
  };

  const booksById = useMemo(() => {
    return duLieu.books.reduce<Record<string, SoVanBang>>((acc, item) => {
      acc[item.id] = item;
      return acc;
    }, {});
  }, [duLieu.books]);

  const decisionsById = useMemo(() => {
    return duLieu.decisions.reduce<Record<string, QuyetDinh>>((acc, item) => {
      acc[item.id] = item;
      return acc;
    }, {});
  }, [duLieu.decisions]);

  const soDaDuocSuDung = (bookId: string) => {
    return duLieu.decisions.some((item) => item.bookId === bookId) || duLieu.diplomas.some((item) => item.bookId === bookId);
  };

  const qdDaDuocSuDung = (decisionId: string) => {
    return duLieu.diplomas.some((item) => item.decisionId === decisionId);
  };

  const moModalSo = (so?: SoVanBang) => {
    setSoDangSua(so || null);
    if (so) {
      bookForm.setFieldsValue({ year: so.year });
    } else {
      bookForm.resetFields();
      bookForm.setFieldsValue({ year: new Date().getFullYear() });
    }
    setShowModalSo(true);
  };

  const submitBook = async () => {
    const values = await bookForm.validateFields();
    const year = values.year;
    const duplicated = duLieu.books.find((item) => item.year === year && item.id !== soDangSua?.id);
    if (duplicated) {
      message.error(`Năm ${year} đã có sổ văn bằng.`);
      return;
    }

    if (soDangSua) {
      const hasData = soDaDuocSuDung(soDangSua.id);
      if (hasData) {
        message.error('Sổ đã phát sinh dữ liệu, không thể đổi năm.');
        return;
      }
      const books = duLieu.books.map((item) => (item.id === soDangSua.id ? { ...item, year } : item));
      capNhatDuLieu({ ...duLieu, books });
      message.success('Cập nhật sổ văn bằng thành công');
    } else {
      const newBook: SoVanBang = {
        id: taoId(),
        year,
        nextEntryNumber: 1,
        createdAt: new Date().toISOString(),
      };
      capNhatDuLieu({ ...duLieu, books: [...duLieu.books, newBook] });
      message.success('Tạo sổ văn bằng thành công');
    }

    setShowModalSo(false);
  };

  const xoaSo = (so: SoVanBang) => {
    if (soDaDuocSuDung(so.id)) {
      message.error('Sổ đã có quyết định/văn bằng nên không thể xóa.');
      return;
    }
    capNhatDuLieu({ ...duLieu, books: duLieu.books.filter((item) => item.id !== so.id) });
    message.success('Đã xóa sổ văn bằng');
  };

  const moModalQd = (decision?: QuyetDinh) => {
    setQdDangSua(decision || null);
    if (decision) {
      decisionForm.setFieldsValue({
        soQuyetDinh: decision.soQuyetDinh,
        ngayBanHanh: moment(decision.ngayBanHanh),
        trichYeu: decision.trichYeu,
        bookId: decision.bookId,
      });
    } else {
      decisionForm.resetFields();
    }
    setShowModalQd(true);
  };

  const submitDecision = async () => {
    const values = await decisionForm.validateFields();
    const duplicated = duLieu.decisions.find(
      (item) => item.soQuyetDinh.trim().toLowerCase() === values.soQuyetDinh.trim().toLowerCase() && item.id !== qdDangSua?.id,
    );
    if (duplicated) {
      message.error('Số quyết định đã tồn tại.');
      return;
    }

    if (qdDangSua) {
      const decisions = duLieu.decisions.map((item) =>
        item.id === qdDangSua.id
          ? {
              ...item,
              soQuyetDinh: values.soQuyetDinh.trim(),
              ngayBanHanh: values.ngayBanHanh.toISOString(),
              trichYeu: values.trichYeu.trim(),
              bookId: values.bookId,
            }
          : item,
      );
      capNhatDuLieu({ ...duLieu, decisions });
      message.success('Cập nhật quyết định thành công');
    } else {
      const newDecision: QuyetDinh = {
        id: taoId(),
        soQuyetDinh: values.soQuyetDinh.trim(),
        ngayBanHanh: values.ngayBanHanh.toISOString(),
        trichYeu: values.trichYeu.trim(),
        bookId: values.bookId,
        lookupCount: 0,
      };
      capNhatDuLieu({ ...duLieu, decisions: [...duLieu.decisions, newDecision] });
      message.success('Tạo quyết định thành công');
    }

    setShowModalQd(false);
  };

  const xoaQd = (decision: QuyetDinh) => {
    if (qdDaDuocSuDung(decision.id)) {
      message.error('Quyết định đã có văn bằng nên không thể xóa.');
      return;
    }
    capNhatDuLieu({ ...duLieu, decisions: duLieu.decisions.filter((item) => item.id !== decision.id) });
    message.success('Đã xóa quyết định');
  };

  const moModalTruong = (field?: TruongBoSung) => {
    setTruongDangSua(field || null);
    if (field) {
      fieldForm.setFieldsValue({ name: field.name, dataType: field.dataType });
    } else {
      fieldForm.resetFields();
      fieldForm.setFieldsValue({ dataType: 'string' });
    }
    setShowModalTruong(true);
  };

  const submitField = async () => {
    const values = await fieldForm.validateFields();
    const duplicated = duLieu.templateFields.find(
      (item) => item.name.trim().toLowerCase() === values.name.trim().toLowerCase() && item.id !== truongDangSua?.id,
    );
    if (duplicated) {
      message.error('Tên trường đã tồn tại trong biểu mẫu.');
      return;
    }

    if (truongDangSua) {
      const hasUsed = duLieu.diplomas.some((item) => item.extraData[truongDangSua.id] !== undefined);
      if (hasUsed && truongDangSua.dataType !== values.dataType) {
        message.error('Trường đã có dữ liệu, không thể đổi kiểu dữ liệu.');
        return;
      }
      const templateFields = duLieu.templateFields.map((item) =>
        item.id === truongDangSua.id ? { ...item, name: values.name.trim(), dataType: values.dataType } : item,
      );
      capNhatDuLieu({ ...duLieu, templateFields });
      message.success('Cập nhật biểu mẫu thành công');
    } else {
      const newField: TruongBoSung = {
        id: taoId(),
        name: values.name.trim(),
        dataType: values.dataType,
      };
      capNhatDuLieu({ ...duLieu, templateFields: [...duLieu.templateFields, newField] });
      message.success('Thêm trường biểu mẫu thành công');
    }

    setShowModalTruong(false);
  };

  const xoaTruong = (field: TruongBoSung) => {
    const templateFields = duLieu.templateFields.filter((item) => item.id !== field.id);
    const diplomas = duLieu.diplomas.map((item) => {
      const nextExtraData = { ...item.extraData };
      delete nextExtraData[field.id];
      return { ...item, extraData: nextExtraData };
    });

    capNhatDuLieu({ ...duLieu, templateFields, diplomas });
    message.success('Đã xóa trường biểu mẫu');
  };

  const moModalVanBang = (diploma?: VanBang) => {
    setVanBangDangSua(diploma || null);

    if (diploma) {
      const extraData: Record<string, string | number | Moment> = {};
      duLieu.templateFields.forEach((field) => {
        const raw = diploma.extraData[field.id];
        if (raw === undefined || raw === null) return;
        if (field.dataType === 'date' && typeof raw === 'string') {
          extraData[field.id] = moment(raw);
        } else {
          extraData[field.id] = raw;
        }
      });

      diplomaForm.setFieldsValue({
        decisionId: diploma.decisionId,
        soHieuVanBang: diploma.soHieuVanBang,
        maSinhVien: diploma.maSinhVien,
        hoTen: diploma.hoTen,
        ngaySinh: moment(diploma.ngaySinh),
        extraData,
      });
    } else {
      diplomaForm.resetFields();
    }

    setShowModalVanBang(true);
  };

  const submitDiploma = async () => {
    const values = await diplomaForm.validateFields();
    const duplicatedSerial = duLieu.diplomas.find(
      (item) => item.soHieuVanBang.trim().toLowerCase() === values.soHieuVanBang.trim().toLowerCase() && item.id !== vanBangDangSua?.id,
    );
    if (duplicatedSerial) {
      message.error('Số hiệu văn bằng đã tồn tại.');
      return;
    }

    const decision = duLieu.decisions.find((item) => item.id === values.decisionId);
    if (!decision) {
      message.error('Không tìm thấy quyết định tốt nghiệp tương ứng.');
      return;
    }

    const book = duLieu.books.find((item) => item.id === decision.bookId);
    if (!book) {
      message.error('Không tìm thấy sổ văn bằng của quyết định.');
      return;
    }

    const extraData: Record<string, string | number> = {};
    duLieu.templateFields.forEach((field) => {
      const val = values.extraData?.[field.id];
      if (val === undefined || val === null || val === '') return;

      if (field.dataType === 'date') {
        if (moment.isMoment(val)) {
          extraData[field.id] = val.toISOString();
        }
      } else if (field.dataType === 'number') {
        extraData[field.id] = Number(val);
      } else {
        extraData[field.id] = String(val).trim();
      }
    });

    if (vanBangDangSua) {
      const diplomas = duLieu.diplomas.map((item) =>
        item.id === vanBangDangSua.id
          ? {
              ...item,
              soHieuVanBang: values.soHieuVanBang.trim(),
              maSinhVien: values.maSinhVien.trim(),
              hoTen: values.hoTen.trim(),
              ngaySinh: values.ngaySinh.toISOString(),
              extraData,
            }
          : item,
      );

      capNhatDuLieu({ ...duLieu, diplomas });
      message.success('Cập nhật thông tin văn bằng thành công');
    } else {
      const newDiploma: VanBang = {
        id: taoId(),
        bookId: book.id,
        decisionId: decision.id,
        soVaoSo: book.nextEntryNumber,
        soHieuVanBang: values.soHieuVanBang.trim(),
        maSinhVien: values.maSinhVien.trim(),
        hoTen: values.hoTen.trim(),
        ngaySinh: values.ngaySinh.toISOString(),
        extraData,
      };

      const books = duLieu.books.map((item) =>
        item.id === book.id ? { ...item, nextEntryNumber: item.nextEntryNumber + 1 } : item,
      );

      capNhatDuLieu({ ...duLieu, diplomas: [...duLieu.diplomas, newDiploma], books });
      message.success('Thêm thông tin văn bằng thành công');
    }

    setShowModalVanBang(false);
  };

  const xoaVanBang = (diploma: VanBang) => {
    capNhatDuLieu({ ...duLieu, diplomas: duLieu.diplomas.filter((item) => item.id !== diploma.id) });
    message.success('Đã xóa thông tin văn bằng');
  };

  const runSearch = async () => {
    const values = await searchForm.validateFields();
    const filledCount = [
      values.soHieuVanBang?.trim(),
      values.soVaoSo,
      values.maSinhVien?.trim(),
      values.hoTen?.trim(),
      values.ngaySinh,
    ].filter((item) => item !== undefined && item !== '').length;

    if (filledCount < 2) {
      message.error('Vui lòng nhập ít nhất 2 tham số tra cứu.');
      return;
    }

    const normalizedNgaySinh = values.ngaySinh?.format('YYYY-MM-DD');

    const result = duLieu.diplomas.filter((item) => {
      const cond1 = values.soHieuVanBang
        ? item.soHieuVanBang.toLowerCase().includes(values.soHieuVanBang.trim().toLowerCase())
        : true;
      const cond2 = values.soVaoSo !== undefined ? item.soVaoSo === Number(values.soVaoSo) : true;
      const cond3 = values.maSinhVien
        ? item.maSinhVien.toLowerCase().includes(values.maSinhVien.trim().toLowerCase())
        : true;
      const cond4 = values.hoTen ? item.hoTen.toLowerCase().includes(values.hoTen.trim().toLowerCase()) : true;
      const cond5 = normalizedNgaySinh ? moment(item.ngaySinh).format('YYYY-MM-DD') === normalizedNgaySinh : true;
      return cond1 && cond2 && cond3 && cond4 && cond5;
    });

    setSelectedResult(null);
    setSearchResults(result);
    if (!result.length) message.warning('Không tìm thấy văn bằng phù hợp.');
  };

  const viewLookupDetail = (diploma: VanBang) => {
    setSelectedResult(diploma);

    const decision = duLieu.decisions.find((item) => item.id === diploma.decisionId);
    if (!decision) return;

    const decisions = duLieu.decisions.map((item) =>
      item.id === decision.id ? { ...item, lookupCount: item.lookupCount + 1 } : item,
    );
    capNhatDuLieu({ ...duLieu, decisions });
  };

  return (
    <div>
      <Card title="Hệ thống quản lý sổ văn bằng tốt nghiệp">
        <Tabs defaultActiveKey="1" type="card">
          <Tabs.TabPane tab="Sổ văn bằng" key="1">
            <Space style={{ marginBottom: 16 }}>
              <Button type="primary" onClick={() => moModalSo()}>
                Mở sổ mới
              </Button>
            </Space>
            <Table<SoVanBang>
              rowKey="id"
              dataSource={duLieu.books.sort((a, b) => a.year - b.year)}
              pagination={false}
              columns={[
                { title: 'Năm', dataIndex: 'year', width: 120 },
                { title: 'Số vào sổ kế tiếp', dataIndex: 'nextEntryNumber', width: 180 },
                {
                  title: 'Ngày mở sổ',
                  dataIndex: 'createdAt',
                  render: (val: string) => moment(val).format('DD/MM/YYYY HH:mm'),
                },
                {
                  title: 'Thao tác',
                  width: 220,
                  render: (record: SoVanBang) => (
                    <Space>
                      <Button onClick={() => moModalSo(record)}>Sửa</Button>
                      <Popconfirm title="Bạn chắc chắn muốn xóa?" onConfirm={() => xoaSo(record)}>
                        <Button danger>Xóa</Button>
                      </Popconfirm>
                    </Space>
                  ),
                },
              ]}
            />
          </Tabs.TabPane>

          <Tabs.TabPane tab="Quyết định tốt nghiệp" key="2">
            <Space style={{ marginBottom: 16 }}>
              <Button type="primary" onClick={() => moModalQd()} disabled={!duLieu.books.length}>
                Thêm quyết định
              </Button>
            </Space>
            <Table<QuyetDinh>
              rowKey="id"
              dataSource={duLieu.decisions}
              pagination={false}
              columns={[
                { title: 'Số QĐ', dataIndex: 'soQuyetDinh', width: 140 },
                {
                  title: 'Ngày ban hành',
                  dataIndex: 'ngayBanHanh',
                  width: 130,
                  render: (val: string) => moment(val).format('DD/MM/YYYY'),
                },
                { title: 'Trích yếu', dataIndex: 'trichYeu' },
                {
                  title: 'Sổ văn bằng',
                  dataIndex: 'bookId',
                  width: 130,
                  render: (bookId: string) => booksById[bookId]?.year || '-',
                },
                {
                  title: 'Lượt tra cứu',
                  dataIndex: 'lookupCount',
                  width: 120,
                  render: (val: number) => <Tag color="blue">{val}</Tag>,
                },
                {
                  title: 'Thao tác',
                  width: 220,
                  render: (record: QuyetDinh) => (
                    <Space>
                      <Button onClick={() => moModalQd(record)}>Sửa</Button>
                      <Popconfirm title="Bạn chắc chắn muốn xóa?" onConfirm={() => xoaQd(record)}>
                        <Button danger>Xóa</Button>
                      </Popconfirm>
                    </Space>
                  ),
                },
              ]}
            />
          </Tabs.TabPane>

          <Tabs.TabPane tab="Cấu hình biểu mẫu" key="3">
            <Space style={{ marginBottom: 16 }}>
              <Button type="primary" onClick={() => moModalTruong()}>
                Thêm trường
              </Button>
            </Space>
            <Table<TruongBoSung>
              rowKey="id"
              dataSource={duLieu.templateFields}
              pagination={false}
              columns={[
                { title: 'Tên trường', dataIndex: 'name' },
                {
                  title: 'Kiểu dữ liệu',
                  dataIndex: 'dataType',
                  width: 150,
                  render: (val: KieuDuLieu) => (val === 'string' ? 'String' : val === 'number' ? 'Number' : 'Date'),
                },
                {
                  title: 'Thao tác',
                  width: 220,
                  render: (record: TruongBoSung) => (
                    <Space>
                      <Button onClick={() => moModalTruong(record)}>Sửa</Button>
                      <Popconfirm title="Bạn chắc chắn muốn xóa?" onConfirm={() => xoaTruong(record)}>
                        <Button danger>Xóa</Button>
                      </Popconfirm>
                    </Space>
                  ),
                },
              ]}
            />
          </Tabs.TabPane>

          <Tabs.TabPane tab="Thông tin văn bằng" key="4">
            <Space style={{ marginBottom: 16 }}>
              <Button type="primary" onClick={() => moModalVanBang()} disabled={!duLieu.decisions.length}>
                Thêm văn bằng
              </Button>
            </Space>
            <Table<VanBang>
              rowKey="id"
              dataSource={duLieu.diplomas}
              pagination={{ pageSize: 10 }}
              columns={[
                { title: 'Số vào sổ', dataIndex: 'soVaoSo', width: 100 },
                { title: 'Số hiệu văn bằng', dataIndex: 'soHieuVanBang', width: 150 },
                { title: 'MSV', dataIndex: 'maSinhVien', width: 120 },
                { title: 'Họ tên', dataIndex: 'hoTen', width: 180 },
                {
                  title: 'Ngày sinh',
                  dataIndex: 'ngaySinh',
                  width: 120,
                  render: (val: string) => moment(val).format('DD/MM/YYYY'),
                },
                {
                  title: 'QĐ tốt nghiệp',
                  dataIndex: 'decisionId',
                  width: 140,
                  render: (decisionId: string) => decisionsById[decisionId]?.soQuyetDinh || '-',
                },
                {
                  title: 'Thao tác',
                  width: 220,
                  render: (record: VanBang) => (
                    <Space>
                      <Button onClick={() => moModalVanBang(record)}>Sửa</Button>
                      <Popconfirm title="Bạn chắc chắn muốn xóa?" onConfirm={() => xoaVanBang(record)}>
                        <Button danger>Xóa</Button>
                      </Popconfirm>
                    </Space>
                  ),
                },
              ]}
            />
          </Tabs.TabPane>

          <Tabs.TabPane tab="Tra cứu văn bằng" key="5">
            <Card size="small">
              <Form layout="vertical" form={searchForm}>
                <Row gutter={16}>
                  <Col xs={24} md={8}>
                    <Form.Item label="Số hiệu văn bằng" name="soHieuVanBang">
                      <Input placeholder="Nhập số hiệu" allowClear />
                    </Form.Item>
                  </Col>
                  <Col xs={24} md={8}>
                    <Form.Item label="Số vào sổ" name="soVaoSo">
                      <InputNumber style={{ width: '100%' }} min={1} placeholder="Nhập số vào sổ" />
                    </Form.Item>
                  </Col>
                  <Col xs={24} md={8}>
                    <Form.Item label="Mã sinh viên" name="maSinhVien">
                      <Input placeholder="Nhập mã sinh viên" allowClear />
                    </Form.Item>
                  </Col>
                  <Col xs={24} md={8}>
                    <Form.Item label="Họ tên" name="hoTen">
                      <Input placeholder="Nhập họ tên" allowClear />
                    </Form.Item>
                  </Col>
                  <Col xs={24} md={8}>
                    <Form.Item label="Ngày sinh" name="ngaySinh">
                      <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
                    </Form.Item>
                  </Col>
                </Row>
                <Space>
                  <Button type="primary" onClick={runSearch}>
                    Tra cứu
                  </Button>
                  <Button
                    onClick={() => {
                      searchForm.resetFields();
                      setSearchResults([]);
                      setSelectedResult(null);
                    }}
                  >
                    Xóa bộ lọc
                  </Button>
                </Space>
              </Form>
            </Card>

            <Divider />

            <Table<VanBang>
              rowKey="id"
              dataSource={searchResults}
              pagination={{ pageSize: 8 }}
              columns={[
                { title: 'Số vào sổ', dataIndex: 'soVaoSo', width: 100 },
                { title: 'Số hiệu', dataIndex: 'soHieuVanBang', width: 140 },
                { title: 'MSV', dataIndex: 'maSinhVien', width: 120 },
                { title: 'Họ tên', dataIndex: 'hoTen' },
                {
                  title: 'Ngày sinh',
                  dataIndex: 'ngaySinh',
                  width: 120,
                  render: (val: string) => moment(val).format('DD/MM/YYYY'),
                },
                {
                  title: 'Thao tác',
                  width: 120,
                  render: (record: VanBang) => (
                    <Button type="link" onClick={() => viewLookupDetail(record)}>
                      Xem chi tiết
                    </Button>
                  ),
                },
              ]}
            />

            {selectedResult ? (
              <Card style={{ marginTop: 16 }} title="Chi tiết văn bằng">
                <Descriptions column={2} bordered>
                  <Descriptions.Item label="Số vào sổ">{selectedResult.soVaoSo}</Descriptions.Item>
                  <Descriptions.Item label="Số hiệu văn bằng">{selectedResult.soHieuVanBang}</Descriptions.Item>
                  <Descriptions.Item label="Mã sinh viên">{selectedResult.maSinhVien}</Descriptions.Item>
                  <Descriptions.Item label="Họ tên">{selectedResult.hoTen}</Descriptions.Item>
                  <Descriptions.Item label="Ngày sinh">
                    {moment(selectedResult.ngaySinh).format('DD/MM/YYYY')}
                  </Descriptions.Item>
                  <Descriptions.Item label="Số quyết định">
                    {decisionsById[selectedResult.decisionId]?.soQuyetDinh || '-'}
                  </Descriptions.Item>
                  <Descriptions.Item label="Ngày ban hành quyết định">
                    {decisionsById[selectedResult.decisionId]?.ngayBanHanh
                      ? moment(decisionsById[selectedResult.decisionId].ngayBanHanh).format('DD/MM/YYYY')
                      : '-'}
                  </Descriptions.Item>
                  <Descriptions.Item label="Trích yếu quyết định">
                    {decisionsById[selectedResult.decisionId]?.trichYeu || '-'}
                  </Descriptions.Item>
                </Descriptions>
                {duLieu.templateFields.length ? (
                  <>
                    <Divider orientation="left">Thông tin phụ lục</Divider>
                    <Descriptions column={2} bordered>
                      {duLieu.templateFields.map((field) => {
                        const value = selectedResult.extraData[field.id];
                        let displayValue: string | number = '-';
                        if (value !== undefined && value !== null && value !== '') {
                          displayValue =
                            field.dataType === 'date' ? moment(value as string).format('DD/MM/YYYY') : (value as string | number);
                        }
                        return (
                          <Descriptions.Item label={field.name} key={field.id}>
                            {displayValue}
                          </Descriptions.Item>
                        );
                      })}
                    </Descriptions>
                  </>
                ) : null}
              </Card>
            ) : null}
          </Tabs.TabPane>
        </Tabs>
      </Card>

      <Modal
        title={soDangSua ? 'Cập nhật sổ văn bằng' : 'Mở sổ văn bằng mới'}
        visible={showModalSo}
        onCancel={() => setShowModalSo(false)}
        onOk={submitBook}
        destroyOnClose
      >
        <Form form={bookForm} layout="vertical">
          <Form.Item
            label="Năm"
            name="year"
            rules={[{ required: true, message: 'Vui lòng nhập năm' }]}
            extra="Mỗi năm chỉ được tạo 1 sổ văn bằng, số vào sổ sẽ tự reset về 1."
          >
            <InputNumber style={{ width: '100%' }} min={1900} max={9999} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={qdDangSua ? 'Cập nhật quyết định' : 'Thêm quyết định tốt nghiệp'}
        visible={showModalQd}
        onCancel={() => setShowModalQd(false)}
        onOk={submitDecision}
        destroyOnClose
      >
        <Form form={decisionForm} layout="vertical">
          <Form.Item label="Số quyết định" name="soQuyetDinh" rules={[{ required: true, message: 'Vui lòng nhập số quyết định' }]}>
            <Input />
          </Form.Item>
          <Form.Item label="Ngày ban hành" name="ngayBanHanh" rules={[{ required: true, message: 'Vui lòng chọn ngày ban hành' }]}>
            <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
          </Form.Item>
          <Form.Item label="Trích yếu" name="trichYeu" rules={[{ required: true, message: 'Vui lòng nhập trích yếu' }]}>
            <Input.TextArea rows={3} />
          </Form.Item>
          <Form.Item label="Sổ văn bằng" name="bookId" rules={[{ required: true, message: 'Vui lòng chọn sổ văn bằng' }]}>
            <Select placeholder="Chọn sổ văn bằng">
              {duLieu.books
                .sort((a, b) => a.year - b.year)
                .map((item) => (
                  <Select.Option key={item.id} value={item.id}>
                    Sổ năm {item.year}
                  </Select.Option>
                ))}
            </Select>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={truongDangSua ? 'Cập nhật trường biểu mẫu' : 'Thêm trường biểu mẫu'}
        visible={showModalTruong}
        onCancel={() => setShowModalTruong(false)}
        onOk={submitField}
        destroyOnClose
      >
        <Form form={fieldForm} layout="vertical">
          <Form.Item label="Tên trường" name="name" rules={[{ required: true, message: 'Vui lòng nhập tên trường' }]}>
            <Input placeholder="Ví dụ: Dân tộc, Nơi sinh, Điểm trung bình" />
          </Form.Item>
          <Form.Item label="Kiểu dữ liệu" name="dataType" rules={[{ required: true, message: 'Vui lòng chọn kiểu dữ liệu' }]}>
            <Select>
              <Select.Option value="string">String</Select.Option>
              <Select.Option value="number">Number</Select.Option>
              <Select.Option value="date">Date</Select.Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={vanBangDangSua ? 'Cập nhật thông tin văn bằng' : 'Thêm thông tin văn bằng'}
        visible={showModalVanBang}
        onCancel={() => setShowModalVanBang(false)}
        onOk={submitDiploma}
        width={760}
        destroyOnClose
      >
        <Form form={diplomaForm} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="Quyết định tốt nghiệp"
                name="decisionId"
                rules={[{ required: true, message: 'Vui lòng chọn quyết định' }]}
              >
                <Select disabled={!!vanBangDangSua} placeholder="Chọn quyết định">
                  {duLieu.decisions.map((item) => (
                    <Select.Option key={item.id} value={item.id}>
                      {item.soQuyetDinh} - {moment(item.ngayBanHanh).format('DD/MM/YYYY')}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Số vào sổ">
                <Input
                  disabled
                  value={soVaoSoDuKien}
                  placeholder="Tự động tăng theo sổ văn bằng"
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="Số hiệu văn bằng"
                name="soHieuVanBang"
                rules={[{ required: true, message: 'Vui lòng nhập số hiệu văn bằng' }]}
              >
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Mã sinh viên" name="maSinhVien" rules={[{ required: true, message: 'Vui lòng nhập mã sinh viên' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Họ tên" name="hoTen" rules={[{ required: true, message: 'Vui lòng nhập họ tên' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Ngày sinh" name="ngaySinh" rules={[{ required: true, message: 'Vui lòng chọn ngày sinh' }]}>
                <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
              </Form.Item>
            </Col>
          </Row>

          {duLieu.templateFields.length ? (
            <>
              <Divider orientation="left">Thông tin mở rộng theo biểu mẫu</Divider>
              <Row gutter={16}>
                {duLieu.templateFields.map((field) => {
                  if (field.dataType === 'number') {
                    return (
                      <Col span={12} key={field.id}>
                        <Form.Item label={field.name} name={['extraData', field.id]}>
                          <InputNumber style={{ width: '100%' }} />
                        </Form.Item>
                      </Col>
                    );
                  }

                  if (field.dataType === 'date') {
                    return (
                      <Col span={12} key={field.id}>
                        <Form.Item label={field.name} name={['extraData', field.id]}>
                          <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
                        </Form.Item>
                      </Col>
                    );
                  }

                  return (
                    <Col span={12} key={field.id}>
                      <Form.Item label={field.name} name={['extraData', field.id]}>
                        <Input />
                      </Form.Item>
                    </Col>
                  );
                })}
              </Row>
            </>
          ) : null}
        </Form>
      </Modal>
    </div>
  );
};

export default VanBangPage;
