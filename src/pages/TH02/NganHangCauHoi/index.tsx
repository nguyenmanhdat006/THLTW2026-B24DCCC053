import React, { useEffect, useMemo, useState } from 'react';
import {
  Button,
  Card,
  Form,
  Input,
  InputNumber,
  Modal,
  Select,
  Space,
  Table,
  Tabs,
  Tag,
  Typography,
  Popconfirm,
  message,
} from 'antd';

const { Title, Text } = Typography;
const { TabPane } = Tabs;

const DIFFICULTIES = ['Dễ', 'Trung bình', 'Khó', 'Rất khó'] as const;
type Difficulty = typeof DIFFICULTIES[number];

interface KnowledgeBlock {
  id: number;
  name: string;
}

interface Subject {
  id: number;
  code: string;
  name: string;
  credits: number;
}

interface Question {
  id: number;
  code: string;
  subjectId: number;
  content: string;
  difficulty: Difficulty;
  knowledgeBlockId: number;
}

interface ExamRequirement {
  id: number;
  difficulty: Difficulty;
  knowledgeBlockId: number;
  quantity: number;
}

interface ExamStructure {
  id: number;
  name: string;
  subjectId: number;
  requirements: ExamRequirement[];
}

interface Exam {
  id: number;
  name: string;
  subjectId: number;
  structureId: number;
  questionIds: number[];
  createdAt: string;
}

const STORAGE_STRUCTURES_KEY = 'th02_exam_structures';
const STORAGE_EXAMS_KEY = 'th02_exams';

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

const getRandomItems = <T,>(items: T[], take: number): T[] => {
  const cloned = [...items];
  for (let i = cloned.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [cloned[i], cloned[j]] = [cloned[j], cloned[i]];
  }
  return cloned.slice(0, take);
};

