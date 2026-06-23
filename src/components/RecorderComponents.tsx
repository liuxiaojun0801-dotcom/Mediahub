import React, { useEffect, useMemo, useState } from 'react';
import { ActionMenu } from './ActionMenu';
import { Pagination } from './Pagination';

/* ─── RecorderHeader ─── */

interface RecorderHeaderProps {
  onAdd: () => void;
}

export const RecorderHeader: React.FC<RecorderHeaderProps> = ({ onAdd }) => (
  <header className="relative">
    <h1 className="text-2xl font-semibold text-base-content">录制管理</h1>
    <button
      type="button"
      className="text-[14px] text-primary-content bg-primary rounded-lg btn w-31 h-9 hover:bg-primary/90 absolute right-0 bottom-0"
      onClick={onAdd}
    >
      + 添加录像机
    </button>
  </header>
);

/* ─── RecorderTable ─── */

export interface RecorderItem {
  id: string;
  name: string;
  status: string;
  channels: Array<{ id: number; enabled: boolean; name?: string; code?: string; primary?: boolean; audio?: boolean; source?: string }>;
  space: string;
  channelStatus: string;
}

interface RecorderTableProps {
  data: RecorderItem[];
  onAction: (action: string, item: RecorderItem) => void;
  searchTerm: string;
  viewMode: 'table' | 'card';
}

export const RecorderTable: React.FC<RecorderTableProps> = ({ data, onAction, searchTerm, viewMode }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [menuVisible, setMenuVisible] = useState(false);
  const [menuPosition, setMenuPosition] = useState({ x: 0, y: 0 });
  const [menuItems, setMenuItems] = useState<Array<{ label: string; danger?: boolean }>>([]);
  const [selectedItem, setSelectedItem] = useState<RecorderItem | null>(null);

  const filteredData = useMemo(
    () => data.filter((item) =>
      item.name.toLowerCase().includes(searchTerm.toLowerCase())
    ),
    [data, searchTerm]
  );

  const totalPages = Math.max(1, Math.ceil(filteredData.length / pageSize));
  const paginatedData = useMemo(
    () => filteredData.slice((currentPage - 1) * pageSize, currentPage * pageSize),
    [filteredData, currentPage, pageSize]
  );

  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [totalPages, currentPage]);

  const handleActionClick = (event: React.MouseEvent<HTMLButtonElement>, item: RecorderItem) => {
    event.stopPropagation();
    const rect = (event.target as HTMLElement).getBoundingClientRect();
    setMenuItems([
      { label: '编辑' },
      { label: '下载' },
      { label: '删除', danger: true }
    ]);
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

  const renderTable = () => (
    <div className="rounded-lg bg-base-100">
      <table className="table w-full text-base">
        <thead>
          <tr className="text-base text-base-content/60">
            <th className="sticky top-0 z-10 bg-base-100 w-24 text-left">录制状态</th>
            <th className="sticky top-0 z-10 bg-base-100 text-left">录像机名称</th>
            <th className="sticky top-0 z-10 bg-base-100 text-left w-28">所属空间</th>
            <th className="sticky top-0 z-10 bg-base-100 w-24 text-left">通道状态</th>
            <th className="sticky top-0 z-10 bg-base-100 w-24 text-left">通道数量</th>
            <th className="sticky top-0 z-10 bg-base-100 w-20 text-left">操作</th>
          </tr>
        </thead>
        <tbody>
          {paginatedData.map((item) => (
            <tr key={item.id} className="transition-colors hover:bg-base-200">
              <td>
                <span className={`badge badge-sm text-center text-white w-14 h-6 rounded-sm ${item.status === '录制中' ? 'bg-[#008236]' : 'bg-[#0084D1]'}`}>
                  {item.status}
                </span>
              </td>
              <td className="font-medium cursor-pointer text-primary hover:text-primary/80" onClick={() => window.open(`/src/pages/videoPage.html?name=${encodeURIComponent(item.name)}`, '_blank')}>
                {item.name}
              </td>
              <td className="text-base-content">{item.space}</td>
              <td>
                <span className="inline-flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${item.channelStatus === '正常' ? 'bg-green-500' : item.channelStatus === '异常' ? 'bg-red-500' : 'bg-gray-400'}`} />
                  <span className="text-base">{item.channelStatus}</span>
                </span>
              </td>
              <td>
                <span className="text-base-content">{item.channels.length}</span>
              </td>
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

  const renderCards = () => (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {paginatedData.map((item) => (
        <div key={item.id} className="relative p-4 border shadow-sm rounded-xl border-base-200 bg-base-100 hover:bg-base-200">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-xl font-semibold cursor-pointer text-primary" onClick={() => window.open(`/src/pages/videoPage.html?name=${encodeURIComponent(item.name)}`, '_blank')}>
                {item.name}
                <span className={`ml-2 badge badge-sm text-white w-14 h-6 rounded-xs ${item.status === '录制中' ? 'bg-[#008236]' : 'bg-[#0084D1]'}`}>
                  {item.status}
                </span>
              </h3>
            </div>
            <button
              className="action-btn btn btn-ghost btn-sm"
              onClick={(e) => handleActionClick(e, item)}
            >
              ⋮
            </button>
          </div>
          <p className="mt-2 text-sm">所属空间：{item.space}</p>
          <p className="mt-2 text-sm">通道数量：{item.channels.length}</p>
          <p className="mt-2 text-sm">通道状态：
            <span className="inline-flex items-center gap-1">
              <span className={`w-2 h-2 rounded-full ${item.channelStatus === '正常' ? 'bg-green-500' : item.channelStatus === '异常' ? 'bg-red-500' : 'bg-gray-400'}`} />
              <span>{item.channelStatus}</span>
            </span>
          </p>
        </div>
      ))}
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
        totalItems={filteredData.length}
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
    </div>
  );
};
