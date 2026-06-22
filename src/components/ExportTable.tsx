import React, { useEffect, useMemo, useState } from 'react';
import { ActionMenu } from './ActionMenu';
import { Pagination } from './Pagination';

export interface ExportRow {
  id: string;
  createTime: string;
  status: string;
  name: string;
  duration: string;
  fileSize: string;
  generateTime: string;
}

interface ExportTableProps {
  data: ExportRow[];
  onAction: (action: string, item: ExportRow) => void;
  viewMode: 'table' | 'card';
}

export const ExportTable: React.FC<ExportTableProps> = ({ data, onAction, viewMode }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [menuVisible, setMenuVisible] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'info' | 'error' } | null>(null);
  const [menuPosition, setMenuPosition] = useState({ x: 0, y: 0 });
  const [menuItems, setMenuItems] = useState<Array<{ label: string; danger?: boolean }>>([]);
  const [selectedItem, setSelectedItem] = useState<ExportRow | null>(null);

  const totalPages = Math.max(1, Math.ceil(data.length / pageSize));
  const paginatedData = useMemo(
    () => data.slice((currentPage - 1) * pageSize, currentPage * pageSize),
    [data, currentPage, pageSize]
  );

  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [totalPages, currentPage]);

  const handleActionClick = (event: React.MouseEvent<HTMLButtonElement>, item: ExportRow) => {
    event.stopPropagation();
    const rect = (event.target as HTMLElement).getBoundingClientRect();
    const actions = item.status === '生成中'
      ? [{ label: '删除', danger: true }]
      : [
          { label: '下载' },
          { label: '重命名' },
          { label: '删除', danger: true }
        ];

    setMenuItems(actions);
    setMenuPosition({ x: rect.left, y: rect.bottom + 4 });
    setSelectedItem(item);
    setMenuVisible(true);
  };

  const handleMenuSelect = (action: string) => {
    if (selectedItem) {
      onAction(action, selectedItem);
    }
    setMenuVisible(false);
  };

  const handleNameClick = (item: ExportRow) => {
    if (item.status === '生成中') {
      setToast({ message: '正在生成中，请稍等', type: 'info' });
      setTimeout(() => setToast(null), 3000);
      return;
    }
    if (item.status === '失败') {
      setToast({ message: '已失败，无法播放', type: 'error' });
      setTimeout(() => setToast(null), 3000);
      return;
    }
    window.open(`/src/pages/exportVideoPage.html?name=${encodeURIComponent(item.name)}&createTime=${encodeURIComponent(item.createTime)}`, '_blank');
  };

  const renderCards = () => (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {paginatedData.map((item) => (
        <div key={item.id} className="relative p-4 border shadow-sm rounded-xl border-base-200 bg-base-100 hover:bg-base-200">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className={`text-xl font-semibold text-primary ${item.status === '已完成' ? 'cursor-pointer' : ''}`} onClick={() => handleNameClick(item)}>
                {item.name}
                <span className={`ml-2 badge badge-sm text-white w-14 h-6 rounded-sm ${item.status === '生成中' ? 'bg-green-700' : item.status === '失败' ? 'bg-red-700' : 'bg-sky-600'}`}>
                  {item.status}
                </span>
              </h3>
              <p className="text-sm text-base-content/60">创建于 {item.createTime}</p>
            </div>
            <button
              className="btn btn-ghost btn-sm"
              onClick={(e) => handleActionClick(e, item)}
            >
              ⋮
            </button>
          </div>
          <div className="mt-3 space-y-1 text-sm">
            <p>时长：{item.duration}</p>
            <p>文件大小：{item.fileSize}</p>
            <p>视频生成时间：{item.generateTime}</p>
          </div>
        </div>
      ))}
    </div>
  );

  const renderTable = () => (
    <div className="rounded-lg bg-base-100">
      <table className="table w-full select-none whitespace-nowrap text-base">
        <thead>
          <tr className="text-base text-base-content/60">
            <th className="sticky top-0 z-10 bg-base-100 text-left w-36">导出创建时间</th>
            <th className="sticky top-0 z-10 bg-base-100 w-24 text-left">任务状态</th>
            <th className="sticky top-0 z-10 bg-base-100 text-left">内容名称</th>
            <th className="sticky top-0 z-10 bg-base-100 w-24 text-left">时长</th>
            <th className="sticky top-0 z-10 bg-base-100 w-24 text-left">文件大小</th>
            <th className="sticky top-0 z-10 bg-base-100 text-left w-36">视频生成时间</th>
            <th className="sticky top-0 z-10 bg-base-100 w-20 text-left">操作</th>
          </tr>
        </thead>
        <tbody>
          {paginatedData.map((item) => (
          <tr key={item.id} className="transition-colors hover:bg-base-200">
            <td className="text-base-content">{item.createTime}</td>
            <td>
              <span className={`badge badge-sm text-center text-white w-14 h-6 rounded-sm ${item.status === '生成中' ? 'bg-green-700' : item.status === '失败' ? 'bg-red-700' : 'bg-sky-600'}`}>
                {item.status}
              </span>
            </td>
            <td
              className={`font-medium text-primary ${item.status === '已完成' ? 'cursor-pointer hover:text-primary/80' : ''}`}
              onClick={() => handleNameClick(item)}
            >
              {item.name}
            </td>
            <td className="text-base-content">{item.duration}</td>
            <td className="text-base-content">{item.fileSize}</td>
            <td className="text-base-content">{item.generateTime}</td>
            <td>
              <button
                className="btn btn-ghost btn-sm text-base-content hover:text-base-content"
                onClick={(e) => handleActionClick(e, item)}
              >
                ⋮
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
    </div>
  );

  return (
    <div className="flex flex-col flex-1 gap-4 min-h-0">
      <div className="flex-1 min-h-0 overflow-x-auto overflow-y-auto">
        {viewMode === 'table' ? renderTable() : renderCards()}
      </div>

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={data.length}
        pageSize={pageSize}
        onPageChange={setCurrentPage}
        onPageSizeChange={(size) => { setPageSize(size); setCurrentPage(1); }}
      />

      <ActionMenu
        visible={menuVisible}
        position={menuPosition}
        items={menuItems}
        onSelect={handleMenuSelect}
        onClose={() => setMenuVisible(false)}
      />

      {toast && (
        <div className="z-50 toast toast-top toast-center">
          <div className="px-4 py-2 text-sm rounded-lg shadow-lg" style={{ backgroundColor: toast.type === 'error' ? '#dc2626' : 'var(--color-primary)', color: '#fff' }}>{toast.message}</div>
        </div>
      )}
    </div>
  );
};