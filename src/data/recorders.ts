import { RecorderItem } from '../components/RecorderComponents';

const ch1 = 'rtsp://admin:shgbit123@172.17.6.22/ch1/main/av_stream';
const ch2 = 'rtsp://manager:shgbit123@172.17.16.71:554/Streaming/Channels/101?transportmode=unicast&profile=Profile_1';
const ch3 = 'rtsp://admin:admin@172.17.16.148:554/stream1';

export const initialRecorders: RecorderItem[] = [
  {
    id: '1',
    name: 'A3-305',
    status: '空闲',
    channels: [
      { id: 1, enabled: true, name: '通道1', code: 'CH-001', source: ch1 },
      { id: 2, enabled: true, name: '通道2', code: 'CH-002', source: ch2 },
      { id: 3, enabled: true, name: '通道3', code: 'CH-003', source: ch3 },
    ],
    space: 'A3',
    channelStatus: '正常'
  },
  {
    id: '2',
    name: 'A2-202',
    status: '空闲',
    channels: [{ id: 1, enabled: true, name: '通道1', code: 'CH-001', source: ch1 }],
    space: 'A2',
    channelStatus: '正常'
  },
  {
    id: '3',
    name: 'A1-106',
    status: '录制中',
    channels: [
      { id: 1, enabled: true, name: '通道1', code: 'CH-001', source: ch1 },
      { id: 2, enabled: true, name: '通道2', code: 'CH-002', source: ch2 },
    ],
    space: 'A1',
    channelStatus: '异常'
  },
  {
    id: '4',
    name: 'A4-106',
    status: '录制中',
    channels: [
      { id: 1, enabled: true, name: '通道1', code: 'CH-001', source: ch1 },
      { id: 2, enabled: true, name: '通道2', code: 'CH-002', source: ch2 },
    ],
    space: 'A4',
    channelStatus: '异常'
  },
  {
    id: '5',
    name: 'A1-101',
    status: '空闲',
    channels: [
      { id: 1, enabled: true, name: '通道1', code: 'CH-001', source: ch1 },
      { id: 2, enabled: true, name: '通道2', code: 'CH-002', source: ch2 },
    ],
    space: 'A1',
    channelStatus: '正常'
  },
  {
    id: '6',
    name: 'A1-102',
    status: '录制中',
    channels: [{ id: 1, enabled: true, name: '通道1', code: 'CH-001', source: ch1 }],
    space: 'A1',
    channelStatus: '正常'
  },
  {
    id: '7',
    name: 'A2-201',
    status: '空闲',
    channels: [
      { id: 1, enabled: true, name: '通道1', code: 'CH-001', source: ch1 },
      { id: 2, enabled: true, name: '通道2', code: 'CH-002', source: ch2 },
      { id: 3, enabled: true, name: '通道3', code: 'CH-003', source: ch3 },
      { id: 4, enabled: true, name: '通道4', code: 'CH-004', source: ch1 },
    ],
    space: 'A2',
    channelStatus: '正常'
  },
  {
    id: '8',
    name: 'A2-202',
    status: '空闲',
    channels: [
      { id: 1, enabled: true, name: '通道1', code: 'CH-001', source: ch1 },
      { id: 2, enabled: true, name: '通道2', code: 'CH-002', source: ch2 },
    ],
    space: 'A2',
    channelStatus: '正常'
  },
  {
    id: '9',
    name: 'A3-301',
    status: '录制中',
    channels: [
      { id: 1, enabled: true, name: '通道1', code: 'CH-001', source: ch1 },
      { id: 2, enabled: true, name: '通道2', code: 'CH-002', source: ch2 },
      { id: 3, enabled: true, name: '通道3', code: 'CH-003', source: ch3 },
    ],
    space: 'A3',
    channelStatus: '正常'
  },
  {
    id: '10',
    name: 'A3-302',
    status: '空闲',
    channels: [{ id: 1, enabled: true, name: '通道1', code: 'CH-001', source: ch1 }],
    space: 'A3',
    channelStatus: '正常'
  },
  {
    id: '11',
    name: 'A4-401',
    status: '录制中',
    channels: [
      { id: 1, enabled: true, name: '通道1', code: 'CH-001', source: ch1 },
      { id: 2, enabled: true, name: '通道2', code: 'CH-002', source: ch2 },
    ],
    space: 'A4',
    channelStatus: '异常'
  },
  {
    id: '12',
    name: 'A4-402',
    status: '空闲',
    channels: [
      { id: 1, enabled: true, name: '通道1', code: 'CH-001', source: ch1 },
      { id: 2, enabled: true, name: '通道2', code: 'CH-002', source: ch2 },
    ],
    space: 'A4',
    channelStatus: '正常'
  },
  {
    id: '13',
    name: 'A1-103',
    status: '空闲',
    channels: [
      { id: 1, enabled: true, name: '通道1', code: 'CH-001', source: ch1 },
      { id: 2, enabled: true, name: '通道2', code: 'CH-002', source: ch2 },
      { id: 3, enabled: true, name: '通道3', code: 'CH-003', source: ch3 },
    ],
    space: 'A1',
    channelStatus: '正常'
  },
  {
    id: '14',
    name: 'A1-104',
    status: '录制中',
    channels: [
      { id: 1, enabled: true, name: '通道1', code: 'CH-001', source: ch1 },
      { id: 2, enabled: true, name: '通道2', code: 'CH-002', source: ch2 },
      { id: 3, enabled: true, name: '通道3', code: 'CH-003', source: ch3 },
      { id: 4, enabled: true, name: '通道4', code: 'CH-004', source: ch1 },
    ],
    space: 'A1',
    channelStatus: '正常'
  },
  {
    id: '15',
    name: 'A2-203',
    status: '空闲',
    channels: [
      { id: 1, enabled: true, name: '通道1', code: 'CH-001', source: ch1 },
      { id: 2, enabled: true, name: '通道2', code: 'CH-002', source: ch2 },
    ],
    space: 'A2',
    channelStatus: '正常'
  },
  {
    id: '16',
    name: 'A2-204',
    status: '录制中',
    channels: [{ id: 1, enabled: true, name: '通道1', code: 'CH-001', source: ch1 }],
    space: 'A2',
    channelStatus: '正常'
  },
  {
    id: '17',
    name: 'A3-303',
    status: '空闲',
    channels: [
      { id: 1, enabled: true, name: '通道1', code: 'CH-001', source: ch1 },
      { id: 2, enabled: true, name: '通道2', code: 'CH-002', source: ch2 },
      { id: 3, enabled: true, name: '通道3', code: 'CH-003', source: ch3 },
    ],
    space: 'A3',
    channelStatus: '正常'
  },
  {
    id: '18',
    name: 'A3-304',
    status: '录制中',
    channels: [
      { id: 1, enabled: true, name: '通道1', code: 'CH-001', source: ch1 },
      { id: 2, enabled: true, name: '通道2', code: 'CH-002', source: ch2 },
    ],
    space: 'A3',
    channelStatus: '异常'
  },
  {
    id: '19',
    name: 'A4-403',
    status: '空闲',
    channels: [
      { id: 1, enabled: true, name: '通道1', code: 'CH-001', source: ch1 },
      { id: 2, enabled: true, name: '通道2', code: 'CH-002', source: ch2 },
    ],
    space: 'A4',
    channelStatus: '正常'
  },
  {
    id: '20',
    name: 'A4-404',
    status: '录制中',
    channels: [
      { id: 1, enabled: true, name: '通道1', code: 'CH-001', source: ch1 },
      { id: 2, enabled: true, name: '通道2', code: 'CH-002', source: ch2 },
      { id: 3, enabled: true, name: '通道3', code: 'CH-003', source: ch3 },
    ],
    space: 'A4',
    channelStatus: '正常'
  },
  {
    id: '21',
    name: 'A1-105',
    status: '空闲',
    channels: [{ id: 1, enabled: true, name: '通道1', code: 'CH-001', source: ch1 }],
    space: 'A1',
    channelStatus: '正常'
  },
  {
    id: '22',
    name: 'A1-107',
    status: '录制中',
    channels: [
      { id: 1, enabled: true, name: '通道1', code: 'CH-001', source: ch1 },
      { id: 2, enabled: true, name: '通道2', code: 'CH-002', source: ch2 },
      { id: 3, enabled: true, name: '通道3', code: 'CH-003', source: ch3 },
    ],
    space: 'A1',
    channelStatus: '异常'
  },
  {
    id: '23',
    name: 'A3-306',
    status: '空闲',
    channels: [
      { id: 1, enabled: true, name: '通道1', code: 'CH-001', source: ch1 },
      { id: 2, enabled: true, name: '通道2', code: 'CH-002', source: ch2 },
    ],
    space: 'A3',
    channelStatus: '正常'
  },
  {
    id: '24',
    name: 'A4-405',
    status: '空闲',
    channels: [
      { id: 1, enabled: true, name: '通道1', code: 'CH-001', source: ch1 },
      { id: 2, enabled: true, name: '通道2', code: 'CH-002', source: ch2 },
      { id: 3, enabled: true, name: '通道3', code: 'CH-003', source: ch3 },
      { id: 4, enabled: true, name: '通道4', code: 'CH-004', source: ch1 },
    ],
    space: 'A4',
    channelStatus: '正常'
  }
];
