import React, { useState, useMemo } from 'react';
import {
  Table, Button, Modal, Form, Input, InputNumber, Select, Tag, Space, Popconfirm, Slider, Row, Col, message
} from 'antd';
import { EditOutlined, PlusOutlined } from '@ant-design/icons';

const { Option } = Select;

const CATEGORY_OPTIONS = [
  'Laptop',
  'Điện thoại',
  'Máy tính bảng',
  'Phụ kiện',
];

const STATUS_COLOR = {
  'Còn hàng': 'green',
  'Sắp hết': 'orange',
  'Hết hàng': 'red',
};

function getStatus(quantity: number) {
  if (quantity > 10) return 'Còn hàng';
  if (quantity > 0) return 'Sắp hết';
  return 'Hết hàng';
}

const ProductManager = ({ products, setProducts }: any) => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 40000000]);
  const [sortKey, setSortKey] = useState('');
  const [sortOrder, setSortOrder] = useState<'ascend'|'descend'|undefined>(undefined);
  const [modalOpen, setModalOpen] = useState(false);
  const [editProduct, setEditProduct] = useState<any>(null);
  const [form] = Form.useForm();

  const minPrice = useMemo(() => Math.min(...products.map((p: any) => p.price)), [products]);
  const maxPrice = useMemo(() => Math.max(...products.map((p: any) => p.price)), [products]);

  const filtered = useMemo(() => {
    return products.filter((p: any) => {
      const matchName = p.name.toLowerCase().includes(search.toLowerCase());
      const matchCat = !category || p.category === category;
      const matchStatus = !status || getStatus(p.quantity) === status;
      const matchPrice = p.price >= priceRange[0] && p.price <= priceRange[1];
      return matchName && matchCat && matchStatus && matchPrice;
    });
  }, [products, search, category, status, priceRange]);

  const sorted = useMemo(() => {
    if (!sortKey) return filtered;
    const arr = [...filtered];
    arr.sort((a, b) => {
      if (sortKey === 'name') {
        return sortOrder === 'ascend'
          ? a.name.localeCompare(b.name)
          : b.name.localeCompare(a.name);
      }
      if (sortKey === 'price' || sortKey === 'quantity') {
        return sortOrder === 'ascend' ? a[sortKey] - b[sortKey] : b[sortKey] - a[sortKey];
      }
      return 0;
    });
    return arr;
  }, [filtered, sortKey, sortOrder]);

  const [page, setPage] = useState(1);
  const pageSize = 5;
  const paged = useMemo(() => {
    const start = (page - 1) * pageSize;
    return sorted.slice(start, start + pageSize);
  }, [sorted, page]);

  const openAdd = () => {
    setEditProduct(null);
    form.resetFields();
    setModalOpen(true);
  };
  const openEdit = (record: any) => {
    setEditProduct(record);
    form.setFieldsValue(record);
    setModalOpen(true);
  };
  const closeModal = () => {
    setModalOpen(false);
    setEditProduct(null);
    form.resetFields();
  };

  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      if (editProduct) {
        setProducts(
          products.map((p: any) => (p.id === editProduct.id ? { ...editProduct, ...values } : p))
        );
        message.success('Cập nhật sản phẩm thành công!');
      } else {
        const newId = Math.max(...products.map((p: any) => p.id), 0) + 1;
        setProducts([...products, { ...values, id: newId }]);
        message.success('Thêm sản phẩm thành công!');
      }
      closeModal();
    } catch {}
  };

  const handleDelete = (id: number) => {
    setProducts(products.filter((p: any) => p.id !== id));
    message.success('Đã xóa sản phẩm!');
  };

  const columns = [
    {
      title: 'STT',
      render: (_: any, __: any, idx: number) => (page - 1) * pageSize + idx + 1,
      align: 'center' as const,
      width: 60,
    },
    {
      title: 'Tên sản phẩm',
      dataIndex: 'name',
      sorter: true,
      sortOrder: sortKey === 'name' ? sortOrder : undefined,
    },
    {
      title: 'Danh mục',
      dataIndex: 'category',
      filters: CATEGORY_OPTIONS.map((c) => ({ text: c, value: c })),
      onFilter: (val: any, record: any) => record.category === val,
    },
    {
      title: 'Giá',
      dataIndex: 'price',
      align: 'right' as const,
      sorter: true,
      sortOrder: sortKey === 'price' ? sortOrder : undefined,
      render: (v: number) => v.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' }),
    },
    {
      title: 'Số lượng tồn kho',
      dataIndex: 'quantity',
      align: 'center' as const,
      sorter: true,
      sortOrder: sortKey === 'quantity' ? sortOrder : undefined,
    },
    {
      title: 'Trạng thái',
      render: (_: any, r: any) => {
        const st = getStatus(r.quantity);
        return <Tag color={STATUS_COLOR[st]}>{st}</Tag>;
      },
      align: 'center' as const,
    },
    {
      title: 'Thao tác',
      render: (_: any, r: any) => (
        <Space>
          <Button icon={<EditOutlined />} onClick={() => openEdit(r)} />
          <Popconfirm title="Xóa sản phẩm?" onConfirm={() => handleDelete(r.id)}>
            <Button danger>Xóa</Button>
          </Popconfirm>
        </Space>
      ),
      align: 'center' as const,
    },
  ];

  // Table sort handler
  const handleTableChange = (pagination: any, filters: any, sorter: any) => {
    setPage(pagination.current);
    if (sorter.order) {
      setSortKey(sorter.field || sorter.columnKey);
      setSortOrder(sorter.order);
    } else {
      setSortKey('');
      setSortOrder(undefined);
    }
  };

  return (
    <div>
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}>
          <Input.Search
            allowClear
            placeholder="Tìm kiếm tên sản phẩm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </Col>
        <Col span={4}>
          <Select
            allowClear
            placeholder="Danh mục"
            style={{ width: '100%' }}
            value={category || undefined}
            onChange={setCategory}
          >
            {CATEGORY_OPTIONS.map((c) => (
              <Option key={c} value={c}>{c}</Option>
            ))}
          </Select>
        </Col>
        <Col span={4}>
          <Select
            allowClear
            placeholder="Trạng thái"
            style={{ width: '100%' }}
            value={status || undefined}
            onChange={setStatus}
          >
            <Option value="Còn hàng">Còn hàng</Option>
            <Option value="Sắp hết">Sắp hết</Option>
            <Option value="Hết hàng">Hết hàng</Option>
          </Select>
        </Col>
        <Col span={6}>
          <Slider
            range
            min={minPrice}
            max={maxPrice}
            value={priceRange as [number, number]}
            onChange={(v) => setPriceRange(v as [number, number])}
            tooltipVisible
            style={{ width: '90%' }}
          />
        </Col>
        <Col span={4}>
          <Button type="primary" icon={<PlusOutlined />} onClick={openAdd}>
            Thêm sản phẩm
          </Button>
        </Col>
      </Row>
      <Table
        columns={columns}
        dataSource={paged}
        rowKey="id"
        pagination={{
          current: page,
          pageSize,
          total: sorted.length,
          showTotal: (t) => `Tổng: ${t} sản phẩm`,
        }}
        onChange={handleTableChange}
        bordered
      />
      <Modal
        title={editProduct ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}
        visible={modalOpen}
        onOk={handleOk}
        onCancel={closeModal}
        okText={editProduct ? 'Cập nhật' : 'Thêm'}
        cancelText="Hủy"
      >
        <Form form={form} layout="vertical">
          <Form.Item
            label="Tên sản phẩm"
            name="name"
            rules={[{ required: true, message: 'Nhập tên sản phẩm!' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            label="Danh mục"
            name="category"
            rules={[{ required: true, message: 'Chọn danh mục!' }]}
          >
            <Select>
              {CATEGORY_OPTIONS.map((c) => (
                <Option key={c} value={c}>{c}</Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item
            label="Giá"
            name="price"
            rules={[{ required: true, message: 'Nhập giá!' }, { type: 'number', min: 1, message: 'Giá > 0' }]}
          >
            <InputNumber style={{ width: '100%' }} min={1} step={1000} />
          </Form.Item>
          <Form.Item
            label="Số lượng tồn kho"
            name="quantity"
            rules={[{ required: true, message: 'Nhập số lượng!' }, { type: 'number', min: 0, message: '>= 0' }]}
          >
            <InputNumber style={{ width: '100%' }} min={0} step={1} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ProductManager;
