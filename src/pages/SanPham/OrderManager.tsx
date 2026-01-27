import React, { useState, useMemo } from 'react';
import {
  Table, Button, Modal, Form, Input, Select, DatePicker, Tag, Space, message, InputNumber, Divider
} from 'antd';
import moment from 'moment';

const { Option } = Select;
const { RangePicker } = DatePicker;

const ORDER_STATUS = ['Chờ xử lý', 'Đang giao', 'Hoàn thành', 'Đã hủy'];

function getOrderStatusColor(status: string) {
  switch (status) {
    case 'Hoàn thành': return 'green';
    case 'Đang giao': return 'blue';
    case 'Đã hủy': return 'red';
    default: return 'orange';
  }
}

const OrderManager = ({ products, setProducts, orders, setOrders }: any) => {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [dateRange, setDateRange] = useState<any[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [detailOrder, setDetailOrder] = useState<any>(null);
  const [form] = Form.useForm();

  const filtered = useMemo(() => {
    return orders.filter((o: any) => {
      const matchSearch =
        o.customerName.toLowerCase().includes(search.toLowerCase()) ||
        o.id.toLowerCase().includes(search.toLowerCase());
      const matchStatus = !status || o.status === status;
      const matchDate =
        !dateRange.length ||
        (moment(o.createdAt).isSameOrAfter(dateRange[0], 'day') &&
          moment(o.createdAt).isSameOrBefore(dateRange[1], 'day'));
      return matchSearch && matchStatus && matchDate;
    });
  }, [orders, search, status, dateRange]);

  const [sortKey, setSortKey] = useState('');
  const [sortOrder, setSortOrder] = useState<'ascend'|'descend'|undefined>(undefined);
  const sorted = useMemo(() => {
    if (!sortKey) return filtered;
    const arr = [...filtered];
    arr.sort((a, b) => {
      if (sortKey === 'createdAt') {
        return sortOrder === 'ascend'
          ? moment(a.createdAt).valueOf() - moment(b.createdAt).valueOf()
          : moment(b.createdAt).valueOf() - moment(a.createdAt).valueOf();
      }
      if (sortKey === 'totalAmount') {
        return sortOrder === 'ascend' ? a.totalAmount - b.totalAmount : b.totalAmount - a.totalAmount;
      }
      return 0;
    });
    return arr;
  }, [filtered, sortKey, sortOrder]);

  const columns = [
    {
      title: 'Mã đơn hàng',
      dataIndex: 'id',
      sorter: true,
      sortOrder: sortKey === 'id' ? sortOrder : undefined,
    },
    {
      title: 'Tên khách hàng',
      dataIndex: 'customerName',
    },
    {
      title: 'Số sản phẩm',
      render: (r: any) => r.products.length,
      align: 'center',
    },
    {
      title: 'Tổng tiền',
      dataIndex: 'totalAmount',
      align: 'right',
      sorter: true,
      sortOrder: sortKey === 'totalAmount' ? sortOrder : undefined,
      render: (v: number) => v.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' }),
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      render: (v: string) => <Tag color={getOrderStatusColor(v)}>{v}</Tag>,
      filters: ORDER_STATUS.map((s) => ({ text: s, value: s })),
      onFilter: (val: any, record: any) => record.status === val,
      align: 'center',
    },
    {
      title: 'Ngày tạo',
      dataIndex: 'createdAt',
      sorter: true,
      sortOrder: sortKey === 'createdAt' ? sortOrder : undefined,
      render: (v: string) => moment(v).format('YYYY-MM-DD'),
      align: 'center',
    },
    {
      title: 'Thao tác',
      render: (_: any, r: any) => (
        <Space>
          <Select
            value={r.status}
            style={{ width: 120 }}
            onChange={(val) => handleStatusChange(r, val)}
          >
            {ORDER_STATUS.map((s) => (
              <Option key={s} value={s}>{s}</Option>
            ))}
          </Select>
          <Button onClick={() => setDetailOrder(r)}>Chi tiết</Button>
        </Space>
      ),
      align: 'center',
    },
  ];

  const handleTableChange = (_: any, __: any, sorter: any) => {
    if (sorter.order) {
      setSortKey(sorter.field || sorter.columnKey);
      setSortOrder(sorter.order);
    } else {
      setSortKey('');
      setSortOrder('');
    }
  };

  const handleStatusChange = (order: any, newStatus: string) => {
    if (order.status === newStatus) return;
    if (order.status !== 'Hoàn thành' && newStatus === 'Hoàn thành') {
      const newProducts = [...products];
      let enough = true;
      order.products.forEach((item: any) => {
        const idx = newProducts.findIndex((p) => p.id === item.productId);
        if (idx >= 0) {
          if (newProducts[idx].quantity < item.quantity) enough = false;
        }
      });
      if (!enough) {
        message.error('Không đủ tồn kho để hoàn thành đơn hàng!');
        return;
      }
      order.products.forEach((item: any) => {
        const idx = newProducts.findIndex((p) => p.id === item.productId);
        if (idx >= 0) newProducts[idx].quantity -= item.quantity;
      });
      setProducts(newProducts);
    }
    if (order.status === 'Hoàn thành' && newStatus === 'Đã hủy') {
      const newProducts = [...products];
      order.products.forEach((item: any) => {
        const idx = newProducts.findIndex((p) => p.id === item.productId);
        if (idx >= 0) newProducts[idx].quantity += item.quantity;
      });
      setProducts(newProducts);
    }
    setOrders(
      orders.map((o: any) => (o.id === order.id ? { ...o, status: newStatus } : o))
    );
    message.success('Cập nhật trạng thái thành công!');
  };

  const openModal = () => {
    form.resetFields();
    setModalOpen(true);
  };
  const closeModal = () => setModalOpen(false);
  const handleCreate = async () => {
    try {
      const values = await form.validateFields();
      let valid = true;
      values.products.forEach((item: any) => {
        const prod = products.find((p: any) => p.id === item.productId);
        if (!prod || item.quantity > prod.quantity) valid = false;
      });
      if (!valid) {
        message.error('Số lượng đặt vượt quá tồn kho!');
        return;
      }
      const newId = `DH${(orders.length + 1).toString().padStart(3, '0')}`;
      const totalAmount = values.products.reduce(
        (sum: number, item: any) => sum + item.quantity * item.price,
        0
      );
      setOrders([
        ...orders,
        {
          id: newId,
          customerName: values.customerName,
          phone: values.phone,
          address: values.address,
          products: values.products,
          totalAmount,
          status: 'Chờ xử lý',
          createdAt: moment().format('YYYY-MM-DD'),
        },
      ]);
      message.success('Tạo đơn hàng thành công!');
      closeModal();
    } catch {}
  };

  const [selectedProducts, setSelectedProducts] = useState<any[]>([]);
  const handleProductSelect = (ids: number[]) => {
    setSelectedProducts(
      ids.map((id) => {
        const prod = products.find((p: any) => p.id === id);
        return prod ? { ...prod, quantity: 1 } : null;
      }).filter(Boolean)
    );
    form.setFieldsValue({
      products: ids.map((id) => {
        const prod = products.find((p: any) => p.id === id);
        return prod ? { productId: prod.id, productName: prod.name, price: prod.price, quantity: 1 } : null;
      }).filter(Boolean),
    });
  };
  const handleProductQtyChange = (idx: number, qty: number) => {
    const arr = [...selectedProducts];
    arr[idx].quantity = qty;
    setSelectedProducts(arr);
    form.setFieldsValue({
      products: arr.map((item) => ({
        productId: item.id,
        productName: item.name,
        price: item.price,
        quantity: item.quantity,
      })),
    });
  };
  const totalAmount = useMemo(
    () =>
      selectedProducts.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
      ),
    [selectedProducts]
  );

  const closeDetail = () => setDetailOrder(null);

  return (
    <div>
      <Space style={{ marginBottom: 16 }}>
        <Input.Search
          allowClear
          placeholder="Tìm kiếm khách hàng hoặc mã đơn hàng"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <Select
          allowClear
          placeholder="Trạng thái"
          style={{ width: 150 }}
          value={status || undefined}
          onChange={setStatus}
        >
          {ORDER_STATUS.map((s) => (
            <Option key={s} value={s}>{s}</Option>
          ))}
        </Select>
        <RangePicker
          value={dateRange as [any, any]}
          onChange={(v) => setDateRange(v as [any, any])}
          style={{ width: 250 }}
        />
        <Button type="primary" onClick={openModal}>
          Tạo đơn hàng mới
        </Button>
      </Space>
      <Table
        columns={columns}
        dataSource={sorted}
        rowKey="id"
        pagination={{ pageSize: 5 }}
        onChange={handleTableChange}
        bordered
      />
      <Modal
        title="Tạo đơn hàng mới"
        visible={modalOpen}
        onOk={handleCreate}
        onCancel={closeModal}
        okText="Tạo"
        cancelText="Hủy"
        width={700}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            label="Tên khách hàng"
            name="customerName"
            rules={[{ required: true, message: 'Nhập tên khách hàng!' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            label="Số điện thoại"
            name="phone"
            rules={[
              { required: true, message: 'Nhập số điện thoại!' },
              { pattern: /^\d{10,11}$/, message: 'Số điện thoại 10-11 số!' },
            ]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            label="Địa chỉ"
            name="address"
            rules={[{ required: true, message: 'Nhập địa chỉ!' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            label="Sản phẩm"
            name="products"
            rules={[{ required: true, message: 'Chọn sản phẩm!' }]}
          >
            <Select
              mode="multiple"
              placeholder="Chọn sản phẩm"
              onChange={handleProductSelect}
              style={{ width: '100%' }}
              optionLabelProp="label"
            >
              {products.map((p: any) => (
                <Option key={p.id} value={p.id} label={p.name} disabled={p.quantity === 0}>
                  {p.name} ({p.category}) - {p.price.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' })} - Tồn kho: {p.quantity}
                </Option>
              ))}
            </Select>
          </Form.Item>
          {selectedProducts.length > 0 && (
            <div style={{ marginBottom: 8 }}>
              {selectedProducts.map((item, idx) => (
                <div key={item.id} style={{ marginBottom: 4 }}>
                  {item.name}:
                  <InputNumber
                    min={1}
                    max={item.quantity}
                    value={item.quantity}
                    onChange={(v) => handleProductQtyChange(idx, v || 1)}
                    style={{ width: 80, marginLeft: 8, marginRight: 8 }}
                  />
                  x {item.price.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' })}
                </div>
              ))}
              <div style={{ fontWeight: 600, marginTop: 8 }}>
                Tổng tiền: {totalAmount.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' })}
              </div>
            </div>
          )}
        </Form>
      </Modal>
      <Modal
        title="Chi tiết đơn hàng"
        visible={!!detailOrder}
        onCancel={closeDetail}
        footer={null}
        width={600}
      >
        {detailOrder && (
          <div>
            <div><b>Mã đơn hàng:</b> {detailOrder.id}</div>
            <div><b>Khách hàng:</b> {detailOrder.customerName}</div>
            <div><b>SĐT:</b> {detailOrder.phone}</div>
            <div><b>Địa chỉ:</b> {detailOrder.address}</div>
            <div><b>Ngày tạo:</b> {detailOrder.createdAt}</div>
            <div><b>Trạng thái:</b> <Tag color={getOrderStatusColor(detailOrder.status)}>{detailOrder.status}</Tag></div>
            <Divider />
            <div><b>Danh sách sản phẩm:</b></div>
            <Table
              columns={[
                { title: 'Tên sản phẩm', dataIndex: 'productName' },
                { title: 'Số lượng', dataIndex: 'quantity', align: 'center' },
                { title: 'Đơn giá', dataIndex: 'price', align: 'right', render: (v: number) => v.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' }) },
                { title: 'Thành tiền', render: (r: any) => (r.price * r.quantity).toLocaleString('vi-VN', { style: 'currency', currency: 'VND' }), align: 'right' },
              ]}
              dataSource={detailOrder.products}
              rowKey="productId"
              pagination={false}
              size="small"
              bordered
            />
            <div style={{ marginTop: 8, fontWeight: 600 }}>
              Tổng tiền: {detailOrder.totalAmount.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' })}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default OrderManager;
