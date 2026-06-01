import React, { useEffect, useState } from 'react';

interface SearchBarProps {
  placeholder?: string;
  showDateRange?: boolean;
  showRefresh?: boolean;
  defaultStartDate?: string;
  defaultEndDate?: string;
  onSearch: (keyword: string, startDate: string, endDate: string) => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  placeholder = '搜索...',
  showDateRange = true,
  showRefresh = true,
  defaultStartDate = '',
  defaultEndDate = '',
  onSearch,
}) => {
  const [keyword, setKeyword] = useState('');
  const [startDate, setStartDate] = useState(defaultStartDate);
  const [endDate, setEndDate] = useState(defaultEndDate);

  useEffect(() => {
    onSearch(keyword, startDate, endDate);
  }, [keyword, startDate, endDate, onSearch]);

  const handleDateChange = (type: 'start' | 'end', value: string) => {
    if (type === 'start') {
      setStartDate(value);
      if (endDate && value > endDate) setEndDate(value);
    } else {
      setEndDate(value);
      if (startDate && value < startDate) setStartDate(value);
    }
  };

  const handleRefresh = () => {
    onSearch(keyword, startDate, endDate);
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* 搜索输入框 */}
      <label className="flex items-center gap-2 h-10 px-3 rounded-md bg-base-100 input input-bordered">
        <svg className="w-5 h-5 opacity-40 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
        </svg>
        <input
          type="search"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder={placeholder}
          className="w-full md:w-60 bg-transparent text-sm outline-none text-base-content placeholder:text-base-content/50"
        />
      </label>

      {/* 日期范围 */}
      {showDateRange && (
        <div className="flex items-center gap-2 h-10 px-3 rounded-md bg-base-100 border border-base-200 shadow-sm">
          <input
            type="date"
            className="text-sm bg-transparent outline-none text-base-content/70 w-full md:w-32"
            value={startDate}
            onChange={(e) => handleDateChange('start', e.target.value)}
          />
          <span className="text-base-content/40 shrink-0">—</span>
          <input
            type="date"
            className="text-sm bg-transparent outline-none text-base-content/70 w-full md:w-32"
            value={endDate}
            onChange={(e) => handleDateChange('end', e.target.value)}
          />
        </div>
      )}

      {/* 刷新按钮 */}
      {showRefresh && (
        <button
          type="button"
          className="btn btn-soft btn-sm h-10 border-base-200 text-base-content/70 hover:text-base-content"
          onClick={handleRefresh}
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5a10 10 0 0 1 18.8-4.3M22 12.5a10 10 0 0 1-18.8 4.2"/>
          </svg>
          刷新
        </button>
      )}
    </div>
  );
};
