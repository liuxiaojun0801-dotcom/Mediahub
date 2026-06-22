import React, { useEffect, useMemo, useState } from 'react';
import { ActionMenu } from './ActionMenu';
import { Pagination } from './Pagination';

/* ─── LibraryHeader ─── */

export const LibraryHeader: React.FC = () => (
  <header className="flex items-center justify-between">
    <div>
      <h1 className="text-2xl font-semibold text-base-content">内容库</h1>
    </div>
  </header>
);

/* ─── LibraryTable ─── */

export interface LibraryRow {
  id: string;
  createdAt: string;
  name: string;
  startTime: string;
  duration: string;
}

interface LibraryTableProps {
  data: LibraryRow[];
  onAction: (action: string, item: LibraryRow) => void;
  viewMode: 'table' | 'card';
}

const PAGE_SIZE = 50;

export const LibraryTable: React.FC<LibraryTableProps> = ({ data, onAction, viewMode }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(PAGE_SIZE);
  const [menuVisible, setMenuVisible] = useState(false);
  const [menuPosition, setMenuPosition] = useState({ x: 0, y: 0 });
  const [menuItems, setMenuItems] = useState<Array<{ label: string; danger?: boolean }>>([]);
  const [selectedItem, setSelectedItem] = useState<LibraryRow | null>(null);

  const totalPages = Math.max(1, Math.ceil(data.length / pageSize));
  const paginatedData = useMemo(
    () => data.slice((currentPage - 1) * pageSize, currentPage * pageSize),
    [data, currentPage, pageSize]
  );

  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [totalPages, currentPage]);

  const handleActionClick = (event: React.MouseEvent<HTMLButtonElement>, item: LibraryRow) => {
    event.stopPropagation();
    const rect = (event.target as HTMLElement).getBoundingClientRect();
    const actions = [
      { label: '导出' },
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

  const handleNameClick = (name: string, startTime?: string) => {
    const params = new URLSearchParams({ name });
    if (startTime) params.set('startTime', startTime);
    window.open(`/src/pages/libraryVideoPage.html?${params.toString()}`, '_blank');
  };

  const renderCards = () => (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {paginatedData.map((item) => (
        <div key={item.id} className="relative p-4 border shadow-sm rounded-xl border-base-200 bg-base-100 hover:bg-base-200">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-xl font-semibold cursor-pointer text-primary" onClick={() => handleNameClick(item.name, item.startTime)}>
                {item.name}
              </h3>
              <p className="text-sm text-base-content/60">{item.startTime}</p>
            </div>
            <button
              className="btn btn-ghost btn-sm"
              onClick={(e) => handleActionClick(e, item)}
            >
              ⋮
            </button>
          </div>
          <p className="mt-3 text-sm">内容创建时间：{item.createdAt}</p>
          <p className="text-sm">时长：{item.duration}</p>
        </div>
      ))}
    </div>
  );

  return (
    <div className="flex flex-col flex-1 gap-4 min-h-0">
      <div className="flex-1 min-h-0 overflow-x-auto overflow-y-auto">
        {viewMode === 'table' ? (
        <div className="rounded-lg bg-base-100">
          <table className="table w-full select-none whitespace-nowrap text-base">
            <thead>
              <tr className="text-base text-base-content/60">
                <th className="sticky top-0 z-10 bg-base-100 text-left w-36">内容创建时间</th>
                <th className="sticky top-0 z-10 bg-base-100 text-left">内容名称</th>
                <th className="sticky top-0 z-10 bg-base-100 text-left w-36">视频录制开始时间</th>
                <th className="sticky top-0 z-10 bg-base-100 w-24 text-left">时长</th>
                <th className="sticky top-0 z-10 bg-base-100 w-20 text-left">操作</th>
              </tr>
            </thead>
            <tbody>
              {paginatedData.map((item) => (
                <tr key={item.id} className="transition-colors hover:bg-base-200">
                  <td className="text-base-content">{item.createdAt}</td>
                  <td
                    className="font-medium cursor-pointer text-primary hover:text-primary/80"
                    onClick={() => handleNameClick(item.name, item.startTime)}
                  >
                    {item.name}
                  </td>
                  <td>{item.startTime}</td>
                  <td className="text-base-content">{item.duration}</td>
                  <td>
                    <button
                      className="btn btn-ghost btn-sm text-base-content/50 hover:text-base-content"
                      onClick={(e) => handleActionClick(e, item)}
                    >
                      ⋮
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <ActionMenu
            visible={menuVisible}
            position={menuPosition}
            items={menuItems}
            onSelect={handleMenuSelect}
            onClose={() => setMenuVisible(false)}
          />
        </div>
      ) : (
        <>
          {renderCards()}
          <ActionMenu
            visible={menuVisible}
            position={menuPosition}
            items={menuItems}
            onSelect={handleMenuSelect}
            onClose={() => setMenuVisible(false)}
          />
        </>
      )}
      </div>

      <Pagination
      currentPage={currentPage}
      totalPages={totalPages}
      totalItems={data.length}
      pageSize={pageSize}
      onPageChange={(page) => {
        setCurrentPage(page);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }}
      onPageSizeChange={(size) => {
        setPageSize(size);
        setCurrentPage(1);
      }}
    />
    </div>
  );
};
