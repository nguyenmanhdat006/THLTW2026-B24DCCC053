import React, { useMemo, useState } from 'react';
import { Button, Card, Col, Row, Space, Table, Tag, Typography, Divider } from 'antd';


const { Title, Text } = Typography;

type Choice = 'Keo' | 'Bua' | 'Bao';
type RoundResult = 'Thang' | 'Thua' | 'Hoa';

interface RoundHistory {
  id: number;
  playerChoice: Choice;
  computerChoice: Choice;
  result: RoundResult;
}

const CHOICES: Choice[] = ['Keo', 'Bua', 'Bao'];

const CHOICE_ICONS: Record<Choice, React.ReactNode> = {
  Keo: <span style={{ fontSize: 48 }}>✌️</span>,
  Bua: <span style={{ fontSize: 48 }}>✊</span>,
  Bao: <span style={{ fontSize: 48 }}>🖐️</span>,
};

const CHOICE_LABELS: Record<Choice, string> = {
  Keo: 'Kéo',
  Bua: 'Búa',
  Bao: 'Bao',
};

const getRoundResult = (playerChoice: Choice, computerChoice: Choice): RoundResult => {
  if (playerChoice === computerChoice) {
    return 'Hoa';
  }

  if (
    (playerChoice === 'Keo' && computerChoice === 'Bao') ||
    (playerChoice === 'Bua' && computerChoice === 'Keo') ||
    (playerChoice === 'Bao' && computerChoice === 'Bua')
  ) {
    return 'Thang';
  }

  return 'Thua';
};

