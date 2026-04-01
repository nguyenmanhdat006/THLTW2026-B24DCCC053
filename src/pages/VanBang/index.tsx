import ColumnChart from '@/components/Chart/ColumnChart';
import React, { useMemo, useState } from 'react';
import {
  Avatar,
  Button,
  Card,
  Col,
  DatePicker,
  Descriptions,
  Form,
  Input,
  Modal,
  Popconfirm,
  Row,
  Select,
  Space,
  Statistic,
  Switch,
  Table,
  Tabs,
  Tag,
  message,
} from 'antd';
import moment, { type Moment } from 'moment';

type TabKey = 'clubs' | 'applications' | 'members' | 'reports';
type ApplicationStatus = 'Pending' | 'Approved' | 'Rejected';
type Gender = 'Nam' | 'Nữ' | 'Khác';
type HistoryAction = 'Approved' | 'Rejected' | 'Transferred';

interface Club {
  id: string;
  avatar: string;
  name: string;
  foundedAt: string;
  descriptionHtml: string;
  chairperson: string;
  isActive: boolean;
  createdAt: string;
}

interface Application {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  gender: Gender;
  address: string;
  talent: string;
  clubId: string;
  reason: string;
  status: ApplicationStatus;
  rejectNote?: string;
  createdAt: string;
  updatedAt: string;
}

interface ApplicationHistory {
  id: string;
  applicationId: string;
  action: HistoryAction;
  admin: string;
  timestamp: string;
  reason?: string;
  fromClubId?: string;
  toClubId?: string;
}

interface PageData {
  clubs: Club[];
  applications: Application[];
  histories: ApplicationHistory[];
}

const STORAGE_KEY = 'club-management-v1';
const ADMIN_NAME = 'Admin hệ thống';

const defaultData: PageData = {
  clubs: [],
  applications: [],
  histories: [],
};

const createId = () => `${Date.now()}-${Math.random().toString(16).slice(2)}`;

const getDataLocal = (): PageData => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultData;
    const parsed = JSON.parse(raw) as PageData;
    return {
      clubs: parsed.clubs || [],
      applications: parsed.applications || [],
      histories: parsed.histories || [],
    };
  } catch {
    return defaultData;
  }
};

const saveDataLocal = (data: PageData) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

const statusColor: Record<ApplicationStatus, string> = {
  Pending: 'gold',
  Approved: 'green',
  Rejected: 'red',
};