const NganHangCauHoi: React.FC = () => {
  const [blockForm] = Form.useForm();
  const [subjectForm] = Form.useForm();
  const [questionForm] = Form.useForm();
  const [structureForm] = Form.useForm();
  const [requirementForm] = Form.useForm();

  const [knowledgeBlocks, setKnowledgeBlocks] = useState<KnowledgeBlock[]>([
    { id: 1, name: 'Tổng quan' },
    { id: 2, name: 'Chuyên sâu' },
  ]);

  const [subjects, setSubjects] = useState<Subject[]>([
    { id: 1, code: 'INT1306', name: 'Lập trình Web', credits: 3 },
    { id: 2, code: 'INT1307', name: 'Cơ sở dữ liệu', credits: 3 },
  ]);

  const [questions, setQuestions] = useState<Question[]>([
    {
      id: 1,
      code: 'Q001',
      subjectId: 1,
      content: 'Trình bày các thành phần chính của ứng dụng React.',
      difficulty: 'Dễ',
      knowledgeBlockId: 1,
    },
    {
      id: 2,
      code: 'Q002',
      subjectId: 1,
      content: 'Phân tích ưu nhược điểm của CSR và SSR.',
      difficulty: 'Trung bình',
      knowledgeBlockId: 2,
    },
    {
      id: 3,
      code: 'Q003',
      subjectId: 1,
      content: 'Mô tả cách tối ưu hiệu năng rendering trong React.',
      difficulty: 'Khó',
      knowledgeBlockId: 2,
    },
  ]);

  const [requirementsDraft, setRequirementsDraft] = useState<ExamRequirement[]>([]);
  const [structures, setStructures] = useState<ExamStructure[]>(() => readStorage(STORAGE_STRUCTURES_KEY, []));
  const [exams, setExams] = useState<Exam[]>(() => readStorage(STORAGE_EXAMS_KEY, []));
  const [editingSubjectId, setEditingSubjectId] = useState<number | null>(null);
  const [subjectKeyword, setSubjectKeyword] = useState('');

  const [filterSubjectId, setFilterSubjectId] = useState<number | undefined>();
  const [filterDifficulty, setFilterDifficulty] = useState<Difficulty | undefined>();
  const [filterBlockId, setFilterBlockId] = useState<number | undefined>();

  const [previewExam, setPreviewExam] = useState<Exam | null>(null);
  const [editingExam, setEditingExam] = useState<Exam | null>(null);
  const [editingExamName, setEditingExamName] = useState('');
  const [editingExamQuestionIds, setEditingExamQuestionIds] = useState<number[]>([]);

  const filteredQuestions = useMemo(() => {
    return questions.filter((question) => {
      if (filterSubjectId && question.subjectId !== filterSubjectId) {
        return false;
      }
      if (filterDifficulty && question.difficulty !== filterDifficulty) {
        return false;
      }
      if (filterBlockId && question.knowledgeBlockId !== filterBlockId) {
        return false;
      }
      return true;
    });
  }, [filterBlockId, filterDifficulty, filterSubjectId, questions]);

  const filteredSubjects = useMemo(() => {
    const keyword = subjectKeyword.trim().toLowerCase();

    if (!keyword) {
      return subjects;
    }

    return subjects.filter(
      (subject) =>
        subject.code.toLowerCase().includes(keyword) ||
        subject.name.toLowerCase().includes(keyword) ||
        String(subject.credits).includes(keyword)
    );
  }, [subjectKeyword, subjects]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_STRUCTURES_KEY, JSON.stringify(structures));
    }
  }, [structures]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_EXAMS_KEY, JSON.stringify(exams));
    }
  }, [exams]);

  const addKnowledgeBlock = async () => {
    const values = await blockForm.validateFields();
    const trimmedName = String(values.name).trim();

    const exists = knowledgeBlocks.some((item) => item.name.toLowerCase() === trimmedName.toLowerCase());
    if (exists) {
      message.error('Khối kiến thức đã tồn tại.');
      return;
    }

    setKnowledgeBlocks((prev) => [...prev, { id: Date.now(), name: trimmedName }]);
    blockForm.resetFields();
    message.success('Đã thêm khối kiến thức.');
  };

  const submitSubject = async () => {
    const values = await subjectForm.validateFields();
    const code = String(values.code).trim().toUpperCase();
    const name = String(values.name).trim();

    const exists = subjects.some(
      (item) => item.code.toLowerCase() === code.toLowerCase() && item.id !== editingSubjectId
    );
    if (exists) {
      message.error('Mã môn học đã tồn tại.');
      return;
    }

    if (editingSubjectId) {
      setSubjects((prev) =>
        prev.map((item) =>
          item.id === editingSubjectId
            ? {
                ...item,
                code,
                name,
                credits: Number(values.credits),
              }
            : item
        )
      );
      setEditingSubjectId(null);
      message.success('Đã cập nhật môn học.');
      subjectForm.resetFields();
      return;
    }

    setSubjects((prev) => [
      ...prev,
      {
        id: Date.now(),
        code,
        name,
        credits: Number(values.credits),
      },
    ]);

    subjectForm.resetFields();
    message.success('Đã thêm môn học.');
  };

  const startEditSubject = (record: Subject) => {
    setEditingSubjectId(record.id);
    subjectForm.setFieldsValue({
      code: record.code,
      name: record.name,
      credits: record.credits,
    });
  };

  const cancelEditSubject = () => {
    setEditingSubjectId(null);
    subjectForm.resetFields();
  };

  const deleteSubject = (record: Subject) => {
    const inQuestions = questions.some((item) => item.subjectId === record.id);
    const inStructures = structures.some((item) => item.subjectId === record.id);
    const inExams = exams.some((item) => item.subjectId === record.id);

    if (inQuestions || inStructures || inExams) {
      message.error('Không thể xóa môn học đã được sử dụng trong câu hỏi, cấu trúc hoặc đề thi.');
      return;
    }

    setSubjects((prev) => prev.filter((item) => item.id !== record.id));
    if (editingSubjectId === record.id) {
      cancelEditSubject();
    }
    message.success('Đã xóa môn học.');
  };

  const addQuestion = async () => {
    const values = await questionForm.validateFields();
    const code = String(values.code).trim().toUpperCase();

    const exists = questions.some((item) => item.code.toLowerCase() === code.toLowerCase());
    if (exists) {
      message.error('Mã câu hỏi đã tồn tại.');
      return;
    }

    setQuestions((prev) => [
      ...prev,
      {
        id: Date.now(),
        code,
        subjectId: Number(values.subjectId),
        content: String(values.content).trim(),
        difficulty: values.difficulty,
        knowledgeBlockId: Number(values.knowledgeBlockId),
      },
    ]);

    questionForm.resetFields();
    message.success('Đã thêm câu hỏi.');
  };

  const addRequirement = async () => {
    const values = await requirementForm.validateFields();

    setRequirementsDraft((prev) => [
      ...prev,
      {
        id: Date.now(),
        difficulty: values.difficulty,
        knowledgeBlockId: Number(values.knowledgeBlockId),
        quantity: Number(values.quantity),
      },
    ]);

    requirementForm.resetFields();
  };

  const saveStructure = async () => {
    const values = await structureForm.validateFields(['name', 'subjectId']);

    if (requirementsDraft.length === 0) {
      message.error('Cần ít nhất 1 dòng cấu trúc đề thi.');
      return;
    }

    setStructures((prev) => [
      ...prev,
      {
        id: Date.now(),
        name: String(values.name).trim(),
        subjectId: Number(values.subjectId),
        requirements: requirementsDraft,
      },
    ]);

    setRequirementsDraft([]);
    structureForm.resetFields();
    message.success('Đã lưu cấu trúc đề thi.');
  };

  const removeRequirement = (id: number) => {
    setRequirementsDraft((prev) => prev.filter((item) => item.id !== id));
  };

  const getSubjectName = (subjectId: number) => {
    return subjects.find((item) => item.id === subjectId)?.name ?? '-';
  };

  const getBlockName = (blockId: number) => {
    return knowledgeBlocks.find((item) => item.id === blockId)?.name ?? '-';
  };

  const generateExamFromStructure = (structure: ExamStructure) => {
    const subjectQuestions = questions.filter((item) => item.subjectId === structure.subjectId);
    const selectedQuestionIds = new Set<number>();

    for (const requirement of structure.requirements) {
      const matched = subjectQuestions.filter(
        (item) =>
          item.difficulty === requirement.difficulty &&
          item.knowledgeBlockId === requirement.knowledgeBlockId &&
          !selectedQuestionIds.has(item.id)
      );

      if (matched.length < requirement.quantity) {
        message.error(
          `Không đủ câu hỏi với mức độ ${requirement.difficulty}, khối ${getBlockName(
            requirement.knowledgeBlockId
          )}.`
        );
        return;
      }

      const randomPick = getRandomItems(matched, requirement.quantity);
      randomPick.forEach((item) => selectedQuestionIds.add(item.id));
    }

    const exam: Exam = {
      id: Date.now(),
      name: `${structure.name} - Đề ${exams.length + 1}`,
      subjectId: structure.subjectId,
      structureId: structure.id,
      questionIds: Array.from(selectedQuestionIds),
      createdAt: new Date().toLocaleString('vi-VN'),
    };

    setExams((prev) => [exam, ...prev]);
    message.success('Đã tạo đề thi thành công.');
  };

  const examPreviewQuestions = useMemo(() => {
    if (!previewExam) {
      return [] as Question[];
    }

    return questions.filter((question) => previewExam.questionIds.includes(question.id));
  }, [previewExam, questions]);

  const editableQuestionOptions = useMemo(() => {
    if (!editingExam) {
      return [] as Question[];
    }

    return questions.filter((question) => question.subjectId === editingExam.subjectId);
  }, [editingExam, questions]);

  const startEditExam = (exam: Exam) => {
    setEditingExam(exam);
    setEditingExamName(exam.name);
    setEditingExamQuestionIds(exam.questionIds);
  };

  const saveEditedExam = () => {
    if (!editingExam) {
      return;
    }

    const name = editingExamName.trim();
    if (!name) {
      message.error('Tên đề thi không được để trống.');
      return;
    }

    if (editingExamQuestionIds.length === 0) {
      message.error('Đề thi phải có ít nhất 1 câu hỏi.');
      return;
    }

    const validQuestionIds = new Set(
      questions.filter((question) => question.subjectId === editingExam.subjectId).map((question) => question.id)
    );

    const invalid = editingExamQuestionIds.some((id) => !validQuestionIds.has(id));
    if (invalid) {
      message.error('Chỉ được chọn câu hỏi thuộc cùng môn học của đề thi.');
      return;
    }

    setExams((prev) =>
      prev.map((item) =>
        item.id === editingExam.id
          ? {
              ...item,
              name,
              questionIds: editingExamQuestionIds,
            }
          : item
      )
    );

    if (previewExam?.id === editingExam.id) {
      setPreviewExam({
        ...previewExam,
        name,
        questionIds: editingExamQuestionIds,
      });
    }

    message.success('Đã cập nhật đề thi.');
    setEditingExam(null);
    setEditingExamName('');
    setEditingExamQuestionIds([]);
  };

  const deleteExam = (examId: number) => {
    setExams((prev) => prev.filter((item) => item.id !== examId));
    if (previewExam?.id === examId) {
      setPreviewExam(null);
    }
    message.success('Đã xóa đề thi.');
  };

  return (
    <Card>
      <Space direction='vertical' style={{ width: '100%' }} size='large'>
        <div>
          <Title level={3} style={{ marginBottom: 8 }}>
            BÀI 2 - Hệ thống quản lý ngân hàng câu hỏi tự luận
          </Title>

        </div>

        <Tabs defaultActiveKey='1'>
          <TabPane tab='1. Khối kiến thức' key='1'>
            <Space direction='vertical' style={{ width: '100%' }} size='middle'>
              <Card size='small'>
                <Form form={blockForm} layout='inline'>
                  <Form.Item
                    label='Tên khối'
                    name='name'
                    rules={[{ required: true, message: 'Nhập tên khối kiến thức.' }]}
                  >
                    <Input placeholder='Ví dụ: Tổng quan' />
                  </Form.Item>
                  <Form.Item>
                    <Button type='primary' onClick={addKnowledgeBlock}>
                      Thêm
                    </Button>
                  </Form.Item>
                </Form>
              </Card>

              <Table<KnowledgeBlock>
                rowKey='id'
                pagination={false}
                dataSource={knowledgeBlocks}
                columns={[
                  { title: 'STT', width: 70, align: 'center', render: (_, __, index) => index + 1 },
                  { title: 'Tên khối kiến thức', dataIndex: 'name', key: 'name' },
                ]}
              />
            </Space>
          </TabPane>

          <TabPane tab='2. Môn học' key='2'>
            <Space direction='vertical' style={{ width: '100%' }} size='middle'>
              <Card size='small'>
                <Form form={subjectForm} layout='inline'>
                  <Form.Item label='Mã môn' name='code' rules={[{ required: true, message: 'Nhập mã môn.' }]}>
                    <Input placeholder='INT1307' />
                  </Form.Item>
                  <Form.Item label='Tên môn' name='name' rules={[{ required: true, message: 'Nhập tên môn.' }]}>
                    <Input placeholder='Lập trình Web' />
                  </Form.Item>
                  <Form.Item
                    label='Số tín chỉ'
                    name='credits'
                    rules={[{ required: true, message: 'Nhập số tín chỉ.' }]}
                  >
                    <InputNumber min={1} max={10} />
                  </Form.Item>
                  <Form.Item>
                    <Button type='primary' onClick={submitSubject}>
                      {editingSubjectId ? 'Cập nhật' : 'Thêm'}
                    </Button>
                  </Form.Item>
                  {editingSubjectId && (
                    <Form.Item>
                      <Button onClick={cancelEditSubject}>Hủy sửa</Button>
                    </Form.Item>
                  )}
                </Form>
              </Card>

              <Card size='small' title='Tìm kiếm môn học'>
                <Input
                  allowClear
                  placeholder='Nhập mã môn, tên môn hoặc số tín chỉ'
                  value={subjectKeyword}
                  onChange={(e) => setSubjectKeyword(e.target.value)}
                />
              </Card>

              <Table<Subject>
                rowKey='id'
                pagination={false}
                dataSource={filteredSubjects}
                columns={[
                  { title: 'Mã môn', dataIndex: 'code', key: 'code', width: 140 },
                  { title: 'Tên môn', dataIndex: 'name', key: 'name' },
                  { title: 'Số tín chỉ', dataIndex: 'credits', key: 'credits', align: 'center', width: 120 },
                  {
                    title: 'Thao tác',
                    key: 'action',
                    width: 180,
                    align: 'center',
                    render: (_, record) => (
                      <Space>
                        <Button size='small' onClick={() => startEditSubject(record)}>
                          Sửa
                        </Button>
                        <Popconfirm
                          title='Bạn có chắc muốn xóa môn học này?'
                          onConfirm={() => deleteSubject(record)}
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

          <TabPane tab='3. Câu hỏi' key='3'>
            <Space direction='vertical' style={{ width: '100%' }} size='middle'>
              <Card size='small'>
                <Form form={questionForm} layout='vertical'>
                  <Space wrap>
                    <Form.Item
                      label='Mã câu hỏi'
                      name='code'
                      rules={[{ required: true, message: 'Nhập mã câu hỏi.' }]}
                    >
                      <Input style={{ width: 200 }} placeholder='Q010' />
                    </Form.Item>
                    <Form.Item
                      label='Môn học'
                      name='subjectId'
                      rules={[{ required: true, message: 'Chọn môn học.' }]}
                    >
                      <Select style={{ width: 240 }} placeholder='Chọn môn học'>
                        {subjects.map((item) => (
                          <Select.Option key={item.id} value={item.id}>
                            {item.code} - {item.name}
                          </Select.Option>
                        ))}
                      </Select>
                    </Form.Item>
                    <Form.Item
                      label='Mức độ khó'
                      name='difficulty'
                      rules={[{ required: true, message: 'Chọn mức độ khó.' }]}
                    >
                      <Select style={{ width: 180 }} placeholder='Mức độ'>
                        {DIFFICULTIES.map((item) => (
                          <Select.Option key={item} value={item}>
                            {item}
                          </Select.Option>
                        ))}
                      </Select>
                    </Form.Item>
                    <Form.Item
                      label='Khối kiến thức'
                      name='knowledgeBlockId'
                      rules={[{ required: true, message: 'Chọn khối kiến thức.' }]}
                    >
                      <Select style={{ width: 220 }} placeholder='Khối kiến thức'>
                        {knowledgeBlocks.map((item) => (
                          <Select.Option key={item.id} value={item.id}>
                            {item.name}
                          </Select.Option>
                        ))}
                      </Select>
                    </Form.Item>
                  </Space>

                  <Form.Item
                    label='Nội dung câu hỏi'
                    name='content'
                    rules={[{ required: true, message: 'Nhập nội dung câu hỏi.' }]}
                  >
                    <Input.TextArea rows={4} placeholder='Nhập câu hỏi tự luận...' />
                  </Form.Item>

                  <Button type='primary' onClick={addQuestion}>
                    Thêm câu hỏi
                  </Button>
                </Form>
              </Card>

              <Card size='small' title='Tìm kiếm câu hỏi'>
                <Space wrap>
                  <Select
                    allowClear
                    style={{ width: 220 }}
                    placeholder='Lọc theo môn học'
                    value={filterSubjectId}
                    onChange={(value) => setFilterSubjectId(value)}
                  >
                    {subjects.map((item) => (
                      <Select.Option key={item.id} value={item.id}>
                        {item.code} - {item.name}
                      </Select.Option>
                    ))}
                  </Select>
                  <Select
                    allowClear
                    style={{ width: 170 }}
                    placeholder='Lọc mức độ khó'
                    value={filterDifficulty}
                    onChange={(value) => setFilterDifficulty(value)}
                  >
                    {DIFFICULTIES.map((item) => (
                      <Select.Option key={item} value={item}>
                        {item}
                      </Select.Option>
                    ))}
                  </Select>
                  <Select
                    allowClear
                    style={{ width: 220 }}
                    placeholder='Lọc khối kiến thức'
                    value={filterBlockId}
                    onChange={(value) => setFilterBlockId(value)}
                  >
                    {knowledgeBlocks.map((item) => (
                      <Select.Option key={item.id} value={item.id}>
                        {item.name}
                      </Select.Option>
                    ))}
                  </Select>
                </Space>
              </Card>

              <Table<Question>
                rowKey='id'
                dataSource={filteredQuestions}
                pagination={{ pageSize: 6 }}
                columns={[
                  { title: 'Mã', dataIndex: 'code', key: 'code', width: 100 },
                  {
                    title: 'Môn học',
                    key: 'subject',
                    width: 220,
                    render: (_, record) => getSubjectName(record.subjectId),
                  },
                  { title: 'Nội dung', dataIndex: 'content', key: 'content' },
                  {
                    title: 'Mức độ',
                    dataIndex: 'difficulty',
                    key: 'difficulty',
                    width: 120,
                    render: (value: Difficulty) => <Tag color='blue'>{value}</Tag>,
                  },
                  {
                    title: 'Khối kiến thức',
                    key: 'knowledgeBlock',
                    width: 180,
                    render: (_, record) => getBlockName(record.knowledgeBlockId),
                  },
                ]}
              />
            </Space>
          </TabPane>

          <TabPane tab='4. Cấu trúc đề thi' key='4'>
            <Space direction='vertical' style={{ width: '100%' }} size='middle'>
              <Card size='small'>
                <Form form={structureForm} layout='vertical'>
                  <Space wrap>
                    <Form.Item
                      label='Tên cấu trúc'
                      name='name'
                      rules={[{ required: true, message: 'Nhập tên cấu trúc.' }]}
                    >
                      <Input style={{ width: 260 }} placeholder='VD: Đề giữa kỳ LTW' />
                    </Form.Item>
                    <Form.Item
                      label='Môn học'
                      name='subjectId'
                      rules={[{ required: true, message: 'Chọn môn học.' }]}
                    >
                      <Select style={{ width: 260 }} placeholder='Chọn môn học'>
                        {subjects.map((item) => (
                          <Select.Option key={item.id} value={item.id}>
                            {item.code} - {item.name}
                          </Select.Option>
                        ))}
                      </Select>
                    </Form.Item>
                  </Space>

                  <Space wrap align='end'>
                    <Form form={requirementForm} layout='inline' component={false}>
                      <Form.Item
                      label='Mức độ khó'
                      name='difficulty'
                      rules={[{ required: true, message: 'Chọn mức độ khó.' }]}
                      >
                        <Select style={{ width: 170 }} placeholder='Mức độ'>
                          {DIFFICULTIES.map((item) => (
                            <Select.Option key={item} value={item}>
                              {item}
                            </Select.Option>
                          ))}
                        </Select>
                      </Form.Item>
                      <Form.Item
                        label='Khối kiến thức'
                        name='knowledgeBlockId'
                        rules={[{ required: true, message: 'Chọn khối kiến thức.' }]}
                      >
                        <Select style={{ width: 230 }} placeholder='Khối kiến thức'>
                          {knowledgeBlocks.map((item) => (
                            <Select.Option key={item.id} value={item.id}>
                              {item.name}
                            </Select.Option>
                          ))}
                        </Select>
                      </Form.Item>
                      <Form.Item
                        label='Số lượng câu'
                        name='quantity'
                        rules={[{ required: true, message: 'Nhập số lượng.' }]}
                      >
                        <InputNumber min={1} max={20} />
                      </Form.Item>
                      <Form.Item>
                        <Button onClick={addRequirement}>Thêm dòng cấu trúc</Button>
                      </Form.Item>
                    </Form>
                  </Space>

                  <Space>
                    <Button type='primary' onClick={saveStructure}>
                      Lưu cấu trúc đề thi
                    </Button>
                    <Button onClick={() => setRequirementsDraft([])}>Xóa các dòng tạm</Button>
                  </Space>
                </Form>
              </Card>

              <Table<ExamRequirement>
                rowKey='id'
                size='small'
                pagination={false}
                locale={{ emptyText: 'Chưa có dòng cấu trúc tạm nào' }}
                dataSource={requirementsDraft}
                columns={[
                  { title: 'Mức độ', dataIndex: 'difficulty', key: 'difficulty' },
                  {
                    title: 'Khối kiến thức',
                    key: 'knowledgeBlockId',
                    render: (_, record) => getBlockName(record.knowledgeBlockId),
                  },
                  { title: 'Số lượng', dataIndex: 'quantity', key: 'quantity', width: 120, align: 'center' },
                  {
                    title: 'Thao tác',
                    width: 100,
                    align: 'center',
                    render: (_, record) => (
                      <Button danger size='small' onClick={() => removeRequirement(record.id)}>
                        Xóa
                      </Button>
                    ),
                  },
                ]}
              />

              <Table<ExamStructure>
                rowKey='id'
                dataSource={structures}
                pagination={false}
                columns={[
                  { title: 'Tên cấu trúc', dataIndex: 'name', key: 'name' },
                  {
                    title: 'Môn học',
                    key: 'subjectId',
                    render: (_, record) => getSubjectName(record.subjectId),
                  },
                  {
                    title: 'Số yêu cầu',
                    key: 'reqCount',
                    width: 140,
                    align: 'center',
                    render: (_, record) => record.requirements.length,
                  },
                ]}
              />
            </Space>
          </TabPane>

          <TabPane tab='5. Đề thi' key='5'>
            <Space direction='vertical' style={{ width: '100%' }} size='middle'>
              <Card size='small' title='Tạo đề thi tự động theo cấu trúc'>
                <Space wrap>
                  {structures.map((structure) => (
                    <Button key={structure.id} type='primary' onClick={() => generateExamFromStructure(structure)}>
                      Tạo đề: {structure.name}
                    </Button>
                  ))}
                </Space>
              </Card>

              <Table<Exam>
                rowKey='id'
                dataSource={exams}
                locale={{ emptyText: 'Chưa có đề thi nào được tạo' }}
                columns={[
                  { title: 'Tên đề', dataIndex: 'name', key: 'name' },
                  {
                    title: 'Môn học',
                    key: 'subjectId',
                    render: (_, record) => getSubjectName(record.subjectId),
                  },
                  {
                    title: 'Số câu',
                    key: 'totalQuestions',
                    width: 100,
                    align: 'center',
                    render: (_, record) => record.questionIds.length,
                  },
                  { title: 'Thời gian tạo', dataIndex: 'createdAt', key: 'createdAt', width: 180 },
                  {
                    title: 'Thao tác',
                    width: 240,
                    align: 'center',
                    render: (_, record) => (
                      <Space>
                        <Button size='small' onClick={() => setPreviewExam(record)}>
                          Xem đề
                        </Button>
                        <Button size='small' onClick={() => startEditExam(record)}>
                          Chỉnh sửa
                        </Button>
                        <Popconfirm
                          title='Bạn có chắc muốn xóa đề thi này?'
                          onConfirm={() => deleteExam(record.id)}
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
        </Tabs>
      </Space>

      <Modal
        visible={Boolean(previewExam)}
        onCancel={() => setPreviewExam(null)}
        footer={null}
        width={900}
        title={previewExam ? `Chi tiết đề thi: ${previewExam.name}` : 'Chi tiết đề thi'}
      >
        <Table<Question>
          rowKey='id'
          dataSource={examPreviewQuestions}
          pagination={false}
          columns={[
            { title: 'Mã', dataIndex: 'code', key: 'code', width: 90 },
            { title: 'Nội dung câu hỏi', dataIndex: 'content', key: 'content' },
            {
              title: 'Mức độ',
              dataIndex: 'difficulty',
              key: 'difficulty',
              width: 120,
              render: (value: Difficulty) => <Tag>{value}</Tag>,
            },
            {
              title: 'Khối kiến thức',
              key: 'block',
              width: 180,
              render: (_, record) => getBlockName(record.knowledgeBlockId),
            },
          ]}
        />
      </Modal>

      <Modal
        visible={Boolean(editingExam)}
        title='Chỉnh sửa đề thi'
        okText='Lưu thay đổi'
        cancelText='Hủy'
        onCancel={() => {
          setEditingExam(null);
          setEditingExamName('');
          setEditingExamQuestionIds([]);
        }}
        onOk={saveEditedExam}
        width={900}
      >
        <Space direction='vertical' style={{ width: '100%' }} size='middle'>
          <div>
            <Text strong>Tên đề thi</Text>
            <Input value={editingExamName} onChange={(e) => setEditingExamName(e.target.value)} />
          </div>

          <div>
            <Text strong>Môn học</Text>
            <div>{editingExam ? getSubjectName(editingExam.subjectId) : '-'}</div>
          </div>

          <div>
            <Text strong>Chọn câu hỏi thuộc đề thi</Text>
            <Select
              mode='multiple'
              style={{ width: '100%' }}
              placeholder='Chọn câu hỏi'
              value={editingExamQuestionIds}
              onChange={(value) => setEditingExamQuestionIds(value as number[])}
              optionFilterProp='children'
            >
              {editableQuestionOptions.map((question) => (
                <Select.Option key={question.id} value={question.id}>
                  {question.code} - {question.content}
                </Select.Option>
              ))}
            </Select>
          </div>
        </Space>
      </Modal>
    </Card>
  );
};

export default NganHangCauHoi;
