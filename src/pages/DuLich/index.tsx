import ColumnChart from '@/components/Chart/ColumnChart';
import DonutChart from '@/components/Chart/DonutChart';
import {
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
  StarFilled,
  SwapOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import {
  Alert,
  Button,
  Card,
  Col,
  DatePicker,
  Divider,
  Empty,
  Form,
  Grid,
  Image,
  Input,
  InputNumber,
  Modal,
  Progress,
  Rate,
  Row,
  Select,
  Space,
  Statistic,
  Table,
  Tabs,
  Tag,
  Typography,
  Upload,
  message,
} from 'antd';
import type { UploadChangeParam, UploadFile } from 'antd/lib/upload/interface';
import moment, { type Moment } from 'moment';
import React, { useMemo, useState } from 'react';
import { DEFAULT_BUDGET, DEFAULT_IMAGE } from './constants';
import {
  dinhDangTien,
  doiSangBase64,
  tinhSoPhutDiChuyen,
  tinhTongChiPhi,
  taoId,
  taiTrangThaiDuLich,
  luuTrangThaiDuLich,
} from './helpers';
import './style.css';
import type { BudgetBreakdown, Category, Destination, ItineraryItem, PlanSnapshot, SortKey } from './types';

const DuLichPage: React.FC = () => {
  const screens = Grid.useBreakpoint();
  const isMobile = !screens.md;

  const initial = useMemo(taiTrangThaiDuLich, []);
  const [destinations, setDestinations] = useState<Destination[]>(initial.destinations);
  const [itineraryItems, setItineraryItems] = useState<ItineraryItem[]>(initial.itineraryItems);
  const [planHistory, setPlanHistory] = useState<PlanSnapshot[]>(initial.planHistory);
  const [budgetLimit, setBudgetLimit] = useState<number>(initial.budgetLimit);

  const [activeTab, setActiveTab] = useState('home');
  const [planName, setPlanName] = useState('Lịch trình mùa hè');

  const [categoryFilter, setCategoryFilter] = useState<'ALL' | Category>('ALL');
  const [maxPriceFilter, setMaxPriceFilter] = useState<number>(3000000);
  const [minRatingFilter, setMinRatingFilter] = useState<number>(0);
  const [sortKey, setSortKey] = useState<SortKey>('ratingDesc');

  const [selectedDate, setSelectedDate] = useState<Moment | null>(moment());
  const [selectedDestinationId, setSelectedDestinationId] = useState<string | undefined>(undefined);

  const [destinationModalVisible, setDestinationModalVisible] = useState(false);
  const [editingDestination, setEditingDestination] = useState<Destination | null>(null);

  const [destinationForm] = Form.useForm<Destination>();

  const saveState = (
    nextDestinations: Destination[],
    nextItineraryItems: ItineraryItem[],
    nextPlanHistory: PlanSnapshot[],
    nextBudgetLimit: number,
  ) => {
    luuTrangThaiDuLich({
      destinations: nextDestinations,
      itineraryItems: nextItineraryItems,
      planHistory: nextPlanHistory,
      budgetLimit: nextBudgetLimit,
    });
  };

  const destinationById = useMemo(
    () =>
      destinations.reduce<Record<string, Destination>>((acc, cur) => {
        acc[cur.id] = cur;
        return acc;
      }, {}),
    [destinations],
  );

  const filteredDestinations = useMemo(() => {
    const list = destinations.filter((item) => {
      const byCategory = categoryFilter === 'ALL' || item.category === categoryFilter;
      const byPrice = tinhTongChiPhi(item) <= maxPriceFilter;
      const byRating = item.rating >= minRatingFilter;
      return byCategory && byPrice && byRating;
    });

    const sorted = [...list];
    sorted.sort((a, b) => {
      if (sortKey === 'ratingDesc') return b.rating - a.rating;
      if (sortKey === 'ratingAsc') return a.rating - b.rating;
      if (sortKey === 'priceAsc') return tinhTongChiPhi(a) - tinhTongChiPhi(b);
      return tinhTongChiPhi(b) - tinhTongChiPhi(a);
    });

    return sorted;
  }, [categoryFilter, destinations, maxPriceFilter, minRatingFilter, sortKey]);

  const itineraryByDate = useMemo(() => {
    const map = itineraryItems.reduce<Record<string, ItineraryItem[]>>((acc, item) => {
      if (!acc[item.date]) acc[item.date] = [];
      acc[item.date].push(item);
      return acc;
    }, {});

    return Object.keys(map)
      .sort((a, b) => moment(a, 'YYYY-MM-DD').valueOf() - moment(b, 'YYYY-MM-DD').valueOf())
      .map((date) => ({ date, items: map[date] }));
  }, [itineraryItems]);

  const budgetTotals = useMemo(() => {
    return itineraryItems.reduce<BudgetBreakdown>(
      (acc, item) => {
        const destination = destinationById[item.destinationId];
        if (!destination) return acc;
        acc.food += destination.foodCost;
        acc.lodging += destination.lodgingCost;
        acc.transport += destination.transportCost;
        return acc;
      },
      { food: 0, lodging: 0, transport: 0 },
    );
  }, [destinationById, itineraryItems]);

  const totalBudget = budgetTotals.food + budgetTotals.lodging + budgetTotals.transport;
  const overBudget = totalBudget > budgetLimit;

  const totalTravelMinutes = useMemo(() => {
    let sum = 0;
    itineraryByDate.forEach((day) => {
      day.items.forEach((item, index) => {
        if (index === 0) return;
        const prev = destinationById[day.items[index - 1].destinationId];
        const curr = destinationById[item.destinationId];
        if (!prev || !curr) return;
        sum += tinhSoPhutDiChuyen(prev, curr);
      });
    });
    return sum;
  }, [destinationById, itineraryByDate]);

  const addToItinerary = () => {
    if (!selectedDate || !selectedDestinationId) {
      message.warning('Vui lòng chọn ngày và điểm đến trước khi thêm vào lịch trình.');
      return;
    }

    const nextItems = [
      ...itineraryItems,
      {
        id: taoId(),
        destinationId: selectedDestinationId,
        date: selectedDate.format('YYYY-MM-DD'),
      },
    ];

    setItineraryItems(nextItems);
    saveState(destinations, nextItems, planHistory, budgetLimit);
    message.success('Đã thêm điểm đến vào lịch trình.');
  };

  const removeFromItinerary = (itemId: string) => {
    const nextItems = itineraryItems.filter((item) => item.id !== itemId);
    setItineraryItems(nextItems);
    saveState(destinations, nextItems, planHistory, budgetLimit);
  };

  const moveItem = (date: string, itemId: string, direction: 'up' | 'down') => {
    const indicesInDay = itineraryItems
      .map((item, index) => ({ item, index }))
      .filter((entry) => entry.item.date === date)
      .map((entry) => entry.index);

    const position = indicesInDay.findIndex((index) => itineraryItems[index].id === itemId);
    if (position < 0) return;

    const targetPosition = direction === 'up' ? position - 1 : position + 1;
    if (targetPosition < 0 || targetPosition >= indicesInDay.length) return;

    const fromIndex = indicesInDay[position];
    const toIndex = indicesInDay[targetPosition];

    const nextItems = [...itineraryItems];
    const tmp = nextItems[fromIndex];
    nextItems[fromIndex] = nextItems[toIndex];
    nextItems[toIndex] = tmp;

    setItineraryItems(nextItems);
    saveState(destinations, nextItems, planHistory, budgetLimit);
  };

  const savePlanSnapshot = () => {
    if (!itineraryItems.length) {
      message.warning('Lịch trình hiện tại đang trống.');
      return;
    }

    const snapshot: PlanSnapshot = {
      id: taoId(),
      planName,
      createdAt: moment().toISOString(),
      items: itineraryItems,
      budgetLimit,
      totals: budgetTotals,
      totalCost: totalBudget,
    };

    const nextHistory = [snapshot, ...planHistory];
    setPlanHistory(nextHistory);
    saveState(destinations, itineraryItems, nextHistory, budgetLimit);
    message.success('Đã lưu lịch trình để thống kê theo tháng.');
  };

  const updateBudgetLimit = (nextValue: number) => {
    const nextBudget = Number.isFinite(nextValue) ? nextValue : DEFAULT_BUDGET;
    setBudgetLimit(nextBudget);
    saveState(destinations, itineraryItems, planHistory, nextBudget);
  };

  const openCreateDestinationModal = () => {
    setEditingDestination(null);
    destinationForm.resetFields();
    destinationForm.setFieldsValue({
      image: DEFAULT_IMAGE,
      category: 'Biển',
      rating: 4.5,
      visitHours: 4,
      foodCost: 300000,
      lodgingCost: 700000,
      transportCost: 400000,
    });
    setDestinationModalVisible(true);
  };

  const openEditDestinationModal = (destination: Destination) => {
    setEditingDestination(destination);
    destinationForm.setFieldsValue(destination);
    setDestinationModalVisible(true);
  };

  const onDestinationUpload = async (info: UploadChangeParam<UploadFile>) => {
    const file = info.file.originFileObj;
    if (!file) return;

    try {
      const base64 = await doiSangBase64(file as File);
      destinationForm.setFieldsValue({ image: base64 });
      message.success('Đã tải ảnh lên cho điểm đến.');
    } catch {
      message.error('Không thể đọc file ảnh. Vui lòng thử lại.');
    }
  };

  const submitDestination = async () => {
    try {
      const values = await destinationForm.validateFields();

      const nextDestination: Destination = {
        ...values,
        id: editingDestination?.id || taoId(),
        rating: Number(values.rating),
        visitHours: Number(values.visitHours),
        foodCost: Number(values.foodCost),
        lodgingCost: Number(values.lodgingCost),
        transportCost: Number(values.transportCost),
      };

      const nextDestinations = editingDestination
        ? destinations.map((item) => (item.id === editingDestination.id ? nextDestination : item))
        : [nextDestination, ...destinations];

      setDestinations(nextDestinations);
      saveState(nextDestinations, itineraryItems, planHistory, budgetLimit);
      setDestinationModalVisible(false);
      message.success(editingDestination ? 'Cập nhật điểm đến thành công.' : 'Tạo điểm đến thành công.');
    } catch {
      // Validation by antd
    }
  };

  const removeDestination = (destinationId: string) => {
    const nextDestinations = destinations.filter((item) => item.id !== destinationId);
    const nextItinerary = itineraryItems.filter((item) => item.destinationId !== destinationId);

    setDestinations(nextDestinations);
    setItineraryItems(nextItinerary);
    saveState(nextDestinations, nextItinerary, planHistory, budgetLimit);
    message.success('Đã xóa điểm đến khỏi hệ thống.');
  };

  const statsByMonth = useMemo(() => {
    const map = planHistory.reduce<Record<string, number>>((acc, item) => {
      const key = moment(item.createdAt).format('MM/YYYY');
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});

    const labels = Object.keys(map).sort((a, b) => moment(a, 'MM/YYYY').valueOf() - moment(b, 'MM/YYYY').valueOf());
    return {
      xAxis: labels,
      yAxis: [labels.map((label) => map[label])],
    };
  }, [planHistory]);

  const popularPlaces = useMemo(() => {
    const map = planHistory.reduce<Record<string, number>>((acc, snapshot) => {
      snapshot.items.forEach((item) => {
        acc[item.destinationId] = (acc[item.destinationId] || 0) + 1;
      });
      return acc;
    }, {});

    const sortedIds = Object.keys(map).sort((a, b) => map[b] - map[a]).slice(0, 5);
    return {
      xAxis: sortedIds.map((id) => destinationById[id]?.name || 'Không xác định'),
      yAxis: [sortedIds.map((id) => map[id])],
    };
  }, [destinationById, planHistory]);

  const revenueMetrics = useMemo(() => {
    return planHistory.reduce<BudgetBreakdown>(
      (acc, item) => {
        acc.food += item.totals.food;
        acc.lodging += item.totals.lodging;
        acc.transport += item.totals.transport;
        return acc;
      },
      { food: 0, lodging: 0, transport: 0 },
    );
  }, [planHistory]);

  const totalRevenue = revenueMetrics.food + revenueMetrics.lodging + revenueMetrics.transport;

  const destinationColumns = [
    {
      title: 'Điểm đến',
      dataIndex: 'name',
      key: 'name',
      render: (_: string, record: Destination) => (
        <Space align='start'>
          <Image src={record.image} width={88} height={58} style={{ objectFit: 'cover', borderRadius: 8 }} />
          <Space direction='vertical' size={0}>
            <Typography.Text strong>{record.name}</Typography.Text>
            <Typography.Text type='secondary'>{record.location}</Typography.Text>
          </Space>
        </Space>
      ),
    },
    {
      title: 'Loại hình',
      dataIndex: 'category',
      key: 'category',
      render: (value: Category) => <Tag color='blue'>{value}</Tag>,
    },
    {
      title: 'Rating',
      dataIndex: 'rating',
      key: 'rating',
      render: (value: number) => (
        <Space size={4}>
          <StarFilled className='travel-star' />
          <Typography.Text>{value.toFixed(1)}</Typography.Text>
        </Space>
      ),
    },
    {
      title: 'Tổng chi phí',
      key: 'cost',
      render: (_: string, record: Destination) => dinhDangTien(tinhTongChiPhi(record)),
    },
    {
      title: 'Thao tác',
      key: 'actions',
      render: (_: string, record: Destination) => (
        <Space>
          <Button size='small' icon={<EditOutlined />} onClick={() => openEditDestinationModal(record)}>
            Sửa
          </Button>
          <Button
            danger
            size='small'
            icon={<DeleteOutlined />}
            onClick={() => removeDestination(record.id)}
            disabled={destinations.length <= 1}
          >
            Xóa
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div className='travel-page'>
      <Card className='travel-header' bordered={false}>
        <Row gutter={[16, 16]} align='middle' justify='space-between'>
          <Col xs={24} lg={14}>
            <Typography.Title level={isMobile ? 4 : 2} className='travel-title'>
              Quản lý du lịch
            </Typography.Title>
            <Typography.Paragraph className='travel-subtitle'>
              Khám phá địa điểm, xây lịch trình thông minh, theo dõi ngân sách và quản trị điểm đến trên một màn hình.
            </Typography.Paragraph>
          </Col>
          <Col xs={24} lg={10}>
            <Row gutter={[12, 12]}>
              <Col xs={12} sm={8}>
                <Card size='small'>
                  <Statistic title='Điểm đến' value={destinations.length} />
                </Card>
              </Col>
              <Col xs={12} sm={8}>
                <Card size='small'>
                  <Statistic title='Mục lịch trình' value={itineraryItems.length} />
                </Card>
              </Col>
              <Col xs={24} sm={8}>
                <Card size='small'>
                  <Statistic title='Ngân sách hiện tại' value={dinhDangTien(totalBudget)} />
                </Card>
              </Col>
            </Row>
          </Col>
        </Row>
      </Card>

      <Card bordered={false}>
        <Tabs activeKey={activeTab} onChange={setActiveTab}>
          <Tabs.TabPane tab='1. Trang chủ - Khám phá' key='home'>
            <Row gutter={[12, 12]} className='travel-filter-row'>
              <Col xs={24} md={8} lg={6}>
                <Select
                  value={categoryFilter}
                  style={{ width: '100%' }}
                  onChange={(value) => setCategoryFilter(value)}
                  options={[
                    { value: 'ALL', label: 'Tất cả loại hình' },
                    { value: 'Biển', label: 'Biển' },
                    { value: 'Núi', label: 'Núi' },
                    { value: 'Thành phố', label: 'Thành phố' },
                  ]}
                />
              </Col>
              <Col xs={24} md={8} lg={6}>
                <InputNumber
                  style={{ width: '100%' }}
                  min={200000}
                  max={5000000}
                  step={100000}
                  value={maxPriceFilter}
                  onChange={(value) => setMaxPriceFilter(Number(value) || 5000000)}
                  formatter={(value) => dinhDangTien(Number(value || 0))}
                  parser={(value) => Number((value || '').replace(/\D/g, ''))}
                  placeholder='Chi phí tối đa'
                />
              </Col>
              <Col xs={24} md={8} lg={6}>
                <Select
                  value={minRatingFilter}
                  style={{ width: '100%' }}
                  onChange={(value) => setMinRatingFilter(value)}
                  options={[
                    { value: 0, label: 'Mọi mức đánh giá' },
                    { value: 4, label: 'Từ 4.0 sao' },
                    { value: 4.5, label: 'Từ 4.5 sao' },
                    { value: 4.8, label: 'Từ 4.8 sao' },
                  ]}
                />
              </Col>
              <Col xs={24} md={24} lg={6}>
                <Select
                  value={sortKey}
                  style={{ width: '100%' }}
                  onChange={(value) => setSortKey(value)}
                  options={[
                    { value: 'ratingDesc', label: 'Rating cao đến thấp' },
                    { value: 'ratingAsc', label: 'Rating thấp đến cao' },
                    { value: 'priceAsc', label: 'Giá thấp đến cao' },
                    { value: 'priceDesc', label: 'Giá cao đến thấp' },
                  ]}
                />
              </Col>
            </Row>

            <Row gutter={[16, 16]}>
              {filteredDestinations.length ? (
                filteredDestinations.map((destination) => (
                  <Col xs={24} sm={12} xl={8} key={destination.id}>
                    <Card
                      hoverable
                      cover={<Image src={destination.image} preview={false} height={210} style={{ objectFit: 'cover' }} />}
                      actions={[
                        <Button
                          key='add'
                          type='link'
                          icon={<PlusOutlined />}
                          onClick={() => {
                            setSelectedDestinationId(destination.id);
                            setActiveTab('planner');
                          }}
                        >
                          Chọn cho lịch trình
                        </Button>,
                      ]}
                    >
                      <Space direction='vertical' style={{ width: '100%' }}>
                        <Space align='center' style={{ justifyContent: 'space-between', width: '100%' }}>
                          <Typography.Title level={5} style={{ marginBottom: 0 }}>
                            {destination.name}
                          </Typography.Title>
                          <Tag color='geekblue'>{destination.category}</Tag>
                        </Space>
                        <Typography.Text type='secondary'>{destination.location}</Typography.Text>
                        <Rate disabled allowHalf value={destination.rating} style={{ fontSize: 14 }} />
                        <Typography.Paragraph ellipsis={{ rows: 2 }} style={{ marginBottom: 0 }}>
                          {destination.description}
                        </Typography.Paragraph>
                        <Typography.Text strong>{dinhDangTien(tinhTongChiPhi(destination))}</Typography.Text>
                      </Space>
                    </Card>
                  </Col>
                ))
              ) : (
                <Col span={24}>
                  <Empty description='Không có điểm đến phù hợp bộ lọc.' />
                </Col>
              )}
            </Row>
          </Tabs.TabPane>

          <Tabs.TabPane tab='2. Tạo lịch trình du lịch' key='planner'>
            <Row gutter={[16, 16]}>
              <Col xs={24} xl={8}>
                <Card title='Thêm điểm đến theo ngày'>
                  <Space direction='vertical' style={{ width: '100%' }} size='middle'>
                    <Input value={planName} onChange={(e) => setPlanName(e.target.value)} placeholder='Tên lịch trình' />
                    <DatePicker
                      value={selectedDate}
                      style={{ width: '100%' }}
                      onChange={(value) => setSelectedDate(value)}
                    />
                    <Select
                      value={selectedDestinationId}
                      style={{ width: '100%' }}
                      placeholder='Chọn điểm đến'
                      onChange={(value) => setSelectedDestinationId(value)}
                      options={destinations.map((item) => ({
                        label: `${item.name} (${item.location})`,
                        value: item.id,
                      }))}
                      showSearch
                      optionFilterProp='label'
                    />
                    <Button type='primary' block icon={<PlusOutlined />} onClick={addToItinerary}>
                      Thêm vào lịch trình
                    </Button>
                    <Button block onClick={savePlanSnapshot}>
                      Lưu lịch trình theo tháng
                    </Button>
                    <Divider style={{ margin: '10px 0' }} />
                    <Statistic
                      title='Tổng thời gian di chuyển dự kiến'
                      value={`${Math.floor(totalTravelMinutes / 60)}h ${totalTravelMinutes % 60}m`}
                    />
                  </Space>
                </Card>
              </Col>

              <Col xs={24} xl={16}>
                <Card title='Lịch trình theo ngày'>
                  {!itineraryByDate.length ? (
                    <Empty description='Chưa có điểm đến nào trong lịch trình.' />
                  ) : (
                    itineraryByDate.map((day) => (
                      <Card
                        key={day.date}
                        className='travel-day-card'
                        type='inner'
                        title={`Ngày ${moment(day.date, 'YYYY-MM-DD').format('DD/MM/YYYY')}`}
                      >
                        <Space direction='vertical' style={{ width: '100%' }} size='middle'>
                          {day.items.map((item, index) => {
                            const destination = destinationById[item.destinationId];
                            if (!destination) return null;

                            const prevDestination =
                              index > 0 ? destinationById[day.items[index - 1].destinationId] : undefined;
                            const travelMinutes = prevDestination ? tinhSoPhutDiChuyen(prevDestination, destination) : 0;

                            return (
                              <Card key={item.id} size='small' className='travel-itinerary-item'>
                                <Row align='middle' gutter={[12, 12]}>
                                  <Col xs={24} md={12}>
                                    <Space direction='vertical' size={2}>
                                      <Typography.Text strong>
                                        {index + 1}. {destination.name}
                                      </Typography.Text>
                                      <Typography.Text type='secondary'>{destination.location}</Typography.Text>
                                      <Typography.Text>
                                        Chi phí dự kiến: {dinhDangTien(tinhTongChiPhi(destination))}
                                      </Typography.Text>
                                    </Space>
                                  </Col>
                                  <Col xs={24} md={12}>
                                    <Space wrap>
                                      <Button
                                        icon={<SwapOutlined rotate={270} />}
                                        disabled={index === 0}
                                        onClick={() => moveItem(day.date, item.id, 'up')}
                                      >
                                        Lên
                                      </Button>
                                      <Button
                                        icon={<SwapOutlined rotate={90} />}
                                        disabled={index === day.items.length - 1}
                                        onClick={() => moveItem(day.date, item.id, 'down')}
                                      >
                                        Xuống
                                      </Button>
                                      <Button danger icon={<DeleteOutlined />} onClick={() => removeFromItinerary(item.id)}>
                                        Xóa
                                      </Button>
                                    </Space>
                                    {travelMinutes > 0 && (
                                      <Typography.Text type='secondary' className='travel-moving-time'>
                                        Di chuyển từ điểm trước: ~{travelMinutes} phút
                                      </Typography.Text>
                                    )}
                                  </Col>
                                </Row>
                              </Card>
                            );
                          })}
                        </Space>
                      </Card>
                    ))
                  )}
                </Card>
              </Col>
            </Row>
          </Tabs.TabPane>

          <Tabs.TabPane tab='3. Quản lý ngân sách' key='budget'>
            <Row gutter={[16, 16]}>
              <Col xs={24} xl={9}>
                <Card title='Thiết lập ngân sách'>
                  <Space direction='vertical' style={{ width: '100%' }} size='middle'>
                    <InputNumber
                      value={budgetLimit}
                      min={1000000}
                      max={50000000}
                      step={500000}
                      onChange={(value) => updateBudgetLimit(Number(value) || DEFAULT_BUDGET)}
                      style={{ width: '100%' }}
                      formatter={(value) => dinhDangTien(Number(value || 0))}
                      parser={(value) => Number((value || '').replace(/\D/g, ''))}
                    />
                    <Progress
                      percent={budgetLimit > 0 ? Math.min(Math.round((totalBudget / budgetLimit) * 100), 100) : 0}
                      status={overBudget ? 'exception' : 'active'}
                    />
                    {overBudget ? (
                      <Alert
                        type='error'
                        showIcon
                        message='Cảnh báo vượt ngân sách'
                        description={`Ngân sách hiện tại vượt ${dinhDangTien(totalBudget - budgetLimit)} so với giới hạn.`}
                      />
                    ) : (
                      <Alert
                        type='success'
                        showIcon
                        message='Ngân sách đang trong giới hạn'
                        description={`Bạn còn ${dinhDangTien(budgetLimit - totalBudget)} để tối ưu hành trình.`}
                      />
                    )}
                  </Space>
                </Card>
              </Col>

              <Col xs={24} xl={15}>
                <Card title='Phân bổ chi phí theo hạng mục'>
                  <Row gutter={[16, 16]}>
                    <Col xs={24} lg={12}>
                      <DonutChart
                        xAxis={['Ăn uống', 'Lưu trú', 'Di chuyển']}
                        yAxis={[[budgetTotals.food, budgetTotals.lodging, budgetTotals.transport]]}
                        yLabel={['Chi phí']}
                        showTotal
                        formatY={dinhDangTien}
                        colors={['#13c2c2', '#faad14', '#1677ff']}
                        height={320}
                      />
                    </Col>
                    <Col xs={24} lg={12}>
                      <Space direction='vertical' size='middle' style={{ width: '100%' }}>
                        <Card size='small'>
                          <Statistic title='Ăn uống' value={dinhDangTien(budgetTotals.food)} />
                        </Card>
                        <Card size='small'>
                          <Statistic title='Lưu trú' value={dinhDangTien(budgetTotals.lodging)} />
                        </Card>
                        <Card size='small'>
                          <Statistic title='Di chuyển' value={dinhDangTien(budgetTotals.transport)} />
                        </Card>
                        <Card size='small'>
                          <Statistic title='Tổng chi phí' value={dinhDangTien(totalBudget)} />
                        </Card>
                      </Space>
                    </Col>
                  </Row>
                </Card>
              </Col>
            </Row>
          </Tabs.TabPane>

          <Tabs.TabPane tab='4. Trang quản trị (Admin)' key='admin'>
            <Space direction='vertical' size='large' style={{ width: '100%' }}>
              <Card
                title='Quản lý điểm đến'
                extra={
                  <Button type='primary' icon={<PlusOutlined />} onClick={openCreateDestinationModal}>
                    Thêm điểm đến
                  </Button>
                }
              >
                <Table
                  rowKey='id'
                  columns={destinationColumns}
                  dataSource={destinations}
                  pagination={{ pageSize: 5 }}
                  scroll={isMobile ? { x: 980 } : undefined}
                />
              </Card>

              <Row gutter={[16, 16]}>
                <Col xs={24} xl={12}>
                  <Card title='Số lượt lịch trình theo tháng'>
                    <ColumnChart
                      xAxis={statsByMonth.xAxis}
                      yAxis={statsByMonth.yAxis}
                      yLabel={['Lượt tạo']}
                      formatY={(val) => `${val}`}
                      height={320}
                      colors={['#1677ff']}
                    />
                  </Card>
                </Col>
                <Col xs={24} xl={12}>
                  <Card title='Địa điểm phổ biến'>
                    <ColumnChart
                      xAxis={popularPlaces.xAxis}
                      yAxis={popularPlaces.yAxis}
                      yLabel={['Lượt chọn']}
                      formatY={(val) => `${val}`}
                      height={320}
                      colors={['#52c41a']}
                    />
                  </Card>
                </Col>
                <Col xs={24} xl={9}>
                  <Card>
                    <Statistic title='Số tiền thu về (ước tính)' value={dinhDangTien(totalRevenue)} />
                  </Card>
                </Col>
                <Col xs={24} xl={15}>
                  <Card title='Doanh thu theo hạng mục'>
                    <DonutChart
                      xAxis={['Ăn uống', 'Lưu trú', 'Di chuyển']}
                      yAxis={[[revenueMetrics.food, revenueMetrics.lodging, revenueMetrics.transport]]}
                      yLabel={['Doanh thu']}
                      showTotal
                      formatY={dinhDangTien}
                      colors={['#13c2c2', '#faad14', '#1677ff']}
                      height={300}
                    />
                  </Card>
                </Col>
              </Row>
            </Space>
          </Tabs.TabPane>
        </Tabs>
      </Card>

      <Modal
        title={editingDestination ? 'Sửa điểm đến' : 'Thêm điểm đến'}
        visible={destinationModalVisible}
        onCancel={() => setDestinationModalVisible(false)}
        onOk={submitDestination}
        width={isMobile ? '95%' : 840}
        okText={editingDestination ? 'Cập nhật' : 'Tạo mới'}
      >
        <Form form={destinationForm} layout='vertical'>
          <Row gutter={12}>
            <Col xs={24} md={12}>
              <Form.Item name='name' label='Tên điểm đến' rules={[{ required: true, message: 'Vui lòng nhập tên.' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name='location' label='Địa điểm' rules={[{ required: true, message: 'Vui lòng nhập địa điểm.' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name='category' label='Loại hình' rules={[{ required: true, message: 'Vui lòng chọn loại hình.' }]}>
                <Select
                  options={[
                    { value: 'Biển', label: 'Biển' },
                    { value: 'Núi', label: 'Núi' },
                    { value: 'Thành phố', label: 'Thành phố' },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name='rating' label='Rating' rules={[{ required: true, message: 'Vui lòng nhập rating.' }]}>
                <InputNumber min={1} max={5} step={0.1} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col xs={24}>
              <Form.Item name='description' label='Mô tả' rules={[{ required: true, message: 'Vui lòng nhập mô tả.' }]}>
                <Input.TextArea rows={3} />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item
                name='visitHours'
                label='Thời gian tham quan (giờ)'
                rules={[{ required: true, message: 'Vui lòng nhập thời gian.' }]}
              >
                <InputNumber min={1} max={48} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item
                name='foodCost'
                label='Chi ăn uống'
                rules={[{ required: true, message: 'Vui lòng nhập chi phí ăn uống.' }]}
              >
                <InputNumber min={0} step={50000} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item
                name='lodgingCost'
                label='Chi lưu trú'
                rules={[{ required: true, message: 'Vui lòng nhập chi phí lưu trú.' }]}
              >
                <InputNumber min={0} step={50000} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item
                name='transportCost'
                label='Chi di chuyển'
                rules={[{ required: true, message: 'Vui lòng nhập chi phí di chuyển.' }]}
              >
                <InputNumber min={0} step={50000} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col xs={24} md={16}>
              <Form.Item name='image' label='Ảnh điểm đến' rules={[{ required: true, message: 'Vui lòng nhập hoặc upload ảnh.' }]}>
                <Input placeholder='Dán URL ảnh hoặc upload bên dưới' />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item label='Upload ảnh'>
                <Upload
                  maxCount={1}
                  showUploadList={false}
                  beforeUpload={() => false}
                  onChange={onDestinationUpload}
                  accept='image/*'
                >
                  <Button icon={<UploadOutlined />}>Chọn ảnh</Button>
                </Upload>
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
    </div>
  );
};

export default DuLichPage;