const VanBangPage: React.FC = () => {
  const [data, setData] = useState<PageData>(getDataLocal);
  const [activeTab, setActiveTab] = useState<TabKey>('clubs');

  const [clubModalVisible, setClubModalVisible] = useState(false);
  const [editingClub, setEditingClub] = useState<Club | null>(null);

  const [applicationModalVisible, setApplicationModalVisible] = useState(false);
  const [editingApplication, setEditingApplication] = useState<Application | null>(null);
  const [viewingApplication, setViewingApplication] = useState<Application | null>(null);

  const [rejectModalVisible, setRejectModalVisible] = useState(false);
  const [rejectIds, setRejectIds] = useState<string[]>([]);

  const [historyModalVisible, setHistoryModalVisible] = useState(false);
  const [historyTargetId, setHistoryTargetId] = useState<string | undefined>(undefined);

  const [transferModalVisible, setTransferModalVisible] = useState(false);
  const [transferIds, setTransferIds] = useState<string[]>([]);

  const [clubKeyword, setClubKeyword] = useState('');
  const [applicationKeyword, setApplicationKeyword] = useState('');
  const [applicationStatusFilter, setApplicationStatusFilter] = useState<ApplicationStatus | 'ALL'>('ALL');
  const [memberKeyword, setMemberKeyword] = useState('');
  const [memberClubFilter, setMemberClubFilter] = useState<string | undefined>(undefined);

  const [selectedApplicationKeys, setSelectedApplicationKeys] = useState<React.Key[]>([]);
  const [selectedMemberKeys, setSelectedMemberKeys] = useState<React.Key[]>([]);

  const [clubForm] = Form.useForm<{
    avatar: string;
    name: string;
    foundedAt: Moment;
    descriptionHtml: string;
    chairperson: string;
    isActive: boolean;
  }>();

  const [applicationForm] = Form.useForm<{
    fullName: string;
    email: string;
    phone: string;
    gender: Gender;
    address: string;
    talent: string;
    clubId: string;
    reason: string;
    status: ApplicationStatus;
    rejectNote?: string;
  }>();

  const [rejectForm] = Form.useForm<{ reason: string }>();
  const [transferForm] = Form.useForm<{ toClubId: string }>();

  const updateData = (next: PageData) => {
    setData(next);
    saveDataLocal(next);
  };

  const clubsById = useMemo(() => {
    return data.clubs.reduce<Record<string, Club>>((acc, item) => {
      acc[item.id] = item;
      return acc;
    }, {});
  }, [data.clubs]);

  const approvedMembers = useMemo(() => {
    return data.applications.filter((item) => item.status === 'Approved');
  }, [data.applications]);

  const filteredClubs = useMemo(() => {
    const key = clubKeyword.trim().toLowerCase();
    if (!key) return data.clubs;
    return data.clubs.filter(
      (item) =>
        item.name.toLowerCase().includes(key) ||
        item.chairperson.toLowerCase().includes(key) ||
        item.descriptionHtml.toLowerCase().includes(key),
    );
  }, [clubKeyword, data.clubs]);

  const filteredApplications = useMemo(() => {
    const key = applicationKeyword.trim().toLowerCase();
    return data.applications.filter((item) => {
      const byStatus = applicationStatusFilter === 'ALL' || item.status === applicationStatusFilter;
      if (!byStatus) return false;
      if (!key) return true;
      return (
        item.fullName.toLowerCase().includes(key) ||
        item.email.toLowerCase().includes(key) ||
        item.phone.toLowerCase().includes(key) ||
        item.address.toLowerCase().includes(key) ||
        item.talent.toLowerCase().includes(key) ||
        item.reason.toLowerCase().includes(key) ||
        (clubsById[item.clubId]?.name || '').toLowerCase().includes(key)
      );
    });
  }, [applicationKeyword, applicationStatusFilter, data.applications, clubsById]);

  const filteredMembers = useMemo(() => {
    const key = memberKeyword.trim().toLowerCase();
    return approvedMembers.filter((item) => {
      const byClub = !memberClubFilter || item.clubId === memberClubFilter;
      if (!byClub) return false;
      if (!key) return true;
      return (
        item.fullName.toLowerCase().includes(key) ||
        item.email.toLowerCase().includes(key) ||
        item.phone.toLowerCase().includes(key) ||
        (clubsById[item.clubId]?.name || '').toLowerCase().includes(key)
      );
    });
  }, [approvedMembers, memberKeyword, memberClubFilter, clubsById]);

  const reportSummary = useMemo(() => {
    const pending = data.applications.filter((item) => item.status === 'Pending').length;
    const approved = data.applications.filter((item) => item.status === 'Approved').length;
    const rejected = data.applications.filter((item) => item.status === 'Rejected').length;
    return {
      clubs: data.clubs.length,
      pending,
      approved,
      rejected,
    };
  }, [data.applications, data.clubs.length]);

  const reportChartData = useMemo(() => {
    const xAxis = data.clubs.map((club) => club.name);
    const pendingSeries = data.clubs.map(
      (club) => data.applications.filter((item) => item.clubId === club.id && item.status === 'Pending').length,
    );
    const approvedSeries = data.clubs.map(
      (club) => data.applications.filter((item) => item.clubId === club.id && item.status === 'Approved').length,
    );
    const rejectedSeries = data.clubs.map(
      (club) => data.applications.filter((item) => item.clubId === club.id && item.status === 'Rejected').length,
    );
    return {
      xAxis,
      yAxis: [pendingSeries, approvedSeries, rejectedSeries],
    };
  }, [data.applications, data.clubs]);

  const openClubModal = (club?: Club) => {
    setEditingClub(club || null);
    if (club) {
      clubForm.setFieldsValue({
        avatar: club.avatar,
        name: club.name,
        foundedAt: moment(club.foundedAt),
        descriptionHtml: club.descriptionHtml,
        chairperson: club.chairperson,
        isActive: club.isActive,
      });
    } else {
      clubForm.resetFields();
      clubForm.setFieldsValue({ isActive: true, avatar: '' });
    }
    setClubModalVisible(true);
  };

  const submitClub = async () => {
    const values = await clubForm.validateFields();
    const duplicated = data.clubs.find(
      (item) => item.name.trim().toLowerCase() === values.name.trim().toLowerCase() && item.id !== editingClub?.id,
    );
    if (duplicated) {
      message.error('Tên câu lạc bộ đã tồn tại.');
      return;
    }

    if (editingClub) {
      const clubs = data.clubs.map((item) =>
        item.id === editingClub.id
          ? {
              ...item,
              avatar: values.avatar,
              name: values.name.trim(),
              foundedAt: values.foundedAt.toISOString(),
              descriptionHtml: values.descriptionHtml,
              chairperson: values.chairperson.trim(),
              isActive: values.isActive,
            }
          : item,
      );
      updateData({ ...data, clubs });
      message.success('Cập nhật câu lạc bộ thành công');
    } else {
      const newClub: Club = {
        id: createId(),
        avatar: values.avatar,
        name: values.name.trim(),
        foundedAt: values.foundedAt.toISOString(),
        descriptionHtml: values.descriptionHtml,
        chairperson: values.chairperson.trim(),
        isActive: values.isActive,
        createdAt: new Date().toISOString(),
      };
      updateData({ ...data, clubs: [...data.clubs, newClub] });
      message.success('Thêm câu lạc bộ thành công');
    }
    setClubModalVisible(false);
  };

  const deleteClub = (club: Club) => {
    const hasData = data.applications.some((item) => item.clubId === club.id);
    if (hasData) {
      message.error('CLB đã phát sinh đơn đăng ký/thành viên, không thể xóa.');
      return;
    }
    updateData({ ...data, clubs: data.clubs.filter((item) => item.id !== club.id) });
    message.success('Đã xóa câu lạc bộ');
  };

  const openApplicationModal = (application?: Application) => {
    setEditingApplication(application || null);
    if (application) {
      applicationForm.setFieldsValue({
        fullName: application.fullName,
        email: application.email,
        phone: application.phone,
        gender: application.gender,
        address: application.address,
        talent: application.talent,
        clubId: application.clubId,
        reason: application.reason,
        status: application.status,
        rejectNote: application.rejectNote,
      });
    } else {
      applicationForm.resetFields();
      applicationForm.setFieldsValue({ gender: 'Nam', status: 'Pending' });
    }
    setApplicationModalVisible(true);
  };

  const submitApplication = async () => {
    const values = await applicationForm.validateFields();
    if (values.status === 'Rejected' && !values.rejectNote?.trim()) {
      message.error('Vui lòng nhập lý do từ chối khi trạng thái là Rejected.');
      return;
    }
    const duplicated = data.applications.find(
      (item) => item.email.trim().toLowerCase() === values.email.trim().toLowerCase() && item.id !== editingApplication?.id,
    );
    if (duplicated) {
      message.error('Email đã tồn tại trong danh sách đơn đăng ký.');
      return;
    }

    if (editingApplication) {
      const applications = data.applications.map((item) =>
        item.id === editingApplication.id
          ? {
              ...item,
              fullName: values.fullName.trim(),
              email: values.email.trim(),
              phone: values.phone.trim(),
              gender: values.gender,
              address: values.address.trim(),
              talent: values.talent.trim(),
              clubId: values.clubId,
              reason: values.reason.trim(),
              status: values.status,
              rejectNote: values.status === 'Rejected' ? values.rejectNote?.trim() : undefined,
              updatedAt: new Date().toISOString(),
            }
          : item,
      );
      updateData({ ...data, applications });
      message.success('Cập nhật đơn đăng ký thành công');
    } else {
      const now = new Date().toISOString();
      const newApplication: Application = {
        id: createId(),
        fullName: values.fullName.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
        gender: values.gender,
        address: values.address.trim(),
        talent: values.talent.trim(),
        clubId: values.clubId,
        reason: values.reason.trim(),
        status: values.status,
        rejectNote: values.status === 'Rejected' ? values.rejectNote?.trim() : undefined,
        createdAt: now,
        updatedAt: now,
      };
      updateData({ ...data, applications: [...data.applications, newApplication] });
      message.success('Thêm đơn đăng ký thành công');
    }
    setApplicationModalVisible(false);
  };

  const removeApplication = (id: string) => {
    updateData({
      ...data,
      applications: data.applications.filter((item) => item.id !== id),
      histories: data.histories.filter((item) => item.applicationId !== id),
    });
    message.success('Đã xóa đơn đăng ký');
  };

  const approveApplications = (ids: string[]) => {
    const target = new Set(ids);
    const now = new Date().toISOString();
    const changedIds: string[] = [];

    const applications: Application[] = data.applications.map((item): Application => {
      if (!target.has(item.id) || item.status === 'Approved') return item;
      changedIds.push(item.id);
      return {
        ...item,
        status: 'Approved',
        rejectNote: undefined,
        updatedAt: now,
      };
    });

    if (!changedIds.length) {
      message.warning('Không có đơn nào cần duyệt.');
      return;
    }

    const histories: ApplicationHistory[] = changedIds.map((id) => ({
      id: createId(),
      applicationId: id,
      action: 'Approved',
      admin: ADMIN_NAME,
      timestamp: now,
    }));

    updateData({ ...data, applications, histories: [...data.histories, ...histories] });
    setSelectedApplicationKeys([]);
    message.success(`Đã duyệt ${changedIds.length} đơn đăng ký`);
  };

  const openRejectModal = (ids: string[]) => {
    setRejectIds(ids);
    rejectForm.resetFields();
    setRejectModalVisible(true);
  };

  const submitReject = async () => {
    const values = await rejectForm.validateFields();
    const reason = values.reason.trim();
    const target = new Set(rejectIds);
    const now = new Date().toISOString();
    const changedIds: string[] = [];

    const applications: Application[] = data.applications.map((item): Application => {
      if (!target.has(item.id)) return item;
      changedIds.push(item.id);
      return {
        ...item,
        status: 'Rejected',
        rejectNote: reason,
        updatedAt: now,
      };
    });

    if (!changedIds.length) {
      message.warning('Không có đơn nào được chọn để từ chối.');
      return;
    }

    const histories: ApplicationHistory[] = changedIds.map((id) => ({
      id: createId(),
      applicationId: id,
      action: 'Rejected',
      admin: ADMIN_NAME,
      timestamp: now,
      reason,
    }));

    updateData({ ...data, applications, histories: [...data.histories, ...histories] });
    setSelectedApplicationKeys([]);
    setRejectModalVisible(false);
    message.success(`Đã từ chối ${changedIds.length} đơn đăng ký`);
  };

  const openHistoryModal = (applicationId?: string) => {
    setHistoryTargetId(applicationId);
    setHistoryModalVisible(true);
  };

  const filteredHistory = useMemo(() => {
    const rows = historyTargetId
      ? data.histories.filter((item) => item.applicationId === historyTargetId)
      : data.histories;
    return [...rows].sort((a, b) => moment(b.timestamp).valueOf() - moment(a.timestamp).valueOf());
  }, [data.histories, historyTargetId]);

  const openTransferModal = (ids: string[]) => {
    if (!ids.length) {
      message.warning('Vui lòng chọn ít nhất 1 thành viên.');
      return;
    }
    setTransferIds(ids);
    transferForm.resetFields();
    setTransferModalVisible(true);
  };

  const submitTransfer = async () => {
    const values = await transferForm.validateFields();
    const targetClubId = values.toClubId;
    const targetSet = new Set(transferIds);
    const now = new Date().toISOString();
    const moved: { id: string; fromClubId: string }[] = [];

    const applications = data.applications.map((item) => {
      if (!targetSet.has(item.id) || item.status !== 'Approved' || item.clubId === targetClubId) return item;
      moved.push({ id: item.id, fromClubId: item.clubId });
      return {
        ...item,
        clubId: targetClubId,
        updatedAt: now,
      };
    });

    if (!moved.length) {
      message.warning('Không có thành viên nào được chuyển (có thể cùng CLB đích).');
      return;
    }

    const histories: ApplicationHistory[] = moved.map((item) => ({
      id: createId(),
      applicationId: item.id,
      action: 'Transferred',
      admin: ADMIN_NAME,
      timestamp: now,
      fromClubId: item.fromClubId,
      toClubId: targetClubId,
    }));

    updateData({ ...data, applications, histories: [...data.histories, ...histories] });
    setSelectedMemberKeys([]);
    setTransferModalVisible(false);
    message.success(`Đã chuyển ${moved.length} thành viên sang CLB mới`);
  };

  const clubColumns = [
    {
      title: 'Ảnh đại diện',
      dataIndex: 'avatar',
      width: 100,
      render: (value: string, record: Club) => (
        <Avatar src={value || undefined} style={{ background: value ? undefined : '#1677ff' }}>
          {record.name.slice(0, 1).toUpperCase()}
        </Avatar>
      ),
    },
    {
      title: 'Tên câu lạc bộ',
      dataIndex: 'name',
      sorter: (a: Club, b: Club) => a.name.localeCompare(b.name),
    },
    {
      title: 'Ngày thành lập',
      dataIndex: 'foundedAt',
      width: 140,
      sorter: (a: Club, b: Club) => moment(a.foundedAt).valueOf() - moment(b.foundedAt).valueOf(),
      render: (value: string) => moment(value).format('DD/MM/YYYY'),
    },
    {
      title: 'Mô tả (HTML)',
      dataIndex: 'descriptionHtml',
      ellipsis: true,
      render: (value: string) => (
        <div
          style={{ maxHeight: 60, overflow: 'hidden' }}
          dangerouslySetInnerHTML={{ __html: value || '<i>Chưa có mô tả</i>' }}
        />
      ),
    },
    {
      title: 'Chủ nhiệm CLB',
      dataIndex: 'chairperson',
      sorter: (a: Club, b: Club) => a.chairperson.localeCompare(b.chairperson),
    },
    {
      title: 'Hoạt động',
      dataIndex: 'isActive',
      width: 110,
      filters: [
        { text: 'Có', value: true },
        { text: 'Không', value: false },
      ],
      onFilter: (value: boolean | string | number, record: Club) => record.isActive === value,
      render: (value: boolean) => <Tag color={value ? 'green' : 'default'}>{value ? 'Có' : 'Không'}</Tag>,
    },
    {
      title: 'Thao tác',
      width: 260,
      render: (_: unknown, record: Club) => (
        <Space wrap>
          <Button size='small' onClick={() => openClubModal(record)}>
            Chỉnh sửa
          </Button>
          <Popconfirm title='Xóa câu lạc bộ này?' onConfirm={() => deleteClub(record)}>
            <Button size='small' danger>
              Xóa
            </Button>
          </Popconfirm>
          <Button
            size='small'
            type='dashed'
            onClick={() => {
              setMemberClubFilter(record.id);
              setActiveTab('members');
            }}
          >
            Xem thành viên
          </Button>
        </Space>
      ),
    },
  ];

  const applicationColumns = [
    {
      title: 'Họ tên',
      dataIndex: 'fullName',
      sorter: (a: Application, b: Application) => a.fullName.localeCompare(b.fullName),
    },
    {
      title: 'Email',
      dataIndex: 'email',
      width: 200,
    },
    {
      title: 'SĐT',
      dataIndex: 'phone',
      width: 130,
    },
    {
      title: 'Giới tính',
      dataIndex: 'gender',
      width: 100,
    },
    {
      title: 'Địa chỉ',
      dataIndex: 'address',
      ellipsis: true,
    },
    {
      title: 'Sở trường',
      dataIndex: 'talent',
      ellipsis: true,
    },
    {
      title: 'Câu lạc bộ',
      dataIndex: 'clubId',
      width: 180,
      render: (value: string) => clubsById[value]?.name || 'Không xác định',
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      width: 110,
      filters: [
        { text: 'Pending', value: 'Pending' },
        { text: 'Approved', value: 'Approved' },
        { text: 'Rejected', value: 'Rejected' },
      ],
      onFilter: (value: boolean | string | number, record: Application) => record.status === value,
      render: (value: ApplicationStatus) => <Tag color={statusColor[value]}>{value}</Tag>,
    },
    {
      title: 'Ghi chú từ chối',
      dataIndex: 'rejectNote',
      ellipsis: true,
      render: (value: string) => value || '-',
    },
    {
      title: 'Thao tác',
      width: 420,
      render: (_: unknown, record: Application) => (
        <Space wrap>
          <Button size='small' onClick={() => setViewingApplication(record)}>
            Xem chi tiết
          </Button>
          <Button size='small' onClick={() => openApplicationModal(record)}>
            Chỉnh sửa
          </Button>
          <Popconfirm title='Xóa đơn đăng ký này?' onConfirm={() => removeApplication(record.id)}>
            <Button size='small' danger>
              Xóa
            </Button>
          </Popconfirm>
          <Button
            size='small'
            type='primary'
            onClick={() => approveApplications([record.id])}
            disabled={record.status === 'Approved'}
          >
            Duyệt
          </Button>
          <Button size='small' danger onClick={() => openRejectModal([record.id])}>
            Từ chối
          </Button>
          <Button size='small' type='dashed' onClick={() => openHistoryModal(record.id)}>
            Lịch sử
          </Button>
        </Space>
      ),
    },
  ];

  const memberColumns = [
    {
      title: 'Họ tên',
      dataIndex: 'fullName',
      sorter: (a: Application, b: Application) => a.fullName.localeCompare(b.fullName),
    },
    {
      title: 'Email',
      dataIndex: 'email',
      width: 220,
    },
    {
      title: 'SĐT',
      dataIndex: 'phone',
      width: 130,
    },
    {
      title: 'Giới tính',
      dataIndex: 'gender',
      width: 100,
    },
    {
      title: 'Câu lạc bộ hiện tại',
      dataIndex: 'clubId',
      width: 220,
      render: (value: string) => clubsById[value]?.name || 'Không xác định',
    },
    {
      title: 'Ngày duyệt',
      dataIndex: 'updatedAt',
      width: 150,
      render: (value: string) => moment(value).format('DD/MM/YYYY'),
    },
    {
      title: 'Thao tác',
      width: 140,
      render: (_: unknown, record: Application) => (
        <Button size='small' type='dashed' onClick={() => openTransferModal([record.id])}>
          Đổi CLB
        </Button>
      ),
    },
  ];

  const historyColumns = [
    {
      title: 'Thời gian',
      dataIndex: 'timestamp',
      width: 180,
      render: (value: string) => moment(value).format('HH:mm DD/MM/YYYY'),
      sorter: (a: ApplicationHistory, b: ApplicationHistory) =>
        moment(a.timestamp).valueOf() - moment(b.timestamp).valueOf(),
    },
    {
      title: 'Ứng viên',
      dataIndex: 'applicationId',
      render: (value: string) => data.applications.find((item) => item.id === value)?.fullName || 'Đã xóa',
    },
    {
      title: 'Hành động',
      dataIndex: 'action',
      width: 120,
      render: (value: HistoryAction) => {
        const color = value === 'Approved' ? 'green' : value === 'Rejected' ? 'red' : 'blue';
        return <Tag color={color}>{value}</Tag>;
      },
    },
    {
      title: 'Người thao tác',
      dataIndex: 'admin',
      width: 140,
    },
    {
      title: 'Chi tiết',
      render: (_: unknown, record: ApplicationHistory) => {
        if (record.action === 'Rejected') {
          return record.reason || '-';
        }
        if (record.action === 'Transferred') {
          const from = record.fromClubId ? clubsById[record.fromClubId]?.name : '';
          const to = record.toClubId ? clubsById[record.toClubId]?.name : '';
          return `Chuyển từ ${from || 'N/A'} sang ${to || 'N/A'}`;
        }
        return '-';
      },
    },
  ];

  return (
    <Card>
      <Tabs activeKey={activeTab} onChange={(key) => setActiveTab(key as TabKey)}>
        <Tabs.TabPane tab='1. Danh sách câu lạc bộ' key='clubs'>
          <Space style={{ marginBottom: 16 }} wrap>
            <Input.Search
              allowClear
              placeholder='Tìm theo tên CLB, chủ nhiệm, mô tả...'
              onSearch={setClubKeyword}
              onChange={(e) => setClubKeyword(e.target.value)}
              style={{ width: 360 }}
            />
            <Button type='primary' onClick={() => openClubModal()}>
              Thêm câu lạc bộ
            </Button>
          </Space>
          <Table<Club> rowKey='id' columns={clubColumns} dataSource={filteredClubs} scroll={{ x: 1200 }} />
        </Tabs.TabPane>

        <Tabs.TabPane tab='2. Quản lý đơn đăng ký thành viên' key='applications'>
          <Space style={{ marginBottom: 16 }} wrap>
            <Input.Search
              allowClear
              placeholder='Tìm họ tên/email/SĐT/CLB...'
              style={{ width: 340 }}
              onSearch={setApplicationKeyword}
              onChange={(e) => setApplicationKeyword(e.target.value)}
            />
            <Select<ApplicationStatus | 'ALL'>
              style={{ width: 180 }}
              value={applicationStatusFilter}
              onChange={setApplicationStatusFilter}
            >
              <Select.Option value='ALL'>Tất cả trạng thái</Select.Option>
              <Select.Option value='Pending'>Pending</Select.Option>
              <Select.Option value='Approved'>Approved</Select.Option>
              <Select.Option value='Rejected'>Rejected</Select.Option>
            </Select>
            <Button type='primary' onClick={() => openApplicationModal()} disabled={!data.clubs.length}>
              Thêm đơn đăng ký
            </Button>
            <Button type='primary' ghost onClick={() => approveApplications(selectedApplicationKeys as string[])}>
              Duyệt {selectedApplicationKeys.length} đơn đã chọn
            </Button>
            <Button danger onClick={() => openRejectModal(selectedApplicationKeys as string[])}>
              Không duyệt {selectedApplicationKeys.length} đơn đã chọn
            </Button>
            <Button type='dashed' onClick={() => openHistoryModal()}>
              Xem toàn bộ lịch sử
            </Button>
          </Space>

          <Table<Application>
            rowKey='id'
            columns={applicationColumns}
            dataSource={filteredApplications}
            rowSelection={{
              selectedRowKeys: selectedApplicationKeys,
              onChange: setSelectedApplicationKeys,
            }}
            scroll={{ x: 2000 }}
          />
        </Tabs.TabPane>

        <Tabs.TabPane tab='3. Quản lý thành viên CLB' key='members'>
          <Space style={{ marginBottom: 16 }} wrap>
            <Input.Search
              allowClear
              placeholder='Tìm theo họ tên/email/SĐT/CLB'
              style={{ width: 320 }}
              onSearch={setMemberKeyword}
              onChange={(e) => setMemberKeyword(e.target.value)}
            />
            <Select
              allowClear
              placeholder='Lọc theo CLB'
              style={{ width: 240 }}
              value={memberClubFilter}
              onChange={(value) => setMemberClubFilter(value)}
            >
              {data.clubs.map((club) => (
                <Select.Option key={club.id} value={club.id}>
                  {club.name}
                </Select.Option>
              ))}
            </Select>
            <Button type='primary' onClick={() => openTransferModal(selectedMemberKeys as string[])}>
              Chuyển CLB {selectedMemberKeys.length} thành viên đã chọn
            </Button>
            <Button onClick={() => setMemberClubFilter(undefined)}>Bỏ lọc CLB</Button>
          </Space>

          <Table<Application>
            rowKey='id'
            columns={memberColumns}
            dataSource={filteredMembers}
            rowSelection={{
              selectedRowKeys: selectedMemberKeys,
              onChange: setSelectedMemberKeys,
            }}
            scroll={{ x: 1200 }}
          />
        </Tabs.TabPane>

        <Tabs.TabPane tab='4. Báo cáo và thống kê' key='reports'>
          <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
            <Col xs={24} md={12} xl={6}>
              <Card>
                <Statistic title='Tổng số CLB' value={reportSummary.clubs} />
              </Card>
            </Col>
            <Col xs={24} md={12} xl={6}>
              <Card>
                <Statistic title='Đơn Pending' value={reportSummary.pending} />
              </Card>
            </Col>
            <Col xs={24} md={12} xl={6}>
              <Card>
                <Statistic title='Đơn Approved' value={reportSummary.approved} />
              </Card>
            </Col>
            <Col xs={24} md={12} xl={6}>
              <Card>
                <Statistic title='Đơn Rejected' value={reportSummary.rejected} />
              </Card>
            </Col>
          </Row>

          <Card title='Số đơn đăng ký theo từng CLB'>
            {data.clubs.length ? (
              <ColumnChart
                title='Phân bổ trạng thái đơn đăng ký theo CLB'
                xAxis={reportChartData.xAxis}
                yAxis={reportChartData.yAxis}
                yLabel={['Pending', 'Approved', 'Rejected']}
                colors={['#faad14', '#52c41a', '#f5222d']}
                formatY={(val) => `${Math.round(val)}`}
              />
            ) : (
              <div>Chưa có dữ liệu CLB để hiển thị biểu đồ.</div>
            )}
          </Card>
        </Tabs.TabPane>
      </Tabs>

      <Modal
        visible={clubModalVisible}
        title={editingClub ? 'Chỉnh sửa câu lạc bộ' : 'Thêm câu lạc bộ'}
        onCancel={() => setClubModalVisible(false)}
        onOk={submitClub}
        destroyOnClose
      >
        <Form form={clubForm} layout='vertical'>
          <Form.Item label='Ảnh đại diện (URL)' name='avatar'>
            <Input placeholder='https://example.com/club.jpg' />
          </Form.Item>
          <Form.Item label='Tên câu lạc bộ' name='name' rules={[{ required: true, message: 'Vui lòng nhập tên CLB' }]}>
            <Input />
          </Form.Item>
          <Form.Item
            label='Ngày thành lập'
            name='foundedAt'
            rules={[{ required: true, message: 'Vui lòng chọn ngày thành lập' }]}
          >
            <DatePicker style={{ width: '100%' }} format='DD/MM/YYYY' />
          </Form.Item>
          <Form.Item
            label='Mô tả (HTML)'
            name='descriptionHtml'
            rules={[{ required: true, message: 'Vui lòng nhập mô tả' }]}
          >
            <Input.TextArea rows={4} placeholder='<p>CLB hoạt động về ...</p>' />
          </Form.Item>
          <Form.Item
            label='Chủ nhiệm CLB'
            name='chairperson'
            rules={[{ required: true, message: 'Vui lòng nhập chủ nhiệm CLB' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item label='Hoạt động' name='isActive' valuePropName='checked'>
            <Switch checkedChildren='Có' unCheckedChildren='Không' />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        visible={applicationModalVisible}
        title={editingApplication ? 'Chỉnh sửa đơn đăng ký' : 'Thêm đơn đăng ký'}
        onCancel={() => setApplicationModalVisible(false)}
        onOk={submitApplication}
        destroyOnClose
        width={720}
      >
        {!data.clubs.length ? (
          <Tag color='red'>Cần tạo ít nhất 1 CLB trước khi thêm đơn đăng ký.</Tag>
        ) : (
          <Form form={applicationForm} layout='vertical'>
            <Row gutter={12}>
              <Col span={12}>
                <Form.Item label='Họ tên' name='fullName' rules={[{ required: true, message: 'Vui lòng nhập họ tên' }]}>
                  <Input />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label='Email'
                  name='email'
                  rules={[
                    { required: true, message: 'Vui lòng nhập email' },
                    { type: 'email', message: 'Email không hợp lệ' },
                  ]}
                >
                  <Input />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={12}>
              <Col span={12}>
                <Form.Item label='SĐT' name='phone' rules={[{ required: true, message: 'Vui lòng nhập SĐT' }]}>
                  <Input />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item label='Giới tính' name='gender' rules={[{ required: true, message: 'Vui lòng chọn giới tính' }]}>
                  <Select>
                    <Select.Option value='Nam'>Nam</Select.Option>
                    <Select.Option value='Nữ'>Nữ</Select.Option>
                    <Select.Option value='Khác'>Khác</Select.Option>
                  </Select>
                </Form.Item>
              </Col>
            </Row>

            <Form.Item label='Địa chỉ' name='address' rules={[{ required: true, message: 'Vui lòng nhập địa chỉ' }]}>
              <Input />
            </Form.Item>
            <Form.Item label='Sở trường' name='talent' rules={[{ required: true, message: 'Vui lòng nhập sở trường' }]}>
              <Input />
            </Form.Item>

            <Form.Item label='Câu lạc bộ' name='clubId' rules={[{ required: true, message: 'Vui lòng chọn CLB' }]}>
              <Select>
                {data.clubs.map((club) => (
                  <Select.Option key={club.id} value={club.id}>
                    {club.name} {!club.isActive ? '(Ngừng hoạt động)' : ''}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              label='Lý do đăng ký'
              name='reason'
              rules={[{ required: true, message: 'Vui lòng nhập lý do đăng ký' }]}
            >
              <Input.TextArea rows={3} />
            </Form.Item>

            <Row gutter={12}>
              <Col span={12}>
                <Form.Item
                  label='Trạng thái'
                  name='status'
                  rules={[{ required: true, message: 'Vui lòng chọn trạng thái' }]}
                >
                  <Select>
                    <Select.Option value='Pending'>Pending</Select.Option>
                    <Select.Option value='Approved'>Approved</Select.Option>
                    <Select.Option value='Rejected'>Rejected</Select.Option>
                  </Select>
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item noStyle shouldUpdate>
                  {({ getFieldValue }) => {
                    const status = getFieldValue('status') as ApplicationStatus;
                    if (status !== 'Rejected') {
                      return (
                        <Form.Item label='Ghi chú từ chối' name='rejectNote'>
                          <Input disabled placeholder='Chỉ bắt buộc khi Rejected' />
                        </Form.Item>
                      );
                    }
                    return (
                      <Form.Item
                        label='Ghi chú từ chối'
                        name='rejectNote'
                        rules={[{ required: true, message: 'Bắt buộc nhập lý do từ chối' }]}
                      >
                        <Input placeholder='Nhập lý do từ chối' />
                      </Form.Item>
                    );
                  }}
                </Form.Item>
              </Col>
            </Row>
          </Form>
        )}
      </Modal>

      <Modal
        visible={rejectModalVisible}
        title={`Từ chối ${rejectIds.length} đơn đăng ký`}
        onCancel={() => setRejectModalVisible(false)}
        onOk={submitReject}
        okText='Xác nhận từ chối'
        okButtonProps={{ danger: true }}
        destroyOnClose
      >
        <Form form={rejectForm} layout='vertical'>
          <Form.Item
            label='Lý do từ chối'
            name='reason'
            rules={[{ required: true, message: 'Vui lòng nhập lý do từ chối' }]}
          >
            <Input.TextArea rows={4} placeholder='Bắt buộc nhập lý do từ chối...' />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        visible={transferModalVisible}
        title={`Đổi CLB cho ${transferIds.length} thành viên`}
        onCancel={() => setTransferModalVisible(false)}
        onOk={submitTransfer}
        okText='Xác nhận chuyển CLB'
        destroyOnClose
      >
        <Form form={transferForm} layout='vertical'>
          <Form.Item label='Chọn CLB muốn chuyển đến' name='toClubId' rules={[{ required: true, message: 'Vui lòng chọn CLB' }]}>
            <Select placeholder='Chọn câu lạc bộ đích'>
              {data.clubs.map((club) => (
                <Select.Option key={club.id} value={club.id}>
                  {club.name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        visible={historyModalVisible}
        width={920}
        title={historyTargetId ? 'Lịch sử thao tác của đơn đăng ký' : 'Toàn bộ lịch sử thao tác'}
        onCancel={() => setHistoryModalVisible(false)}
        footer={null}
      >
        <Table<ApplicationHistory>
          rowKey='id'
          columns={historyColumns}
          dataSource={filteredHistory}
          pagination={{ pageSize: 8 }}
          scroll={{ x: 860 }}
        />
      </Modal>

      <Modal
        visible={!!viewingApplication}
        title='Chi tiết đơn đăng ký'
        onCancel={() => setViewingApplication(null)}
        footer={null}
      >
        {viewingApplication ? (
          <Descriptions column={1} bordered size='small'>
            <Descriptions.Item label='Họ tên'>{viewingApplication.fullName}</Descriptions.Item>
            <Descriptions.Item label='Email'>{viewingApplication.email}</Descriptions.Item>
            <Descriptions.Item label='SĐT'>{viewingApplication.phone}</Descriptions.Item>
            <Descriptions.Item label='Giới tính'>{viewingApplication.gender}</Descriptions.Item>
            <Descriptions.Item label='Địa chỉ'>{viewingApplication.address}</Descriptions.Item>
            <Descriptions.Item label='Sở trường'>{viewingApplication.talent}</Descriptions.Item>
            <Descriptions.Item label='Câu lạc bộ'>
              {clubsById[viewingApplication.clubId]?.name || 'Không xác định'}
            </Descriptions.Item>
            <Descriptions.Item label='Lý do đăng ký'>{viewingApplication.reason}</Descriptions.Item>
            <Descriptions.Item label='Trạng thái'>
              <Tag color={statusColor[viewingApplication.status]}>{viewingApplication.status}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label='Ghi chú từ chối'>{viewingApplication.rejectNote || '-'}</Descriptions.Item>
          </Descriptions>
        ) : null}
      </Modal>
    </Card>
  );
};

export default VanBangPage;
