import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SearchBar } from '../components/SearchBar';
import { ExportTable, ExportRow } from '../components/ExportTable';
import { logger } from '../utils/logger';

const initialExports: ExportRow[] = [
  { id: '1', createTime: '2025/09/03 9:00', status: '生成中', name: '财务报告 Financial Reporting', duration: '-', fileSize: '-', generateTime: '-' },
  { id: '2', createTime: '2025/09/03 9:00', status: '已完成', name: '组织行为学', duration: '2:00:43', fileSize: '1.6 GB', generateTime: '2025/09/03 15:00' },
  { id: '3', createTime: '2025/09/03 9:00', status: '失败', name: '组织行为学', duration: '2:00:43', fileSize: '-', generateTime: '2025/09/03 15:00' },
  { id: '4', createTime: '2026/05/20 14:30', status: '已完成', name: '市场营销方案汇报', duration: '1:15:30', fileSize: '856 MB', generateTime: '2026/05/20 16:00' },
  { id: '5', createTime: '2026/05/21 10:15', status: '已完成', name: '产品需求评审会议', duration: '0:45:22', fileSize: '423 MB', generateTime: '2026/05/21 11:30' },
  { id: '6', createTime: '2026/05/22 08:00', status: '已完成', name: '周度项目进度同步', duration: '1:30:15', fileSize: '1.2 GB', generateTime: '2026/05/22 10:00' },
  { id: '7', createTime: '2026/05/23 16:45', status: '已完成', name: '安全合规培训录像', duration: '2:15:40', fileSize: '2.1 GB', generateTime: '2026/05/23 19:30' },
  { id: '8', createTime: '2026/05/24 13:20', status: '已完成', name: '客户技术交流会议', duration: '1:05:18', fileSize: '680 MB', generateTime: '2026/05/24 14:40' },
];

const STORAGE_KEY = 'mediahub_exports';
const VERSION_KEY = 'mediahub_exports_version';
const CURRENT_VERSION = 2;

function loadExports(): ExportRow[] {
  try {
    const version = parseInt(localStorage.getItem(VERSION_KEY) || '0', 10);
    if (version < CURRENT_VERSION) {
      // 鐗堟湰杩囨棫锛岀敤鍒濆鏁版嵁瑕嗙洊
      localStorage.setItem(VERSION_KEY, String(CURRENT_VERSION));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initialExports));
      return [...initialExports];
    }
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return JSON.parse(stored);
  } catch { /* ignore */ }
  return [...initialExports];
}

export const ExportPage: React.FC = () => {
  const [exportRows, setExportRows] = useState<ExportRow[]>(loadExports);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(exportRows)); } catch { /* ignore */ }
  }, [exportRows]);

  const handleAction = (action: string, item: ExportRow) => {
    if (action === '下载') {
      alert(`下载 ${item.name}`);
      logger.operation('导出', '下载', `下载导出文件 ${item.name}`);
    }
    if (action === '重命名') {
      const newName = prompt('请输入新的内容名称', item.name);
      if (newName) {
        setExportRows((prev) => prev.map((row) => (row.id === item.id ? { ...row, name: newName } : row)));
        logger.operation('导出', '重命名', `重命名导出 ${item.name} → ${newName}`);
      }
    }
    if (action === '删除') {
      if (window.confirm(`确定删除 ${item.name} 吗？`)) {
        setExportRows((prev) => prev.filter((row) => row.id !== item.id));
        logger.operation('导出', '删除', `删除导出记录 ${item.name}`);
      }
    }
  };

  const [keyword, setKeyword] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const startDateRef = useRef<HTMLInputElement>(null);
  const endDateRef = useRef<HTMLInputElement>(null);

  const filteredRows = useMemo(
    () => exportRows
      .filter((row) => {
        const matchesName = row.name.toLowerCase().includes(keyword.toLowerCase());
        if (!startDate && !endDate) return matchesName;
        if (row.generateTime === '-') return false;
        const genDate = row.generateTime.split(' ')[0];
        if (startDate && genDate < startDate) return false;
        if (endDate && genDate > endDate) return false;
        return matchesName;
      })
      .sort((a, b) => {
        const dateA = new Date(a.createTime.replace(/(\d{4})\/(\d{1,2})\/(\d{1,2})/, '$1-$2-$3')).getTime();
        const dateB = new Date(b.createTime.replace(/(\d{4})\/(\d{1,2})\/(\d{1,2})/, '$1-$2-$3')).getTime();
        return dateB - dateA;
      }),
    [exportRows, keyword, startDate, endDate]
  );

  return (
    <div className="flex flex-col h-full gap-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-base-content">导出</h1>
      </header>
      <div className="flex items-center gap-3 flex-wrap">
        <SearchBar
          placeholder="搜索内容名称"
          showDateRange={false}
          showRefresh={false}
          onSearch={(keyword) => {
            setKeyword(keyword);
          }}
        />
        <div className="flex items-center gap-2 h-10 px-3 rounded-md bg-base-100 input input-bordered group">
          <div className="flex-1 cursor-pointer" onClick={() => startDateRef.current?.showPicker()}>
            <input
              ref={startDateRef}
              type="date"
              className="w-full text-sm bg-transparent outline-none text-base-content/70 cursor-pointer"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
          <span className="text-base-content/40 shrink-0">—</span>
          <div className="flex-1 cursor-pointer" onClick={() => endDateRef.current?.showPicker()}>
            <input
              ref={endDateRef}
              type="date"
              className="w-full text-sm bg-transparent outline-none text-base-content/70 cursor-pointer"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
          <button
            type="button"
            className="opacity-0 group-hover:opacity-100 rounded-full text-base-content/40 hover:text-base-content hover:bg-base-300 transition-all size-5 flex items-center justify-center"
            onClick={() => { setStartDate(''); setEndDate(''); }}
          >
            <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12"/>
            </svg>
          </button>
        </div>
        <button
          type="button"
          className="btn btn-outline btn-sm h-10 border-base-content/20 text-base-content/70 hover:text-base-content rounded-md"
          onClick={() => {/* refresh */}}
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5a10 10 0 0 1 18.8-4.3M22 12.5a10 10 0 0 1-18.8 4.2"/>
          </svg>
          刷新
          </button>
      </div>
      <ExportTable data={filteredRows} onAction={handleAction} viewMode="table" />
    </div>
  );
};
