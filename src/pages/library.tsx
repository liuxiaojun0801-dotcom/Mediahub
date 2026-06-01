import React, { useEffect, useMemo, useRef, useState } from 'react';
import { LibraryHeader, LibraryTable, LibraryRow } from '../components/LibraryComponents';
import { SearchBar } from '../components/SearchBar';
import { logger } from '../utils/logger';

const initialRows: LibraryRow[] = [
  { id: '1', createdAt: '2025/11/13 09:05', name: '内容库实体录像', startTime: '2025/11/13 09:00', duration: '00:45:12' },
  { id: '2', createdAt: '2025/11/13 08:25', name: '内容库实体录像', startTime: '2025/11/13 08:20', duration: '01:12:36' },
  { id: '3', createdAt: '2025/11/12 21:15', name: '内容库实体录像', startTime: '2025/11/12 21:10', duration: '02:30:00' },
  { id: '4', createdAt: '2025/11/12 20:50', name: '内容库实体录像', startTime: '2025/11/12 20:45', duration: '00:59:45' },
  { id: '5', createdAt: '2025/11/11 09:05', name: '内容库实体录像', startTime: '2025/11/11 09:00', duration: '00:45:12' },
  { id: '6', createdAt: '2025/11/11 08:25', name: '内容库实体录像', startTime: '2025/11/11 08:20', duration: '01:12:36' },
  { id: '7', createdAt: '2025/11/10 21:15', name: '内容库实体录像', startTime: '2025/11/10 21:10', duration: '02:30:00' },
  { id: '8', createdAt: '2025/11/10 20:50', name: '内容库实体录像', startTime: '2025/11/10 20:45', duration: '00:59:45' },
  { id: '9', createdAt: '2025/11/09 09:05', name: '内容库实体录像', startTime: '2025/11/09 09:00', duration: '00:45:12' },
  { id: '10', createdAt: '2025/11/09 08:25', name: '内容库实体录像0', startTime: '2025/11/09 08:20', duration: '01:12:36' },
  { id: '11', createdAt: '2025/11/08 21:15', name: '内容库实体录像1', startTime: '2025/11/08 21:10', duration: '02:30:00' },
  { id: '12', createdAt: '2025/11/08 20:50', name: '内容库实体录像2', startTime: '2025/11/08 20:45', duration: '00:59:45' },
  { id: '13', createdAt: '2025/11/07 09:05', name: '内容库实体录像3', startTime: '2025/11/07 09:00', duration: '00:45:12' },
  { id: '14', createdAt: '2025/11/07 08:25', name: '内容库实体录像4', startTime: '2025/11/07 08:20', duration: '01:12:36' },
  { id: '15', createdAt: '2025/11/06 21:15', name: '内容库实体录像5', startTime: '2025/11/06 21:10', duration: '02:30:00' },
  { id: '16', createdAt: '2025/11/06 20:50', name: '内容库实体录像6', startTime: '2025/11/06 20:45', duration: '00:59:45' },
];

const STORAGE_KEY = 'mediahub_library';
const VERSION_KEY = 'mediahub_library_version';
const CURRENT_VERSION = 2;

function loadRows(): LibraryRow[] {
  try {
    const version = parseInt(localStorage.getItem(VERSION_KEY) || '0', 10);
    if (version < CURRENT_VERSION) {
      localStorage.setItem(VERSION_KEY, String(CURRENT_VERSION));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initialRows));
      return [...initialRows];
    }
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return JSON.parse(stored);
  } catch { /* ignore */ }
  return [...initialRows];
}

