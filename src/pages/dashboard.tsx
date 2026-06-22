import React, { useEffect, useMemo } from 'react';
import { BarChart, Bar, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from 'recharts';
import { logger } from '../utils/logger';
import { recorderStore } from '../data/recorderStore';

// interface MetricItem {
//   label: string;
//   value: string;
//   detail?: string;
// }

const SectionTitle: React.FC<{ title: string }> = ({ title }) => (
  <div className="flex items-center gap-3 mb-1">
    <h2 className="text-[15px] font-semibold text-base-content">{title}</h2>
  </div>
);

// 生成近2周每日录制数据
const today = new Date();
const dailyData = Array.from({ length: 14 }, (_, i) => {
  const date = new Date(today);
  date.setDate(today.getDate() - (13 - i));
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = Math.round((Math.random() * 15 + 40) * 10) / 10;
  const size = Math.round(hours * (Math.random() * 0.6 + 0.7) * 10) / 10;
  return { day: `${month}/${day}`, 时长: hours, 文件大小: size };
});

// 生成近2周内容库数据（50 → 100 递增）
const libraryData = Array.from({ length: 14 }, (_, i) => {
  const date = new Date(today);
  date.setDate(today.getDate() - (13 - i));
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const files = Math.round(50 + (i / 13) * 50);
  const size = Math.round((files / 100 * 40) * 10) / 10;
  return { day: `${month}/${day}`, 文件数: files, 文件大小: size };
});

const LibraryTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ name: string; value: number }>; label?: string }) => {
  if (!active || !payload || !payload[0]) return null;
  const files = payload.find((p) => p.name === '文件数');
  const size = payload.find((p) => p.name === '文件大小');
  return (
    <div className="px-3 py-2 text-sm border shadow-sm rounded-xl border-base-200 bg-base-100">
      <p className="font-medium text-base-content">{label}</p>
      <p className="text-primary">累计文件数：{files?.value ?? '-'} 个</p>
      {size && <p className="text-emerald-500">累计时长：{size.value} 小时</p>}
    </div>
  );
};

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ name: string; value: number }>; label?: string }) => {
  if (!active || !payload || !payload[0]) return null;
  const row = dailyData.find((d) => d.day === label);
  return (
    <div className="px-3 py-2 text-sm border shadow-sm rounded-xl border-base-200 bg-base-100">
      <p className="font-medium text-base-content">{label}</p>
      <p className="text-primary">录制时长：{payload[0]?.value ?? '-'} 小时</p>
      {row && <p className="text-emerald-500">文件大小：{row.文件大小} GB</p>}
    </div>
  );
};

interface DashboardPageProps {
  onNavigate?: (page: string, options?: { statusFilter?: string; channelStatusFilter?: string }) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate }) => {
  useEffect(() => {
    logger.info('系统', '启动', '应用启动');
  }, []);

  const coreMetrics = useMemo(() => {
    const allRecorders = recorderStore.getAll();
    const abnormalCount = allRecorders.filter((r) => r.channelStatus === '异常').length;
    const lastLib = libraryData[libraryData.length - 1] || { 文件数: 0, 文件大小: 0 };
    return [
      { label: "教室数量", value: "24", detail: "间" },
      { label: "录像机数量", value: String(allRecorders.length), detail: "个" },
      { label: "常态化录制的录像机数量", value: String(allRecorders.filter((r) => r.status === '录制中').length), detail: "个" },
      { label: "循环录制时长", value: "2134", detail: "小时（28.6TB）" },
      { label: "内容库时长", value: "588", detail: "小时" },
      { label: "内容库文件数", value: String(lastLib.文件数), detail: "个" },
      { label: "通道异常", value: String(abnormalCount), detail: "个" },
    ];
  }, []);

  return (
  <div className="h-full overflow-y-auto space-y-6">
    <h1 className="text-2xl font-semibold text-base-content">首页</h1>

    {/* 核心数据指标 */}
      <div>
        <SectionTitle title="使用情况" />
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-7 gap-5 mt-4">
          {coreMetrics.map((item, index) => (
            <div
              key={index}
              className={`relative overflow-hidden transition-all duration-200 border-2 rounded-2xl border-base-300 bg-base-100 ${index > 0 ? 'cursor-pointer hover:border-primary/20 hover:shadow-md' : ''}`}
              onClick={index === 1 || index === 3 ? () => onNavigate?.('record') : index === 2 ? () => onNavigate?.('record', { statusFilter: '录制中' }) : index === 5 ? () => onNavigate?.('library') : index === 6 ? () => onNavigate?.('record', { channelStatusFilter: '异常' }) : undefined}
            >


              <div className="p-3 pb-6">
                <div className="mb-2">
                  <span className="text-[12px] font-black text-[#717986]">{item.label}</span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className={`block mt-[9px] text-[24px] leading-none font-bold tracking-tight ${index === 6 ? 'text-red-500' : 'text-base-content'}`}>{item.value}</span>
                  <span className="text-sm text-base-content/40">{item.detail}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 统计图表 — 左右排布 */}
      <SectionTitle title="数据统计" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mt-4">

      {/* 录制统计 */}
      <div>
        <div className="p-6 mt-4 border shadow-sm rounded-xl border-base-200 bg-base-100">
          <div className="flex items-center justify-between mb-12">
            <h2 className="text-[16px] leading-tight font-semibold" style={{ color: 'var(--ink)' }}>录制概况</h2>
            <div className="flex items-center gap-1.5 text-xs text-base-content/50">
              <span className="inline-block w-3 h-3 rounded-sm" style={{ backgroundColor: 'var(--color-primary)' }} />
              录制时长（小时）
            </div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={dailyData} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="oklch(0% 0 0 / 0.08)" />
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: 'oklch(0% 0 0 / 0.5)' }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 40]} hide />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'oklch(0% 0 0 / 0.04)' }} />
              <Bar dataKey="时长" fill="var(--color-primary)" radius={[3, 3, 0, 0]} maxBarSize={48} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 内容库统计 */}
      <div>
        <div className="p-6 mt-4 border shadow-sm rounded-xl border-base-200 bg-base-100">
          <div className="flex items-center justify-between mb-12">
            <h2 className="text-[16px] leading-tight font-semibold" style={{ color: 'var(--ink)' }}>内容库概况</h2>
            <div className="flex items-center gap-4 text-xs text-base-content/50">
              <span className="flex items-center gap-1.5">
                <span className="inline-block w-3 h-3 rounded-sm" style={{ backgroundColor: 'var(--color-primary)' }} />
                累计文件数
              </span>
              <span className="flex items-center gap-1.5">
                <span className="inline-block w-3 h-3 rounded-sm" style={{ backgroundColor: '#10b981' }} />
                累计时长（小时）
              </span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={libraryData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="oklch(0% 0 0 / 0.08)" />
              <XAxis dataKey="day" interval="preserveStartEnd" tick={{ fontSize: 12, fill: 'oklch(0% 0 0 / 0.5)' }} axisLine={false} tickLine={false} />
              <Tooltip content={<LibraryTooltip />} />
              <Area type="monotone" dataKey="文件数" stroke="var(--color-primary)" fill="color-mix(in oklch, var(--color-primary) 15%, transparent)" strokeWidth={2} dot={{ fill: 'var(--color-primary)', r: 3 }} stackId="1" />
              <Area type="monotone" dataKey="文件大小" stroke="#10b981" fill="rgba(16,185,129,0.15)" strokeWidth={2} dot={{ fill: '#10b981', r: 3 }} stackId="2" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
      </div>
  </div>
  );
};
