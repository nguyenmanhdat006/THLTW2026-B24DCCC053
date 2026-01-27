import React, { useState } from 'react';
import { 
  Table, 
  Button, 
  Modal, 
  Form, 
  Input, 
  InputNumber, 
  message, 
  Popconfirm,
  Space,
  Card
} from 'antd';
import { PlusOutlined, DeleteOutlined, SearchOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import QuanLy from '../QuanLy';

const { Search } = Input;

interface Product {
  id: number;
  name: string;
  price: number;
  quantity: number;
}

const SanPham: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([
    { id: 1, name: 'Laptop Dell XPS 13', price: 25000000, quantity: 10 },
    { id: 2, name: 'iPhone 15 Pro Max', price: 30000000, quantity: 15 },
    { id: 3, name: 'Samsung Galaxy S24', price: 22000000, quantity: 20 },
    { id: 4, name: 'iPad Air M2', price: 18000000, quantity: 12 },
    { id: 5, name: 'MacBook Air M3', price: 28000000, quantity: 8 },
  ]);

  const [searchText, setSearchText] = useState<string>('');
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [form] = Form.useForm();

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(searchText.toLowerCase())
  );

  const showModal = () => {
    setIsModalOpen(true);
  };

  const handleCancel = () => {
    setIsModalOpen(false);
    form.resetFields();
  };

  const handleAddProduct = async () => {
    try {
      const values = await form.validateFields();
      const newProduct: Product = {
        id: Math.max(...products.map((p) => p.id), 0) + 1,
        name: values.name,
        price: values.price,
        quantity: values.quantity,
      };
      setProducts([...products, newProduct]);
      message.success('Thêm sản phẩm thành công!');
      setIsModalOpen(false);
      form.resetFields();
    } catch (error) {
      console.error('Validation failed:', error);
    }
  };

  const handleDeleteProduct = (id: number) => {
    setProducts(products.filter((product) => product.id !== id));
    message.success('Xóa sản phẩm thành công!');
  };

  const columns: ColumnsType<Product> = [
    {
      title: 'STT',
      key: 'stt',
      align: 'center',
      width: 80,
      render: (_, __, index) => index + 1,
    },
    {
      title: 'Tên sản phẩm',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Giá',
      dataIndex: 'price',
      key: 'price',
      align: 'right',
      render: (price: number) =>
        new Intl.NumberFormat('vi-VN', {
          style: 'currency',
          currency: 'VND',
        }).format(price),
    },
    {
      title: 'Số lượng',
      dataIndex: 'quantity',
      key: 'quantity',
      align: 'center',
    },
    {
      title: 'Thao tác',
      key: 'action',
      align: 'center',
      width: 120,
      render: (_, record) => (
        <Popconfirm
          title="Bạn có chắc chắn muốn xóa sản phẩm này?"
          onConfirm={() => handleDeleteProduct(record.id)}
          okText="Xóa"
          cancelText="Hủy"
        >
          <Button type="primary" danger icon={<DeleteOutlined />}>
            Xóa
          </Button>
        </Popconfirm>
      ),
    },
  ];

  return (
    <Card title="Quản lý Sản phẩm">
      <Space direction="vertical" style={{ width: '100%' }} size="large">
        <Space style={{ width: '100%', justifyContent: 'space-between' }}>
          <Search
            placeholder="Tìm kiếm sản phẩm theo tên..."
            allowClear
            enterButton={<SearchOutlined />}
            size="large"
            style={{ width: 400 }}
            onChange={(e) => setSearchText(e.target.value)}
            value={searchText}
          />
          <Button
            type="primary"
            icon={<PlusOutlined />}
            size="large"
            onClick={showModal}
          >
            Thêm sản phẩm
          </Button>
        </Space>

        <Table
          columns={columns}
          dataSource={filteredProducts}
          rowKey="id"
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `Tổng số: ${total} sản phẩm`,
          }}
          bordered
        />

        <Modal
          title="Thêm sản phẩm mới"
          visible={isModalOpen}
          onOk={handleAddProduct}
          onCancel={handleCancel}
          okText="Thêm"
          cancelText="Hủy"
          width={600}
        >
          <Form
            form={form}
            layout="vertical"
            autoComplete="off"
          >
            <Form.Item
              label="Tên sản phẩm"
              name="name"
              rules={[
                { required: true, message: 'Vui lòng nhập tên sản phẩm!' },
                { whitespace: true, message: 'Tên sản phẩm không được để trống!' },
              ]}
            >
              <Input placeholder="Nhập tên sản phẩm" size="large" />
            </Form.Item>

            <Form.Item
              label="Giá"
              name="price"
              rules={[
                { required: true, message: 'Vui lòng nhập giá sản phẩm!' },
                { type: 'number', min: 1, message: 'Giá phải là số dương!' },
              ]}
            >
              <InputNumber
                placeholder="Nhập giá sản phẩm"
                size="large"
                style={{ width: '100%' }}
                formatter={(value) =>
                  `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
                }
                parser={(value) => value!.replace(/\$\s?|(,*)/g, '')}
                addonAfter="VND"
              />
            </Form.Item>

            <Form.Item
              label="Số lượng"
              name="quantity"
              rules={[
                { required: true, message: 'Vui lòng nhập số lượng!' },
                { type: 'number', min: 1, message: 'Số lượng phải là số nguyên dương!' },
              ]}
            >
              <InputNumber
                placeholder="Nhập số lượng"
                size="large"
                style={{ width: '100%' }}
                min={1}
                precision={0}
              />
            </Form.Item>
          </Form>
        </Modal>
      </Space>
    </Card>
  );
};

export default QuanLy;
