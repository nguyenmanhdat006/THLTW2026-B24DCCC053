import React, { useEffect, useMemo, useState } from 'react';
import {
  Button,
  Card,
  Form,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Select,
  Space,
  Table,
  Tabs,
  Tag,
  Typography,
  message,
} from 'antd';

const { Title, Text } = Typography;
const { TabPane } = Tabs;

const WEEK_DAY_OPTIONS = [
  { value: 0, label: 'Chủ nhật' },
  { value: 1, label: 'Thứ 2' },
  { value: 2, label: 'Thứ 3' },
  { value: 3, label: 'Thứ 4' },
  { value: 4, label: 'Thứ 5' },
  { value: 5, label: 'Thứ 6' },
  { value: 6, label: 'Thứ 7' },
] as const;

const APPOINTMENT_STATUS = ['Chờ duyệt', 'Xác nhận', 'Hoàn thành', 'Đã hủy'] as const;
type AppointmentStatus = typeof APPOINTMENT_STATUS[number];

interface Staff {
  id: number;
  name: string;
  dailyLimit: number;
  workDays: number[];
  workStart: string;
  workEnd: string;
}

interface ServiceItem {
  id: number;
  name: string;
  price: number;
  durationMinutes: number;
}

interface Appointment {
  id: number;
  customerName: string;
  customerPhone: string;
  date: string;
  startTime: string;
  staffId: number;
  serviceId: number;
  status: AppointmentStatus;
  createdAt: string;
}

interface Review {
  id: number;
  appointmentId: number;
  staffId: number;
  serviceId: number;
  rating: number;
  comment: string;
  reply?: string;
  createdAt: string;
}

const STORAGE_STAFFS_KEY = 'th03_booking_staffs';
const STORAGE_SERVICES_KEY = 'th03_booking_services';
const STORAGE_APPOINTMENTS_KEY = 'th03_booking_appointments';
const STORAGE_REVIEWS_KEY = 'th03_booking_reviews';
const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;
const PHONE_REGEX = /^(0|\+84)(3|5|7|8|9)\d{8}$/;
const STATUS_TRANSITIONS: Record<AppointmentStatus, AppointmentStatus[]> = {
  'Chờ duyệt': ['Xác nhận', 'Đã hủy'],
  'Xác nhận': ['Hoàn thành', 'Đã hủy'],
  'Hoàn thành': ['Hoàn thành'],
  'Đã hủy': ['Đã hủy'],
};

const readStorage = <T,>(key: string, defaultValue: T): T => {
  if (typeof window === 'undefined') {
    return defaultValue;
  }

  const raw = window.localStorage.getItem(key);
  if (!raw) {
    return defaultValue;
  }

  try {
    return JSON.parse(raw) as T;
  } catch (error) {
    return defaultValue;
  }
};

const timeToMinutes = (value: string): number => {
  const [hour = '0', minute = '0'] = value.split(':');
  return Number(hour) * 60 + Number(minute);
};

const getWeekdayByDate = (dateValue: string): number => {
  return new Date(`${dateValue}T00:00:00`).getDay();
};

const isValidTime = (value: string): boolean => TIME_REGEX.test(value);

const getTodayDateValue = (): string => {
  return new Date().toISOString().slice(0, 10);
};

