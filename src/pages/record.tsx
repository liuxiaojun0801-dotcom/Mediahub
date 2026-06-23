import React, { useMemo, useState } from 'react';
import { RecorderHeader, RecorderTable, RecorderItem } from '../components/RecorderComponents';
import { RecorderModal } from '../components/RecorderModal';
import { SearchBar } from '../components/SearchBar';
import { logger } from '../utils/logger';
import { recorderStore } from '../data/recorderStore';

interface RecordPageProps {
  defaultStatusFilter?: string;
  defaultChannelStatusFilter?: string;
}

export const RecordPage: React.FC<RecordPageProps> = ({ defaultStatusFilter, defaultChannelStatusFilter }) => {
  const [recorders, setRecorders] = useState<RecorderItem[]>(() => recorderStore.getAll());
  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState<RecorderItem | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>(defaultStatusFilter || '所有录制状态');
  const [spaceFilter, setSpaceFilter] = useState<string>('所有空间');
  const [channelStatusFilter, setChannelStatusFilter] = useState<string>(defaultChannelStatusFilter || '所有通道状态');

  const filteredRows = useMemo(
    () => recorders.filter((item) =>
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
      (statusFilter === '所有录制状态' || item.status === statusFilter) &&
      (spaceFilter === '所有空间' || item.space === spaceFilter) &&
      (channelStatusFilter === '所有通道状态' || item.channelStatus === channelStatusFilter)
    ),
    [recorders, searchTerm, statusFilter, spaceFilter, channelStatusFilter]
  );

  const handleAdd = () => {
    setEditingItem(null);
    setModalVisible(true);
    logger.operation('录像机', '打开添加', '打开添加录像机弹窗');
  };

  const handleConfirm = (data: { name: string; enabled: boolean; space: string; channels: Array<{ id: number; enabled: boolean; name: string; code: string }> }) => {
    const enabledChannels = data.channels.filter((ch) => ch.enabled);
    const hasAbnormal = enabledChannels.some((ch) => !ch.name || !ch.code);
    const newRecorder: RecorderItem = {
      id: editingItem ? editingItem.id : (recorders.length + 1).toString(),
      name: data.name,
      status: data.enabled ? '录制中' : '空闲',
      channels: enabledChannels,
      space: data.space,
      channelStatus: hasAbnormal ? '异常' : '正常'
    };
    setRecorders((prev) =>
      editingItem
        ? prev.map((r) => (r.id === editingItem.id ? newRecorder : r))
        : [newRecorder, ...prev]
    );
    if (editingItem) {
      recorderStore.update(editingItem.id, newRecorder);
    } else {
      recorderStore.add(newRecorder);
    }
    setModalVisible(false);
    setEditingItem(null);
    if (editingItem) {
      logger.operation('录像机', '编辑', `编辑录像机${data.name}`, { space: data.space, channels: enabledChannels.length });
    } else {
      logger.operation('录像机', '添加', `添加录像机${data.name}`, { space: data.space, channels: enabledChannels.length });
    }
  };

  const handleAction = (action: string, item: RecorderItem) => {
    if (action === '编辑') {
      setEditingItem(item);
      setModalVisible(true);
      logger.operation('录像机', '打开编辑', `打开编辑录像机${item.name}`);
      return;
    }
    if (action === '下载') {
      window.open(`/src/pages/downloadPage.html?recorder=${encodeURIComponent(item.name)}`, '_blank');
      logger.operation('录像机', '下载', `下载录像机${item.name} 配置`);
      return;
    }
    if (action === '删除') {
      if (window.confirm(`确定要删除${item.name} 吗？`)) {
        setRecorders((prev) => prev.filter((recorder) => recorder.id !== item.id));
        recorderStore.remove(item.id);
        logger.operation('录像机', '删除', `删除录像机${item.name}`);
      }
    }
  };

  return (
    <div className="flex flex-col h-full gap-6 min-h-0">
      <RecorderHeader onAdd={handleAdd} />
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3 flex-wrap">
          <SearchBar
            placeholder="搜索录像机名称"
            showDateRange={false}
            showRefresh={false}
            onSearch={(keyword) => {
              setSearchTerm(keyword);
            }}
          />
          <select
            className="select select-sm h-10 w-full sm:w-[180px] text-sm text-base-content/70 rounded-md"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="所有录制状态">所有录制状态</option>
            <option value="空闲">空闲</option>
            <option value="录制中">录制中</option>
          </select>
          <select
            className="select select-sm h-10 w-full sm:w-[180px] text-sm text-base-content/70 rounded-md"
            value={spaceFilter}
            onChange={(e) => setSpaceFilter(e.target.value)}
          >
            <option value="所有空间">所有空间</option>
            <option value="A1">A1</option>
            <option value="A2">A2</option>
            <option value="A3">A3</option>
            <option value="A4">A4</option>
          </select>
          <select
            className="select select-sm h-10 w-full sm:w-[180px] text-sm text-base-content/70 rounded-md"
            value={channelStatusFilter}
            onChange={(e) => setChannelStatusFilter(e.target.value)}
          >
            <option value="所有通道状态">所有通道状态</option>
            <option value="正常">正常</option>
            <option value="异常">异常</option>
            <option value="离线">离线</option>
          </select>
          <button
            type="button"
            className="h-10 rounded-md btn btn-outline btn-sm border-base-content/20 text-base-content/70 hover:text-base-content"
            onClick={() => {/* refresh */}}
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5a10 10 0 0 1 18.8-4.3M22 12.5a10 10 0 0 1-18.8 4.2"/>
            </svg>
            刷新
          </button>
        </div>
      </div>
      <div className="flex flex-col flex-1 min-h-0">
        <RecorderTable data={filteredRows} onAction={handleAction} searchTerm={searchTerm} viewMode="table" />
      </div>
      <RecorderModal
        key={editingItem?.id ?? 'add'}
        visible={modalVisible}
        onCancel={() => setModalVisible(false)}
        onConfirm={handleConfirm}
        initialData={editingItem ? {
          name: editingItem.name,
          enabled: editingItem.status === '录制中',
          space: editingItem.space,
          channels: [1, 2, 3, 4].map((id) => {
            const existing = editingItem.channels.find((ch) => ch.id === id);
            return {
              id,
              enabled: existing?.enabled ?? false,
              name: existing?.name ?? '',
              code: existing?.code ?? '',
              primary: existing?.primary ?? false,
              audio: existing?.audio ?? false
            };
          })
        } : undefined}
      />
    </div>
  );
};