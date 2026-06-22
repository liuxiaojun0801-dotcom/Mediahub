import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SearchBar } from '../components/SearchBar';
import { Pagination } from '../components/Pagination';
import { logger, LogEntry } from '../utils/logger';

interface LogPageProps {
  embedded?: boolean;
}

export const LogPage: React.FC<LogPageProps> = ({ embedded = false }) => {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [searchKeyword, setSearchKeyword] = useState('');
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
  const defaultStart = sixMonthsAgo.toISOString().slice(0, 10);
  const defaultEnd = new Date().toISOString().slice(0, 10);

  const [startDate, setStartDate] = useState(defaultStart);
  const [endDate, setEndDate] = useState(defaultEnd);
  const [moduleFilter, setModuleFilter] = useState('所有模块');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const startDateRef = useRef<HTMLInputElement>(null);
  const endDateRef = useRef<HTMLInputElement>(null);

  const displayModule = (module: string) => module === '录像机' ? '录制' : module;

  const refresh = () => {
    setLogs(logger.getAll().filter((entry) => entry.category !== 'system'));
  };

  useEffect(() => {
    (async () => {
      logger.loadFromLocal();
      await logger.loadFromDisk();
      refresh();
    })();
  }, []);

  const filteredLogs = useMemo(() => {
    let result = [...logs].reverse();
    if (searchKeyword) {
      result = result.filter((entry) =>
        entry.message.toLowerCase().includes(searchKeyword.toLowerCase())
      );
    }
    if (moduleFilter !== '所有模块') {
      result = result.filter((entry) => displayModule(entry.module) === moduleFilter);
    }
    if (startDate || endDate) {
      result = result.filter((entry) => {
        const datePart = entry.timestamp.slice(0, 10).replace(/\//g, '-');
        if (startDate && datePart < startDate) return false;
        if (endDate && datePart > endDate) return false;
        return true;
      });
    }
    return result;
  }, [logs, searchKeyword, moduleFilter, startDate, endDate]);

  const totalPages = Math.max(1, Math.ceil(filteredLogs.length / pageSize));
  const paginatedLogs = useMemo(
    () => filteredLogs.slice((currentPage - 1) * pageSize, currentPage * pageSize),
    [filteredLogs, currentPage, pageSize]
  );

  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [totalPages, currentPage]);

  return (
    <div className="flex flex-col h-full gap-6 min-h-0">
{!embedded && (
        <header className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold text-base-content">日志</h1>
        </header>
      )}

      <div className="flex items-center gap-3 flex-wrap">
        <SearchBar
          placeholder="搜索详情描述"
          showDateRange={false}
          showRefresh={false}
          defaultStartDate={defaultStart}
          defaultEndDate={defaultEnd}
          onSearch={(keyword) => {
            setSearchKeyword(keyword);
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
        <select
          className="select select-sm h-10 w-full sm:w-[140px] text-sm text-base-content/70 rounded-md"
          value={moduleFilter}
          onChange={(e) => setModuleFilter(e.target.value)}
        >
          <option value="所有模块">所有模块</option>
          <option value="内容库">内容库</option>
          <option value="录制">录制</option>
          <option value="导出">导出</option>
          <option value="日志">日志</option>
          <option value="自动化">自动化</option>
        </select>
      </div>

      <div className="flex flex-col flex-1 gap-4 min-h-0">
        <div className="flex-1 min-h-0 overflow-x-auto overflow-y-auto">
          <div className="rounded-lg bg-base-100">
            <table className="table w-full text-base">
              <thead>
                <tr className="text-base text-base-content/60">
                  <th className="sticky top-0 z-10 bg-base-100 w-36">级别</th>
                  <th className="sticky top-0 z-10 bg-base-100 w-68">时间</th>
                  <th className="sticky top-0 z-10 bg-base-100 w-48">模块</th>
                  <th className="sticky top-0 z-10 bg-base-100 w-48">账号</th>
                  <th className="sticky top-0 z-10 bg-base-100">详情描述</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-base-content/40">
                      暂无日志记录
                    </td>
                  </tr>
                ) : (
                  paginatedLogs.map((entry) => (
                    <tr key={entry.id} className="transition-colors hover:bg-base-200">
                      <td>
                        <span className={`badge badge-sm gap-1 rounded-sm py-3 text-white ${entry.level === 'error' ? 'bg-red-600/90' : entry.level === 'warn' ? 'bg-yellow-500/90' : 'bg-blue-500/90'}`}>
                          {entry.level === 'error' ? (
                            <><svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>错误</>
                          ) : entry.level === 'warn' ? (
                            <><svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>警告</>
                          ) : (
                            <><svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>信息</>
                          )}
                        </span>
                      </td>
                      <td className="text-base-content">{entry.timestamp}</td>
                      <td className="text-base-content">{displayModule(entry.module)}</td>
                      <td className="text-base-content">{entry.user}</td>
                      <td className="text-base-content">{entry.message}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={filteredLogs.length}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={(size) => { setPageSize(size); setCurrentPage(1); }}
        />
      </div>
    </div>
  );
};