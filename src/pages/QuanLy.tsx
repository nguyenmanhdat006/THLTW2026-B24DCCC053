import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Tabs, Card, Statistic, Row, Col, Badge, Progress, Divider, message
} from 'antd';
import { ShoppingOutlined, FileTextOutlined } from '@ant-design/icons';
import ProductManager from './SanPham/ProductManager.tsx';
import OrderManager from './SanPham/OrderManager.tsx';

const { TabPane } = Tabs;

const QuanLy: React.FC = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);

  useEffect(() => {
    const productData = localStorage.getItem('products');
    const orderData = localStorage.getItem('orders');
    setProducts(
      productData
        ? JSON.parse(productData)
        : [
            { id: 1, name: 'Laptop Dell XPS 13', category: 'Laptop', price: 25000000, quantity: 15 },
            { id: 2, name: 'iPhone 15 Pro Max', category: 'Điện thoại', price: 30000000, quantity: 8 },
            { id: 3, name: 'Samsung Galaxy S24', category: 'Điện thoại', price: 22000000, quantity: 20 },
            { id: 4, name: 'iPad Air M2', category: 'Máy tính bảng', price: 18000000, quantity: 5 },
            { id: 5, name: 'MacBook Air M3', category: 'Laptop', price: 28000000, quantity: 12 },
            { id: 6, name: 'AirPods Pro 2', category: 'Phụ kiện', price: 6000000, quantity: 0 },
            { id: 7, name: 'Samsung Galaxy Tab S9', category: 'Máy tính bảng', price: 15000000, quantity: 7 },
            { id: 8, name: 'Logitech MX Master 3', category: 'Phụ kiện', price: 2500000, quantity: 25 },
          ]
    );
    setOrders(
      orderData
        ? JSON.parse(orderData)
        : [
            {
              id: 'DH001',
              customerName: 'Nguyễn Văn A',
              phone: '0912345678',
              address: '123 Nguyễn Huệ, Q1, TP.HCM',
              products: [
                { productId: 1, productName: 'Laptop Dell XPS 13', quantity: 1, price: 25000000 },
              ],
              totalAmount: 25000000,
              status: 'Chờ xử lý',
              createdAt: '2024-01-15',
            },
          ]
    );
  }, []);

  useEffect(() => {
    localStorage.setItem('products', JSON.stringify(products));
  }, [products]);
  useEffect(() => {
    localStorage.setItem('orders', JSON.stringify(orders));
  }, [orders]);

  const totalInventoryValue = useMemo(
    () => products.reduce((sum, p) => sum + p.price * p.quantity, 0),
    [products]
  );
  const totalOrders = orders.length;
  const totalProducts = products.length;
  const totalRevenue = useMemo(
    () =>
      orders
        .filter((o) => o.status === 'Hoàn thành')
        .reduce((sum, o) => sum + o.totalAmount, 0),
    [orders]
  );
  const orderStatusCount = useMemo(() => {
    const result: Record<string, number> = {};
    orders.forEach((o) => {
      result[o.status] = (result[o.status] || 0) + 1;
    });
    return result;
  }, [orders]);

  const handleProductsChange = (list: any[]) => setProducts(list);
  const handleOrdersChange = (list: any[]) => setOrders(list);

  return (
    <div>
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={4}>
          <Card>
            <Statistic title="Tổng sản phẩm" value={totalProducts} prefix={<ShoppingOutlined />} />
          </Card>
        </Col>
        <Col span={4}>
          <Card>
            <Statistic
              title="Tổng tồn kho"
              value={totalInventoryValue}
              prefix={<FileTextOutlined />}
              valueStyle={{ color: '#3f8600' }}
              suffix="₫"
            />
          </Card>
        </Col>
        <Col span={4}>
          <Card>
            <Statistic title="Tổng đơn hàng" value={totalOrders} />
          </Card>
        </Col>
        <Col span={4}>
          <Card>
            <Statistic
              title="Doanh thu"
              value={totalRevenue}
              valueStyle={{ color: '#cf1322' }}
              suffix="₫"
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <div style={{ marginBottom: 8 }}>Số đơn hàng theo trạng thái:</div>
            <Row gutter={8}>
              {['Chờ xử lý', 'Đang giao', 'Hoàn thành', 'Đã hủy'].map((status) => (
                <Col key={status} span={6} style={{ textAlign: 'center' }}>
                  <Badge
                    status={
                      status === 'Hoàn thành'
                        ? 'success'
                        : status === 'Đang giao'
                        ? 'processing'
                        : status === 'Đã hủy'
                        ? 'error'
                        : 'default'
                    }
                    text={status}
                  />
                  <div style={{ fontWeight: 600 }}>{orderStatusCount[status] || 0}</div>
                </Col>
              ))}
            </Row>
          </Card>
        </Col>
      </Row>
      <Card>
        <Tabs defaultActiveKey="1" type="card">
          <TabPane tab="Quản lý Sản phẩm" key="1">
            <ProductManager products={products} setProducts={handleProductsChange} />
          </TabPane>
          <TabPane tab="Quản lý Đơn hàng" key="2">
            <OrderManager
              products={products}
              setProducts={handleProductsChange}
              orders={orders}
              setOrders={handleOrdersChange}
            />
          </TabPane>
        </Tabs>
      </Card>
    </div>
  );
};

export default QuanLy;