export const LibraryPage: React.FC = () => {
  const [rows, setRows] = useState<LibraryRow[]>(loadRows);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(rows)); } catch { /* ignore */ }
  }, [rows]);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const startDateRef = useRef<HTMLInputElement>(null);
  const endDateRef = useRef<HTMLInputElement>(null);
  const [renameTarget, setRenameTarget] = useState<LibraryRow | null>(null);
  const [renameValue, setRenameValue] = useState('');

  const handleAction = (action: string, item: LibraryRow) => {
    if (action === '重命名') {
      setRenameTarget(item);
      setRenameValue(item.name);
    }
    if (action === '导出') {
      alert(`导出 ${item.name}`);
      logger.operation('内容库', '导出', `导出内容 ${item.name}`);
    }
    if (action === '删除') {
      if (window.confirm(`确定删除 ${item.name} 吗？`)) {
        setRows((prev) => prev.filter((r) => r.id !== item.id));
        logger.operation('内容库', '删除', `删除内容 ${item.name}`);
      }
    }
  };

  const handleRenameConfirm = () => {
    if (renameTarget && renameValue.trim()) {
      setRows((prev) => prev.map((r) => (r.id === renameTarget.id ? { ...r, name: renameValue.trim() } : r)));
      logger.operation('内容库', '重命名', `重命名内容 ${renameTarget.name} → ${renameValue.trim()}`);
    }
    setRenameTarget(null);
    setRenameValue('');
  };

  const filteredRows = useMemo(() => {
    return rows.filter((item) => {
      if (!item.name.toLowerCase().includes(searchTerm.toLowerCase())) return false;
      if (startDate || endDate) {
        const datePart = item.createdAt.slice(0, 10).replace(/\//g, '-');
        if (startDate && datePart < startDate) return false;
        if (endDate && datePart > endDate) return false;
      }
      return true;
    });
  }, [rows, searchTerm, startDate, endDate]);

  return (
    <div className="flex flex-col h-full gap-6">
      <LibraryHeader />
      <div className="flex flex-wrap items-center gap-3">
        <SearchBar
          placeholder="搜索内容名称"
          showDateRange={false}
          showRefresh={false}
          onSearch={(keyword) => {
            setSearchTerm(keyword);
          }}
        />
        <div className="flex items-center h-10 gap-2 px-3 rounded-md bg-base-100 input input-bordered group">
          <div className="flex-1 cursor-pointer" onClick={() => startDateRef.current?.showPicker()}>
            <input
              ref={startDateRef}
              type="date"
              className="w-full text-sm bg-transparent outline-none cursor-pointer text-base-content/70"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
          <span className="text-base-content/40 shrink-0">—</span>
          <div className="flex-1 cursor-pointer" onClick={() => endDateRef.current?.showPicker()}>
            <input
              ref={endDateRef}
              type="date"
              className="w-full text-sm bg-transparent outline-none cursor-pointer text-base-content/70"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
          <button
            type="button"
            className="flex items-center justify-center transition-all rounded-full opacity-0 group-hover:opacity-100 text-base-content/40 hover:text-base-content hover:bg-base-300 size-5"
            onClick={() => { setStartDate(''); setEndDate(''); }}
          >
            <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12"/>
            </svg>
          </button>
        </div>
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
      <LibraryTable data={filteredRows} onAction={handleAction} viewMode="table" />

      {renameTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={() => { setRenameTarget(null); setRenameValue(''); }}>
          <div className="p-6 shadow-xl w-96 rounded-xl bg-base-100" onClick={(e) => e.stopPropagation()}>
            <h3 className="mb-4 text-lg font-semibold text-base-content">重命名</h3>
            <input
              className="w-full px-3 py-2 text-sm border rounded-lg outline-none border-base-300 bg-base-100 text-base-content focus:border-primary"
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              autoFocus
              onKeyDown={(e) => { if (e.key === 'Enter') handleRenameConfirm(); }}
            />
            <div className="flex justify-end gap-2 mt-4">
              <button
                className="px-4 py-2 text-sm rounded-lg text-base-content/70 hover:bg-base-200"
                onClick={() => { setRenameTarget(null); setRenameValue(''); }}
              >
                鍙栨秷
              </button>
              <button
                className="px-4 py-2 text-sm text-white rounded-lg bg-primary hover:bg-primary/90"
                onClick={handleRenameConfirm}
              >
                纭畾
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