const ServiceBooking: React.FC = () => {
  const [staffForm] = Form.useForm();
  const [serviceForm] = Form.useForm();
  const [appointmentForm] = Form.useForm();
  const [appointmentEditForm] = Form.useForm();
  const [reviewForm] = Form.useForm();

  const [staffs, setStaffs] = useState<Staff[]>(() =>
    readStorage(STORAGE_STAFFS_KEY, [
      {
        id: 1,
        name: 'Nguyễn Minh An',
        dailyLimit: 6,
        workDays: [1, 2, 3, 4, 5],
        workStart: '09:00',
        workEnd: '17:00',
      },
      {
        id: 2,
        name: 'Trần Hương Ly',
        dailyLimit: 5,
        workDays: [2, 3, 4, 5, 6],
        workStart: '10:00',
        workEnd: '18:00',
      },
    ])
  );

  const [services, setServices] = useState<ServiceItem[]>(() =>
    readStorage(STORAGE_SERVICES_KEY, [
      { id: 1, name: 'Cắt tóc nam', price: 120000, durationMinutes: 45 },
      { id: 2, name: 'Chăm sóc da cơ bản', price: 350000, durationMinutes: 60 },
      { id: 3, name: 'Khám tổng quát', price: 500000, durationMinutes: 30 },
    ])
  );

  const [appointments, setAppointments] = useState<Appointment[]>(() => readStorage(STORAGE_APPOINTMENTS_KEY, []));
  const [reviews, setReviews] = useState<Review[]>(() => readStorage(STORAGE_REVIEWS_KEY, []));

  const [editingStaffId, setEditingStaffId] = useState<number | null>(null);
  const [editingServiceId, setEditingServiceId] = useState<number | null>(null);

  const [replyModalReviewId, setReplyModalReviewId] = useState<number | null>(null);
  const [replyText, setReplyText] = useState('');
  const [editingAppointmentId, setEditingAppointmentId] = useState<number | null>(null);

  const [appointmentKeyword, setAppointmentKeyword] = useState('');
  const [filterAppointmentStatus, setFilterAppointmentStatus] = useState<AppointmentStatus | undefined>();
  const [filterAppointmentStaffId, setFilterAppointmentStaffId] = useState<number | undefined>();
  const [filterAppointmentDate, setFilterAppointmentDate] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_STAFFS_KEY, JSON.stringify(staffs));
    }
  }, [staffs]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_SERVICES_KEY, JSON.stringify(services));
    }
  }, [services]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_APPOINTMENTS_KEY, JSON.stringify(appointments));
    }
  }, [appointments]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_REVIEWS_KEY, JSON.stringify(reviews));
    }
  }, [reviews]);

  const getStaffName = (staffId: number) => {
    return staffs.find((item) => item.id === staffId)?.name ?? '-';
  };

  const getServiceName = (serviceId: number) => {
    return services.find((item) => item.id === serviceId)?.name ?? '-';
  };

  const getServiceById = (serviceId: number) => {
    return services.find((item) => item.id === serviceId);
  };

  const getStaffById = (staffId: number) => {
    return staffs.find((item) => item.id === staffId);
  };

  const hasAppointmentReview = (appointmentId: number) => {
    return reviews.some((item) => item.appointmentId === appointmentId);
  };

  const canTransitionStatus = (
    currentStatus: AppointmentStatus,
    nextStatus: AppointmentStatus,
    hasReview: boolean
  ): boolean => {
    if (hasReview) {
      return nextStatus === 'Hoàn thành';
    }

    return STATUS_TRANSITIONS[currentStatus].includes(nextStatus);
  };

  const formatCurrency = (value: number) => {
    return value.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' });
  };

  const filteredAppointments = useMemo(() => {
    const keyword = appointmentKeyword.trim().toLowerCase();

    return appointments.filter((item) => {
      if (filterAppointmentStatus && item.status !== filterAppointmentStatus) {
        return false;
      }

      if (filterAppointmentStaffId && item.staffId !== filterAppointmentStaffId) {
        return false;
      }

      if (filterAppointmentDate && item.date !== filterAppointmentDate) {
        return false;
      }

      if (!keyword) {
        return true;
      }

      const serviceName = getServiceName(item.serviceId).toLowerCase();
      const staffName = getStaffName(item.staffId).toLowerCase();

      return (
        item.customerName.toLowerCase().includes(keyword) ||
        item.customerPhone.toLowerCase().includes(keyword) ||
        serviceName.includes(keyword) ||
        staffName.includes(keyword)
      );
    });
  }, [
    appointmentKeyword,
    appointments,
    filterAppointmentDate,
    filterAppointmentStaffId,
    filterAppointmentStatus,
    staffs,
    services,
  ]);

  const validateAppointment = (payload: {
    date: string;
    startTime: string;
    staffId: number;
    serviceId: number;
    appointmentId?: number;
  }) => {
    const staff = getStaffById(payload.staffId);
    const service = getServiceById(payload.serviceId);

    if (!staff || !service) {
      message.error('Nhân viên hoặc dịch vụ không hợp lệ.');
      return false;
    }

    const weekday = getWeekdayByDate(payload.date);
    if (!staff.workDays.includes(weekday)) {
      message.error('Nhân viên không làm việc vào ngày đã chọn.');
      return false;
    }

    const start = timeToMinutes(payload.startTime);
    const end = start + service.durationMinutes;
    const workStart = timeToMinutes(staff.workStart);
    const workEnd = timeToMinutes(staff.workEnd);

    if (start < workStart || end > workEnd) {
      message.error('Thời gian đặt lịch nằm ngoài ca làm việc của nhân viên.');
      return false;
    }

    const sameDayAppointments = appointments.filter(
      (item) =>
        item.staffId === payload.staffId &&
        item.date === payload.date &&
        item.status !== 'Đã hủy' &&
        item.id !== payload.appointmentId
    );

    if (sameDayAppointments.length >= staff.dailyLimit) {
      message.error('Nhân viên đã đạt giới hạn khách trong ngày.');
      return false;
    }

    const isOverlap = sameDayAppointments.some((item) => {
      const bookedService = getServiceById(item.serviceId);
      if (!bookedService) {
        return false;
      }

      const bookedStart = timeToMinutes(item.startTime);
      const bookedEnd = bookedStart + bookedService.durationMinutes;

      return start < bookedEnd && end > bookedStart;
    });

    if (isOverlap) {
      message.error('Lịch hẹn bị trùng với lịch đã có của nhân viên.');
      return false;
    }

    return true;
  };

  const submitStaff = async () => {
    const values = await staffForm.validateFields();
    const name = String(values.name).trim();

    if (!isValidTime(values.workStart) || !isValidTime(values.workEnd)) {
      message.error('Giờ làm việc phải đúng định dạng HH:mm.');
      return;
    }

    if (timeToMinutes(values.workStart) >= timeToMinutes(values.workEnd)) {
      message.error('Giờ kết thúc phải lớn hơn giờ bắt đầu.');
      return;
    }

    const existed = staffs.some(
      (item) => item.name.toLowerCase() === name.toLowerCase() && item.id !== editingStaffId
    );

    if (existed) {
      message.error('Tên nhân viên đã tồn tại.');
      return;
    }

    if (editingStaffId) {
      setStaffs((prev) =>
        prev.map((item) =>
          item.id === editingStaffId
            ? {
                ...item,
                name,
                dailyLimit: Number(values.dailyLimit),
                workDays: values.workDays,
                workStart: values.workStart,
                workEnd: values.workEnd,
              }
            : item
        )
      );
      message.success('Đã cập nhật nhân viên.');
      setEditingStaffId(null);
      staffForm.resetFields();
      return;
    }

    setStaffs((prev) => [
      ...prev,
      {
        id: Date.now(),
        name,
        dailyLimit: Number(values.dailyLimit),
        workDays: values.workDays,
        workStart: values.workStart,
        workEnd: values.workEnd,
      },
    ]);

    staffForm.resetFields();
    message.success('Đã thêm nhân viên.');
  };

  const startEditStaff = (record: Staff) => {
    setEditingStaffId(record.id);
    staffForm.setFieldsValue(record);
  };

  const cancelEditStaff = () => {
    setEditingStaffId(null);
    staffForm.resetFields();
  };

  const deleteStaff = (staffId: number) => {
    const inAppointments = appointments.some((item) => item.staffId === staffId);
    if (inAppointments) {
      message.error('Không thể xóa nhân viên đã có lịch hẹn.');
      return;
    }

    setStaffs((prev) => prev.filter((item) => item.id !== staffId));
    if (editingStaffId === staffId) {
      cancelEditStaff();
    }
    message.success('Đã xóa nhân viên.');
  };

  const submitService = async () => {
    const values = await serviceForm.validateFields();
    const name = String(values.name).trim();
    const existed = services.some(
      (item) => item.name.toLowerCase() === name.toLowerCase() && item.id !== editingServiceId
    );

    if (existed) {
      message.error('Dịch vụ đã tồn tại.');
      return;
    }

    if (editingServiceId) {
      setServices((prev) =>
        prev.map((item) =>
          item.id === editingServiceId
            ? {
                ...item,
                name,
                price: Number(values.price),
                durationMinutes: Number(values.durationMinutes),
              }
            : item
        )
      );
      message.success('Đã cập nhật dịch vụ.');
      setEditingServiceId(null);
      serviceForm.resetFields();
      return;
    }

    setServices((prev) => [
      ...prev,
      {
        id: Date.now(),
        name,
        price: Number(values.price),
        durationMinutes: Number(values.durationMinutes),
      },
    ]);

    serviceForm.resetFields();
    message.success('Đã thêm dịch vụ.');
  };

  const startEditService = (record: ServiceItem) => {
    setEditingServiceId(record.id);
    serviceForm.setFieldsValue(record);
  };

  const cancelEditService = () => {
    setEditingServiceId(null);
    serviceForm.resetFields();
  };

  const deleteService = (serviceId: number) => {
    const inAppointments = appointments.some((item) => item.serviceId === serviceId);
    if (inAppointments) {
      message.error('Không thể xóa dịch vụ đã có lịch hẹn.');
      return;
    }

    setServices((prev) => prev.filter((item) => item.id !== serviceId));
    if (editingServiceId === serviceId) {
      cancelEditService();
    }
    message.success('Đã xóa dịch vụ.');
  };

  const createAppointment = async () => {
    const values = await appointmentForm.validateFields();

    if (!isValidTime(values.startTime)) {
      message.error('Giờ bắt đầu phải đúng định dạng HH:mm.');
      return;
    }

    const customerName = String(values.customerName).trim();
    const customerPhone = String(values.customerPhone).trim();
    const date = String(values.date);

    if (customerName.length < 2) {
      message.error('Tên khách hàng phải có ít nhất 2 ký tự.');
      return;
    }

    if (!PHONE_REGEX.test(customerPhone)) {
      message.error('Số điện thoại không hợp lệ (định dạng Việt Nam).');
      return;
    }

    if (date < getTodayDateValue()) {
      message.error('Không thể đặt lịch cho ngày đã qua.');
      return;
    }

    const payload = {
      date,
      startTime: values.startTime,
      staffId: Number(values.staffId),
      serviceId: Number(values.serviceId),
    };

    if (!validateAppointment(payload)) {
      return;
    }

    setAppointments((prev) => [
      {
        id: Date.now(),
        customerName,
        customerPhone,
        ...payload,
        status: 'Chờ duyệt',
        createdAt: new Date().toLocaleString('vi-VN'),
      },
      ...prev,
    ]);

    appointmentForm.resetFields();
    message.success('Đặt lịch thành công.');
  };

  const updateAppointmentStatus = (appointmentId: number, status: AppointmentStatus) => {
    const appointment = appointments.find((item) => item.id === appointmentId);

    if (!appointment) {
      return;
    }

    const hasReview = hasAppointmentReview(appointmentId);

    if (!canTransitionStatus(appointment.status, status, hasReview)) {
      message.error('Không thể chuyển trạng thái theo luồng hiện tại của lịch hẹn.');
      return;
    }

    if (hasReview && status !== 'Hoàn thành') {
      message.error('Lịch hẹn đã có đánh giá chỉ có thể giữ trạng thái Hoàn thành.');
      return;
    }

    setAppointments((prev) => prev.map((item) => (item.id === appointmentId ? { ...item, status } : item)));
    message.success('Đã cập nhật trạng thái lịch hẹn.');
  };

  const startEditAppointment = (record: Appointment) => {
    if (record.status === 'Hoàn thành' || hasAppointmentReview(record.id)) {
      message.error('Không thể chỉnh sửa lịch hẹn đã hoàn thành hoặc đã có đánh giá.');
      return;
    }

    setEditingAppointmentId(record.id);
    appointmentEditForm.setFieldsValue({
      customerName: record.customerName,
      customerPhone: record.customerPhone,
      date: record.date,
      startTime: record.startTime,
      staffId: record.staffId,
      serviceId: record.serviceId,
    });
  };

  const saveEditedAppointment = async () => {
    if (!editingAppointmentId) {
      return;
    }

    const values = await appointmentEditForm.validateFields();

    if (!isValidTime(values.startTime)) {
      message.error('Giờ bắt đầu phải đúng định dạng HH:mm.');
      return;
    }

    const customerName = String(values.customerName).trim();
    const customerPhone = String(values.customerPhone).trim();
    const date = String(values.date);

    if (customerName.length < 2) {
      message.error('Tên khách hàng phải có ít nhất 2 ký tự.');
      return;
    }

    if (!PHONE_REGEX.test(customerPhone)) {
      message.error('Số điện thoại không hợp lệ (định dạng Việt Nam).');
      return;
    }

    if (date < getTodayDateValue()) {
      message.error('Không thể cập nhật lịch cho ngày đã qua.');
      return;
    }

    const editingAppointment = appointments.find((item) => item.id === editingAppointmentId);
    if (!editingAppointment) {
      message.error('Không tìm thấy lịch hẹn cần chỉnh sửa.');
      return;
    }

    if (editingAppointment.status === 'Hoàn thành' || hasAppointmentReview(editingAppointmentId)) {
      message.error('Không thể chỉnh sửa lịch hẹn đã hoàn thành hoặc đã có đánh giá.');
      return;
    }

    const payload = {
      date,
      startTime: values.startTime,
      staffId: Number(values.staffId),
      serviceId: Number(values.serviceId),
      appointmentId: editingAppointmentId,
    };

    if (!validateAppointment(payload)) {
      return;
    }

    setAppointments((prev) =>
      prev.map((item) =>
        item.id === editingAppointmentId
          ? {
              ...item,
              customerName,
              customerPhone,
              date: payload.date,
              startTime: payload.startTime,
              staffId: payload.staffId,
              serviceId: payload.serviceId,
            }
          : item
      )
    );

    setEditingAppointmentId(null);
    appointmentEditForm.resetFields();
    message.success('Đã cập nhật lịch hẹn.');
  };

  const deleteAppointment = (appointmentId: number) => {
    const appointment = appointments.find((item) => item.id === appointmentId);
    if (!appointment) {
      return;
    }

    if (appointment.status === 'Hoàn thành' || hasAppointmentReview(appointmentId)) {
      message.error('Không thể xóa lịch hẹn đã hoàn thành hoặc đã có đánh giá.');
      return;
    }

    setAppointments((prev) => prev.filter((item) => item.id !== appointmentId));
    setReviews((prev) => prev.filter((item) => item.appointmentId !== appointmentId));
    message.success('Đã xóa lịch hẹn.');
  };

  const completedWithoutReview = useMemo(() => {
    const reviewedAppointmentIds = new Set(reviews.map((item) => item.appointmentId));

    return appointments.filter(
      (item) => item.status === 'Hoàn thành' && !reviewedAppointmentIds.has(item.id)
    );
  }, [appointments, reviews]);

  const submitReview = async () => {
    const values = await reviewForm.validateFields();
    const appointmentId = Number(values.appointmentId);
    const appointment = appointments.find((item) => item.id === appointmentId);

    if (!appointment || appointment.status !== 'Hoàn thành') {
      message.error('Chỉ được đánh giá lịch hẹn đã hoàn thành.');
      return;
    }

    const existed = reviews.some((item) => item.appointmentId === appointmentId);
    if (existed) {
      message.error('Lịch hẹn này đã được đánh giá.');
      return;
    }

    const comment = String(values.comment).trim();
    if (comment.length < 5) {
      message.error('Nhận xét cần có ít nhất 5 ký tự.');
      return;
    }

    setReviews((prev) => [
      {
        id: Date.now(),
        appointmentId,
        staffId: appointment.staffId,
        serviceId: appointment.serviceId,
        rating: Number(values.rating),
        comment,
        createdAt: new Date().toLocaleString('vi-VN'),
      },
      ...prev,
    ]);

    reviewForm.resetFields();
    message.success('Đã gửi đánh giá.');
  };

  const startReplyReview = (review: Review) => {
    setReplyModalReviewId(review.id);
    setReplyText(review.reply ?? '');
  };

  const saveReplyReview = () => {
    if (!replyModalReviewId) {
      return;
    }

    if (!replyText.trim()) {
      message.error('Nội dung phản hồi không được để trống.');
      return;
    }

    setReviews((prev) =>
      prev.map((item) =>
        item.id === replyModalReviewId
          ? {
              ...item,
              reply: replyText.trim(),
            }
          : item
      )
    );

    message.success('Đã lưu phản hồi.');
    setReplyModalReviewId(null);
    setReplyText('');
  };

  const averageRatingByStaff = useMemo(() => {
    return staffs.map((staff) => {
      const staffReviews = reviews.filter((item) => item.staffId === staff.id);
      const average =
        staffReviews.length === 0
          ? 0
          : staffReviews.reduce((sum, item) => sum + item.rating, 0) / staffReviews.length;

      return {
        staffId: staff.id,
        staffName: staff.name,
        reviewCount: staffReviews.length,
        averageRating: Number(average.toFixed(2)),
      };
    });
  }, [reviews, staffs]);

  const appointmentStatsByDate = useMemo(() => {
    const map: Record<string, number> = {};

    appointments
      .filter((item) => item.status !== 'Đã hủy')
      .forEach((item) => {
        map[item.date] = (map[item.date] ?? 0) + 1;
      });

    return Object.keys(map)
      .sort()
      .map((date) => ({ date, total: map[date] }));
  }, [appointments]);

  const appointmentStatsByMonth = useMemo(() => {
    const map: Record<string, number> = {};

    appointments
      .filter((item) => item.status !== 'Đã hủy')
      .forEach((item) => {
        const month = item.date.slice(0, 7);
        map[month] = (map[month] ?? 0) + 1;
      });

    return Object.keys(map)
      .sort()
      .map((month) => ({ month, total: map[month] }));
  }, [appointments]);

  const revenueByService = useMemo(() => {
    const map: Record<number, { totalAppointments: number; revenue: number }> = {};

    appointments
      .filter((item) => item.status === 'Hoàn thành')
      .forEach((item) => {
        const service = getServiceById(item.serviceId);
        if (!service) {
          return;
        }

        if (!map[item.serviceId]) {
          map[item.serviceId] = { totalAppointments: 0, revenue: 0 };
        }

        map[item.serviceId].totalAppointments += 1;
        map[item.serviceId].revenue += service.price;
      });

    return services.map((service) => {
      const row = map[service.id] ?? { totalAppointments: 0, revenue: 0 };
      return {
        serviceId: service.id,
        serviceName: service.name,
        totalAppointments: row.totalAppointments,
        revenue: row.revenue,
      };
    });
  }, [appointments, services]);

  const revenueByStaff = useMemo(() => {
    const map: Record<number, { totalAppointments: number; revenue: number }> = {};

    appointments
      .filter((item) => item.status === 'Hoàn thành')
      .forEach((item) => {
        const service = getServiceById(item.serviceId);
        if (!service) {
          return;
        }

        if (!map[item.staffId]) {
          map[item.staffId] = { totalAppointments: 0, revenue: 0 };
        }

        map[item.staffId].totalAppointments += 1;
        map[item.staffId].revenue += service.price;
      });

    return staffs.map((staff) => {
      const row = map[staff.id] ?? { totalAppointments: 0, revenue: 0 };
      return {
        staffId: staff.id,
        staffName: staff.name,
        totalAppointments: row.totalAppointments,
        revenue: row.revenue,
      };
    });
  }, [appointments, staffs, services]);

  return (
    <Card>
      <Space direction='vertical' style={{ width: '100%' }} size='large'>
        <div>
          <Title level={3} style={{ marginBottom: 8 }}>
            Bài toán đặt lịch dịch vụ và quản lý lịch hẹn
          </Title>
          <Text type='secondary'>
            Quản lý nhân viên, dịch vụ, lịch hẹn, đánh giá và thống kê doanh thu theo nhân viên/dịch vụ.
          </Text>
        </div>

        <Tabs defaultActiveKey='1'>
          <TabPane tab='1. Nhân viên' key='1'>
            <Space direction='vertical' style={{ width: '100%' }} size='middle'>
              <Card size='small' title='Thêm / sửa nhân viên'>
                <Form form={staffForm} layout='vertical'>
                  <Space wrap>
                    <Form.Item label='Tên nhân viên' name='name' rules={[{ required: true, message: 'Nhập tên nhân viên.' }]}>
                      <Input style={{ width: 240 }} placeholder='Ví dụ: Nguyễn Văn A' />
                    </Form.Item>
                    <Form.Item
                      label='Giới hạn khách/ngày'
                      name='dailyLimit'
                      rules={[{ required: true, message: 'Nhập giới hạn khách mỗi ngày.' }]}
                    >
                      <InputNumber min={1} max={50} style={{ width: 180 }} />
                    </Form.Item>
                    <Form.Item
                      label='Ngày làm việc'
                      name='workDays'
                      rules={[{ required: true, message: 'Chọn ít nhất 1 ngày làm việc.' }]}
                    >
                      <Select mode='multiple' style={{ width: 260 }} placeholder='Chọn ngày làm việc'>
                        {WEEK_DAY_OPTIONS.map((item) => (
                          <Select.Option key={item.value} value={item.value}>
                            {item.label}
                          </Select.Option>
                        ))}
                      </Select>
                    </Form.Item>
                    <Form.Item
                      label='Bắt đầu ca'
                      name='workStart'
                      rules={[{ required: true, message: 'Nhập giờ bắt đầu.' }]}
                    >
                      <Input style={{ width: 130 }} placeholder='09:00' />
                    </Form.Item>
                    <Form.Item
                      label='Kết thúc ca'
                      name='workEnd'
                      rules={[{ required: true, message: 'Nhập giờ kết thúc.' }]}
                    >
                      <Input style={{ width: 130 }} placeholder='17:00' />
                    </Form.Item>
                  </Space>

                  <Space>
                    <Button type='primary' onClick={submitStaff}>
                      {editingStaffId ? 'Cập nhật nhân viên' : 'Thêm nhân viên'}
                    </Button>
                    {editingStaffId && <Button onClick={cancelEditStaff}>Hủy sửa</Button>}
                  </Space>
                </Form>
              </Card>

              <Table<Staff>
                rowKey='id'
                dataSource={staffs}
                pagination={false}
                columns={[
                  { title: 'Nhân viên', dataIndex: 'name', key: 'name' },
                  { title: 'Giới hạn/ngày', dataIndex: 'dailyLimit', key: 'dailyLimit', width: 140, align: 'center' },
                  {
                    title: 'Lịch làm việc',
                    key: 'schedule',
                    render: (_, record) => {
                      const labels = WEEK_DAY_OPTIONS.filter((item) => record.workDays.includes(item.value)).map(
                        (item) => item.label
                      );
                      return `${labels.join(', ')} | ${record.workStart} - ${record.workEnd}`;
                    },
                  },
                  {
                    title: 'Thao tác',
                    key: 'action',
                    width: 170,
                    align: 'center',
                    render: (_, record) => (
                      <Space>
                        <Button size='small' onClick={() => startEditStaff(record)}>
                          Sửa
                        </Button>
                        <Popconfirm
                          title='Xóa nhân viên này?'
                          onConfirm={() => deleteStaff(record.id)}
                          okText='Xóa'
                          cancelText='Hủy'
                        >
                          <Button danger size='small'>
                            Xóa
                          </Button>
                        </Popconfirm>
                      </Space>
                    ),
                  },
                ]}
              />
            </Space>
          </TabPane>

          <TabPane tab='2. Dịch vụ' key='2'>
            <Space direction='vertical' style={{ width: '100%' }} size='middle'>
              <Card size='small' title='Thêm / sửa dịch vụ'>
                <Form form={serviceForm} layout='inline'>
                  <Form.Item label='Tên dịch vụ' name='name' rules={[{ required: true, message: 'Nhập tên dịch vụ.' }]}>
                    <Input placeholder='Ví dụ: Cắt tóc nữ' style={{ width: 260 }} />
                  </Form.Item>
                  <Form.Item label='Giá (VND)' name='price' rules={[{ required: true, message: 'Nhập giá dịch vụ.' }]}>
                    <InputNumber min={1000} style={{ width: 180 }} />
                  </Form.Item>
                  <Form.Item
                    label='Thời gian (phút)'
                    name='durationMinutes'
                    rules={[{ required: true, message: 'Nhập thời gian thực hiện.' }]}
                  >
                    <InputNumber min={5} max={600} style={{ width: 180 }} />
                  </Form.Item>
                  <Form.Item>
                    <Button type='primary' onClick={submitService}>
                      {editingServiceId ? 'Cập nhật' : 'Thêm dịch vụ'}
                    </Button>
                  </Form.Item>
                  {editingServiceId && (
                    <Form.Item>
                      <Button onClick={cancelEditService}>Hủy sửa</Button>
                    </Form.Item>
                  )}
                </Form>
              </Card>

              <Table<ServiceItem>
                rowKey='id'
                dataSource={services}
                pagination={false}
                columns={[
                  { title: 'Dịch vụ', dataIndex: 'name', key: 'name' },
                  {
                    title: 'Giá',
                    dataIndex: 'price',
                    key: 'price',
                    width: 170,
                    render: (value: number) => formatCurrency(value),
                  },
                  { title: 'Thời lượng', dataIndex: 'durationMinutes', key: 'durationMinutes', width: 130, align: 'center' },
                  {
                    title: 'Thao tác',
                    key: 'action',
                    width: 170,
                    align: 'center',
                    render: (_, record) => (
                      <Space>
                        <Button size='small' onClick={() => startEditService(record)}>
                          Sửa
                        </Button>
                        <Popconfirm
                          title='Xóa dịch vụ này?'
                          onConfirm={() => deleteService(record.id)}
                          okText='Xóa'
                          cancelText='Hủy'
                        >
                          <Button danger size='small'>
                            Xóa
                          </Button>
                        </Popconfirm>
                      </Space>
                    ),
                  },
                ]}
              />
            </Space>
          </TabPane>

          <TabPane tab='3. Lịch hẹn' key='3'>
            <Space direction='vertical' style={{ width: '100%' }} size='middle'>
              <Card size='small' title='Đặt lịch hẹn'>
                <Form form={appointmentForm} layout='vertical'>
                  <Space wrap>
                    <Form.Item
                      label='Tên khách hàng'
                      name='customerName'
                      rules={[{ required: true, message: 'Nhập tên khách hàng.' }]}
                    >
                      <Input style={{ width: 220 }} placeholder='Nguyễn Thị B' />
                    </Form.Item>
                    <Form.Item
                      label='Số điện thoại'
                      name='customerPhone'
                      rules={[
                        { required: true, message: 'Nhập số điện thoại.' },
                        { pattern: PHONE_REGEX, message: 'Số điện thoại không hợp lệ.' },
                      ]}
                    >
                      <Input style={{ width: 160 }} placeholder='09xxxxxxxx' />
                    </Form.Item>
                    <Form.Item label='Ngày hẹn' name='date' rules={[{ required: true, message: 'Chọn ngày hẹn.' }]}>
                      <Input style={{ width: 160 }} type='date' min={getTodayDateValue()} />
                    </Form.Item>
                    <Form.Item label='Giờ bắt đầu' name='startTime' rules={[{ required: true, message: 'Chọn giờ bắt đầu.' }]}>
                      <Input style={{ width: 130 }} type='time' />
                    </Form.Item>
                    <Form.Item label='Nhân viên' name='staffId' rules={[{ required: true, message: 'Chọn nhân viên.' }]}>
                      <Select style={{ width: 220 }} placeholder='Chọn nhân viên'>
                        {staffs.map((item) => (
                          <Select.Option key={item.id} value={item.id}>
                            {item.name}
                          </Select.Option>
                        ))}
                      </Select>
                    </Form.Item>
                    <Form.Item label='Dịch vụ' name='serviceId' rules={[{ required: true, message: 'Chọn dịch vụ.' }]}>
                      <Select style={{ width: 240 }} placeholder='Chọn dịch vụ'>
                        {services.map((item) => (
                          <Select.Option key={item.id} value={item.id}>
                            {item.name} ({item.durationMinutes} phút)
                          </Select.Option>
                        ))}
                      </Select>
                    </Form.Item>
                  </Space>

                  <Button type='primary' onClick={createAppointment}>
                    Đặt lịch
                  </Button>
                </Form>
              </Card>

              <Card size='small' title='Lọc danh sách lịch hẹn'>
                <Space wrap>
                  <Input
                    allowClear
                    placeholder='Tìm tên khách, SĐT, dịch vụ, nhân viên'
                    value={appointmentKeyword}
                    onChange={(e) => setAppointmentKeyword(e.target.value)}
                    style={{ width: 320 }}
                  />
                  <Select
                    allowClear
                    style={{ width: 180 }}
                    placeholder='Trạng thái'
                    value={filterAppointmentStatus}
                    onChange={(value) => setFilterAppointmentStatus(value)}
                  >
                    {APPOINTMENT_STATUS.map((status) => (
                      <Select.Option key={status} value={status}>
                        {status}
                      </Select.Option>
                    ))}
                  </Select>
                  <Select
                    allowClear
                    style={{ width: 220 }}
                    placeholder='Nhân viên'
                    value={filterAppointmentStaffId}
                    onChange={(value) => setFilterAppointmentStaffId(value)}
                  >
                    {staffs.map((item) => (
                      <Select.Option key={item.id} value={item.id}>
                        {item.name}
                      </Select.Option>
                    ))}
                  </Select>
                  <Input
                    style={{ width: 170 }}
                    type='date'
                    value={filterAppointmentDate}
                    onChange={(e) => setFilterAppointmentDate(e.target.value)}
                  />
                  <Button
                    onClick={() => {
                      setAppointmentKeyword('');
                      setFilterAppointmentStatus(undefined);
                      setFilterAppointmentStaffId(undefined);
                      setFilterAppointmentDate('');
                    }}
                  >
                    Xóa bộ lọc
                  </Button>
                </Space>
              </Card>

              <Table<Appointment>
                rowKey='id'
                dataSource={filteredAppointments}
                pagination={{ pageSize: 8 }}
                columns={[
                  { title: 'Khách hàng', dataIndex: 'customerName', key: 'customerName', width: 160 },
                  { title: 'Điện thoại', dataIndex: 'customerPhone', key: 'customerPhone', width: 130 },
                  {
                    title: 'Dịch vụ',
                    key: 'serviceId',
                    width: 220,
                    render: (_, record) => getServiceName(record.serviceId),
                  },
                  {
                    title: 'Nhân viên',
                    key: 'staffId',
                    width: 180,
                    render: (_, record) => getStaffName(record.staffId),
                  },
                  {
                    title: 'Thời gian',
                    key: 'time',
                    width: 220,
                    render: (_, record) => {
                      const service = getServiceById(record.serviceId);
                      return `${record.date} ${record.startTime} (${service?.durationMinutes ?? 0} phút)`;
                    },
                  },
                  {
                    title: 'Trạng thái',
                    key: 'status',
                    width: 160,
                    render: (_, record) => {
                      const hasReview = hasAppointmentReview(record.id);

                      return (
                      <Select
                        value={record.status}
                        style={{ width: 140 }}
                        onChange={(value: AppointmentStatus) => updateAppointmentStatus(record.id, value)}
                      >
                        {APPOINTMENT_STATUS.map((status) => (
                          <Select.Option
                            key={status}
                            value={status}
                            disabled={!canTransitionStatus(record.status, status, hasReview)}
                          >
                            {status}
                          </Select.Option>
                        ))}
                      </Select>
                      );
                    },
                  },
                  {
                    title: 'Thao tác',
                    width: 170,
                    align: 'center',
                    render: (_, record) => {
                      const locked = record.status === 'Hoàn thành' || hasAppointmentReview(record.id);

                      return (
                      <Space>
                        <Button size='small' disabled={locked} onClick={() => startEditAppointment(record)}>
                          Sửa
                        </Button>
                        <Popconfirm
                          title='Xóa lịch hẹn này?'
                          disabled={locked}
                          onConfirm={() => deleteAppointment(record.id)}
                          okText='Xóa'
                          cancelText='Hủy'
                        >
                          <Button danger size='small' disabled={locked}>
                            Xóa
                          </Button>
                        </Popconfirm>
                      </Space>
                      );
                    },
                  },
                ]}
              />
            </Space>
          </TabPane>

          <TabPane tab='4. Đánh giá' key='4'>
            <Space direction='vertical' style={{ width: '100%' }} size='middle'>
              <Card size='small' title='Gửi đánh giá sau khi hoàn thành'>
                <Form form={reviewForm} layout='inline'>
                  <Form.Item
                    label='Lịch hẹn hoàn thành'
                    name='appointmentId'
                    rules={[{ required: true, message: 'Chọn lịch hẹn đã hoàn thành.' }]}
                  >
                    <Select style={{ width: 420 }} placeholder='Chọn lịch hẹn'>
                      {completedWithoutReview.map((item) => (
                        <Select.Option key={item.id} value={item.id}>
                          {item.customerName} - {getServiceName(item.serviceId)} - {item.date} {item.startTime}
                        </Select.Option>
                      ))}
                    </Select>
                  </Form.Item>
                  <Form.Item label='Điểm (1-5)' name='rating' rules={[{ required: true, message: 'Nhập điểm đánh giá.' }]}>
                    <InputNumber min={1} max={5} />
                  </Form.Item>
                  <Form.Item
                    label='Nhận xét'
                    name='comment'
                    rules={[
                      { required: true, message: 'Nhập nhận xét.' },
                      { min: 5, message: 'Nhận xét cần ít nhất 5 ký tự.' },
                    ]}
                  >
                    <Input style={{ width: 340 }} placeholder='Dịch vụ tốt, nhân viên nhiệt tình...' />
                  </Form.Item>
                  <Form.Item>
                    <Button type='primary' onClick={submitReview}>
                      Gửi đánh giá
                    </Button>
                  </Form.Item>
                </Form>
              </Card>

              <Card size='small' title='Điểm trung bình theo nhân viên'>
                <Table
                  rowKey='staffId'
                  pagination={false}
                  dataSource={averageRatingByStaff}
                  columns={[
                    { title: 'Nhân viên', dataIndex: 'staffName', key: 'staffName' },
                    { title: 'Số đánh giá', dataIndex: 'reviewCount', key: 'reviewCount', width: 130, align: 'center' },
                    {
                      title: 'Điểm trung bình',
                      dataIndex: 'averageRating',
                      key: 'averageRating',
                      width: 140,
                      align: 'center',
                      render: (value: number) => <Tag color='gold'>{value}</Tag>,
                    },
                  ]}
                />
              </Card>

              <Card size='small' title='Danh sách đánh giá'>
                <Table<Review>
                  rowKey='id'
                  dataSource={reviews}
                  pagination={{ pageSize: 6 }}
                  columns={[
                    {
                      title: 'Nhân viên',
                      key: 'staff',
                      width: 170,
                      render: (_, record) => getStaffName(record.staffId),
                    },
                    {
                      title: 'Dịch vụ',
                      key: 'service',
                      width: 180,
                      render: (_, record) => getServiceName(record.serviceId),
                    },
                    { title: 'Điểm', dataIndex: 'rating', key: 'rating', width: 80, align: 'center' },
                    { title: 'Nhận xét', dataIndex: 'comment', key: 'comment' },
                    {
                      title: 'Phản hồi nhân viên',
                      key: 'reply',
                      render: (_, record) => record.reply || <Text type='secondary'>Chưa phản hồi</Text>,
                    },
                    {
                      title: 'Thao tác',
                      width: 130,
                      align: 'center',
                      render: (_, record) => (
                        <Button size='small' onClick={() => startReplyReview(record)}>
                          {record.reply ? 'Sửa phản hồi' : 'Phản hồi'}
                        </Button>
                      ),
                    },
                  ]}
                />
              </Card>
            </Space>
          </TabPane>

          <TabPane tab='5. Thống kê' key='5'>
            <Space direction='vertical' style={{ width: '100%' }} size='middle'>
              <Space size='middle' wrap>
                <Card size='small' title='Tổng lịch hẹn'>
                  <Title level={4} style={{ marginBottom: 0 }}>
                    {appointments.length}
                  </Title>
                </Card>
                <Card size='small' title='Lịch hoàn thành'>
                  <Title level={4} style={{ marginBottom: 0 }}>
                    {appointments.filter((item) => item.status === 'Hoàn thành').length}
                  </Title>
                </Card>
                <Card size='small' title='Tổng doanh thu hoàn thành'>
                  <Title level={4} style={{ marginBottom: 0 }}>
                    {formatCurrency(
                      appointments
                        .filter((item) => item.status === 'Hoàn thành')
                        .reduce((sum, item) => sum + (getServiceById(item.serviceId)?.price ?? 0), 0)
                    )}
                  </Title>
                </Card>
              </Space>

              <Card size='small' title='Số lượng lịch hẹn theo ngày'>
                <Table
                  rowKey='date'
                  pagination={false}
                  dataSource={appointmentStatsByDate}
                  columns={[
                    { title: 'Ngày', dataIndex: 'date', key: 'date' },
                    { title: 'Số lịch hẹn', dataIndex: 'total', key: 'total', width: 140, align: 'center' },
                  ]}
                />
              </Card>

              <Card size='small' title='Số lượng lịch hẹn theo tháng'>
                <Table
                  rowKey='month'
                  pagination={false}
                  dataSource={appointmentStatsByMonth}
                  columns={[
                    { title: 'Tháng', dataIndex: 'month', key: 'month' },
                    { title: 'Số lịch hẹn', dataIndex: 'total', key: 'total', width: 140, align: 'center' },
                  ]}
                />
              </Card>

              <Card size='small' title='Doanh thu theo dịch vụ'>
                <Table
                  rowKey='serviceId'
                  pagination={false}
                  dataSource={revenueByService}
                  columns={[
                    { title: 'Dịch vụ', dataIndex: 'serviceName', key: 'serviceName' },
                    {
                      title: 'Lịch hoàn thành',
                      dataIndex: 'totalAppointments',
                      key: 'totalAppointments',
                      width: 150,
                      align: 'center',
                    },
                    {
                      title: 'Doanh thu',
                      dataIndex: 'revenue',
                      key: 'revenue',
                      width: 200,
                      render: (value: number) => formatCurrency(value),
                    },
                  ]}
                />
              </Card>

              <Card size='small' title='Doanh thu theo nhân viên'>
                <Table
                  rowKey='staffId'
                  pagination={false}
                  dataSource={revenueByStaff}
                  columns={[
                    { title: 'Nhân viên', dataIndex: 'staffName', key: 'staffName' },
                    {
                      title: 'Lịch hoàn thành',
                      dataIndex: 'totalAppointments',
                      key: 'totalAppointments',
                      width: 150,
                      align: 'center',
                    },
                    {
                      title: 'Doanh thu',
                      dataIndex: 'revenue',
                      key: 'revenue',
                      width: 200,
                      render: (value: number) => formatCurrency(value),
                    },
                  ]}
                />
              </Card>
            </Space>
          </TabPane>
        </Tabs>
      </Space>

      <Modal
        visible={Boolean(replyModalReviewId)}
        title='Phản hồi đánh giá'
        okText='Lưu phản hồi'
        cancelText='Hủy'
        onCancel={() => {
          setReplyModalReviewId(null);
          setReplyText('');
        }}
        onOk={saveReplyReview}
      >
        <Input.TextArea
          rows={4}
          placeholder='Nhân viên nhập phản hồi cho đánh giá này...'
          value={replyText}
          onChange={(e) => setReplyText(e.target.value)}
        />
      </Modal>

      <Modal
        visible={Boolean(editingAppointmentId)}
        title='Chỉnh sửa lịch hẹn'
        okText='Lưu thay đổi'
        cancelText='Hủy'
        onCancel={() => {
          setEditingAppointmentId(null);
          appointmentEditForm.resetFields();
        }}
        onOk={saveEditedAppointment}
      >
        <Form form={appointmentEditForm} layout='vertical'>
          <Form.Item
            label='Tên khách hàng'
            name='customerName'
            rules={[{ required: true, message: 'Nhập tên khách hàng.' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            label='Số điện thoại'
            name='customerPhone'
            rules={[
              { required: true, message: 'Nhập số điện thoại.' },
              { pattern: PHONE_REGEX, message: 'Số điện thoại không hợp lệ.' },
            ]}
          >
            <Input />
          </Form.Item>
          <Space style={{ width: '100%' }} align='start'>
            <Form.Item
              label='Ngày hẹn'
              name='date'
              rules={[{ required: true, message: 'Chọn ngày hẹn.' }]}
              style={{ width: 180 }}
            >
              <Input type='date' min={getTodayDateValue()} />
            </Form.Item>
            <Form.Item
              label='Giờ bắt đầu'
              name='startTime'
              rules={[{ required: true, message: 'Chọn giờ bắt đầu.' }]}
              style={{ width: 140 }}
            >
              <Input type='time' />
            </Form.Item>
          </Space>
          <Form.Item label='Nhân viên' name='staffId' rules={[{ required: true, message: 'Chọn nhân viên.' }]}>
            <Select>
              {staffs.map((item) => (
                <Select.Option key={item.id} value={item.id}>
                  {item.name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item label='Dịch vụ' name='serviceId' rules={[{ required: true, message: 'Chọn dịch vụ.' }]}>
            <Select>
              {services.map((item) => (
                <Select.Option key={item.id} value={item.id}>
                  {item.name} ({item.durationMinutes} phút)
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
};

export default ServiceBooking;