const OanTuTi: React.FC = () => {
  const [history, setHistory] = useState<RoundHistory[]>([]);
  const [currentRound, setCurrentRound] = useState<RoundHistory | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);

  const playRound = (playerChoice: Choice) => {
    setIsAnimating(true);
    setCurrentRound({
      id: Date.now() + Math.floor(Math.random() * 1000),
      playerChoice,
      computerChoice: 'Keo',
      result: 'Hoa',
    });

    setTimeout(() => {
      const computerChoice = CHOICES[Math.floor(Math.random() * CHOICES.length)];
      const result = getRoundResult(playerChoice, computerChoice);

      const round: RoundHistory = {
        id: Date.now() + Math.floor(Math.random() * 1000),
        playerChoice,
        computerChoice,
        result,
      };

      setCurrentRound(round);
      setHistory((prev) => [round, ...prev]);
      setIsAnimating(false);
    }, 800);
  };

  const statistics = useMemo(() => {
    return history.reduce(
      (acc, round) => {
        if (round.result === 'Thang') {
          acc.win += 1;
        }
        if (round.result === 'Thua') {
          acc.lose += 1;
        }
        if (round.result === 'Hoa') {
          acc.draw += 1;
        }
        return acc;
      },
      { win: 0, lose: 0, draw: 0 }
    );
  }, [history]);

  return (
    <Card>
      <Space direction='vertical' size='large' style={{ width: '100%' }}>
        <div>
          <Title level={3} style={{ marginBottom: 8 }}>
            BÀI 1 - Trò chơi Oẳn Tù Tì
          </Title>
        </div>

        <Card size='small' style={{ backgroundColor: '#fafafa', border: '2px solid #d9d9d9' }}>
          <Space direction='vertical' style={{ width: '100%' }} size='large'>
            <div style={{ textAlign: 'center' }}>
              <Text strong style={{ fontSize: 16 }}>
                Chọn một trong ba lựa chọn:
              </Text>
            </div>

            <Row gutter={[16, 16]} justify='center'>
              {CHOICES.map((choice) => (
                <Col key={choice} xs={24} sm={8}>
                  <Button
                    block
                    size='large'
                    onClick={() => playRound(choice)}
                    disabled={isAnimating}
                    style={{
                      height: 'auto',
                      padding: '20px',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '10px',
                      fontSize: 12,
                    }}
                    type='primary'
                  >
                    {CHOICE_ICONS[choice]}
                    <span>{CHOICE_LABELS[choice]}</span>
                  </Button>
                </Col>
              ))}
            </Row>
          </Space>
        </Card>

        {currentRound && (
          <Card
            size='small'
            style={{
              backgroundColor: '#fafafa',
              border: '3px solid #13c2c2',
              padding: '24px',
            }}
          >
            <Row gutter={[32, 32]} align='middle'>
              <Col xs={24} sm={10} style={{ textAlign: 'center' }}>
                <Space direction='vertical' size='middle'>
                  <Text strong style={{ fontSize: 18 }}>
                    Bạn
                  </Text>
                  <div
                    style={{
                      padding: '20px',
                      backgroundColor: '#e6f7ff',
                      borderRadius: '8px',
                      minHeight: 120,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {CHOICE_ICONS[currentRound.playerChoice]}
                  </div>
                  <Text style={{ fontSize: 14 }}>{CHOICE_LABELS[currentRound.playerChoice]}</Text>
                </Space>
              </Col>

              <Col xs={24} sm={4} style={{ textAlign: 'center' }}>
                <Space direction='vertical' size='small'>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center',
                      height: 120,
                    }}
                  >
                    {currentRound.result === 'Thang' && (
                      <Text
                        strong
                        style={{
                          fontSize: 28,
                          color: '#52c41a',
                          textShadow: '0 0 8px rgba(82, 196, 26, 0.5)',
                        }}
                      >
                        THẮNG!
                      </Text>
                    )}
                    {currentRound.result === 'Thua' && (
                      <Text
                        strong
                        style={{
                          fontSize: 28,
                          color: '#ff4d4f',
                          textShadow: '0 0 8px rgba(255, 77, 79, 0.5)',
                        }}
                      >
                        THUA!
                      </Text>
                    )}
                    {currentRound.result === 'Hoa' && (
                      <Text
                        strong
                        style={{
                          fontSize: 28,
                          color: '#faad14',
                          textShadow: '0 0 8px rgba(250, 173, 20, 0.5)',
                        }}
                      >
                        HÒA!
                      </Text>
                    )}
                  </div>
                </Space>
              </Col>
              <Col xs={24} sm={10} style={{ textAlign: 'center' }}>
                <Space direction='vertical' size='middle'>
                  <Text strong style={{ fontSize: 18 }}>
                    Máy tính
                  </Text>
                  <div
                    style={{
                      padding: '20px',
                      backgroundColor: '#f6f8fb',
                      borderRadius: '8px',
                      minHeight: 120,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {CHOICE_ICONS[currentRound.computerChoice]}
                  </div>
                  <Text style={{ fontSize: 14 }}>{CHOICE_LABELS[currentRound.computerChoice]}</Text>
                </Space>
              </Col>
            </Row>
          </Card>
        )}

        <Row gutter={[12, 12]}>
          <Col xs={24} sm={8}>
            <Card size='small' style={{ backgroundColor: '#f6f8fb', border: '1px solid #91d5ff' }}>
              <Text strong style={{ fontSize: 14, color: '#0050b3' }}>
                Thắng
              </Text>
              <div style={{ fontSize: 28, fontWeight: 'bold', color: '#52c41a' }}>
                {statistics.win}
              </div>
            </Card>
          </Col>
          <Col xs={24} sm={8}>
            <Card size='small' style={{ backgroundColor: '#fff8f0', border: '1px solid #ffb896' }}>
              <Text strong style={{ fontSize: 14, color: '#ad6800' }}>
                Thua
              </Text>
              <div style={{ fontSize: 28, fontWeight: 'bold', color: '#ff4d4f' }}>
                {statistics.lose}
              </div>
            </Card>
          </Col>
          <Col xs={24} sm={8}>
            <Card size='small' style={{ backgroundColor: '#fffbe6', border: '1px solid #ffe58f' }}>
              <Text strong style={{ fontSize: 14, color: '#ad6800' }}>
                Hòa
              </Text>
              <div style={{ fontSize: 28, fontWeight: 'bold', color: '#faad14' }}>
                {statistics.draw}
              </div>
            </Card>
          </Col>
        </Row>

        <div style={{ textAlign: 'center' }}>
          <Button danger onClick={() => { setHistory([]); setCurrentRound(null); }} disabled={history.length === 0}>
            Xóa lịch sử
          </Button>
        </div>

        {history.length > 0 && (
          <>
            <Divider />
            <div>
              <Text strong>Lịch sử các trận đấu</Text>
              <Table<RoundHistory>
                rowKey='id'
                pagination={{ pageSize: 8 }}
                dataSource={history}
                locale={{ emptyText: 'Chưa có ván đấu nào' }}
                columns={[
                  {
                    title: 'STT',
                    width: 60,
                    align: 'center',
                    render: (_, __, index) => index + 1,
                  },
                  {
                    title: 'Bạn',
                    dataIndex: 'playerChoice',
                    key: 'playerChoice',
                    align: 'center',
                    render: (value: Choice) => (
                      <Space direction='vertical' size={0} align='center'>
                        {CHOICE_ICONS[value]}
                        <Text type='secondary' style={{ fontSize: 12 }}>
                          {CHOICE_LABELS[value]}
                        </Text>
                      </Space>
                    ),
                  },
                  {
                    title: 'Máy tính',
                    dataIndex: 'computerChoice',
                    key: 'computerChoice',
                    align: 'center',
                    render: (value: Choice) => (
                      <Space direction='vertical' size={0} align='center'>
                        {CHOICE_ICONS[value]}
                        <Text type='secondary' style={{ fontSize: 12 }}>
                          {CHOICE_LABELS[value]}
                        </Text>
                      </Space>
                    ),
                  },
                  {
                    title: 'Kết quả',
                    dataIndex: 'result',
                    key: 'result',
                    align: 'center',
                    render: (value: RoundResult) => {
                      if (value === 'Thang') {
                        return <Tag color='green'>Thắng</Tag>;
                      }
                      if (value === 'Thua') {
                        return <Tag color='red'>Thua</Tag>;
                      }
                      return <Tag color='blue'>Hòa</Tag>;
                    },
                  },
                ]}
              />
            </div>
          </>
        )}
      </Space>
    </Card>
  );
};

export default OanTuTi;
