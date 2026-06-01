import React, { useEffect, useMemo, useState } from 'react';

interface DownloadFile {
  time: string;
  name: string;
  duration: string;
  size: string;
  channelNo: number;
  channelName: string;
}

export const DownloadTable: React.FC = () => {
  const [selectedFiles, setSelectedFiles] = useState<number[]>([]);
  const [recorder, setRecorder] = useState('');
  const [channel, setChannel] = useState('all');
  const [recordDate, setRecordDate] = useState(() => new Date().toISOString().split('T')[0]);

  const files: DownloadFile[] = useMemo(
    () => [
      { time: '05:34:00', name: '20251114010012', duration: '26:00', size: '497 MB', channelNo: 1, channelName: '全景' },
      { time: '05:34:00', name: '20251114010011', duration: '26:00', size: '497 MB', channelNo: 2, channelName: '课件' },
      { time: '04:00:00', name: '20251114010010', duration: '1:00:00', size: '1024 MB', channelNo: 3, channelName: '音频' },
      { time: '04:00:00', name: '20251114010009', duration: '1:00:00', size: '1024 MB', channelNo: 4, channelName: '全景、课件' },
      { time: '03:34:00', name: '20251114010008', duration: '1:00:00', size: '497 MB', channelNo: 1, channelName: '全景' },
      { time: '03:34:00', name: '20251114010007', duration: '1:00:00', size: '497 MB', channelNo: 2, channelName: '课件' },
      { time: '02:00:00', name: '20251114010006', duration: '1:00:00', size: '1024 MB', channelNo: 3, channelName: '音频' },
      { time: '02:00:00', name: '20251114010005', duration: '1:00:00', size: '1024 MB', channelNo: 4, channelName: '全景、课件' },
      { time: '01:34:00', name: '20251114010004', duration: '1:00:00', size: '497 MB', channelNo: 1, channelName: '全景' },
      { time: '01:34:00', name: '20251114010003', duration: '1:00:00', size: '497 MB', channelNo: 2, channelName: '课件' },
      { time: '00:00:00', name: '20251114010002', duration: '1:00:00', size: '1024 MB', channelNo: 3, channelName: '音频' },
      { time: '00:00:00', name: '20251114010001', duration: '1:00:00', size: '1024 MB', channelNo: 4, channelName: '全景、课件' }
    ],
    []
  );

  const filteredFiles = useMemo(
    () => files.filter((file) => {
      const recorderMatch = !recorder;
      const channelMatch = channel === 'all' || file.channelNo.toString() === channel;
      return recorderMatch && channelMatch;
    }),
    [files, recorder, channel]
  );

  const handleSelectAll = (checked: boolean) => {
    setSelectedFiles(checked ? filteredFiles.map((_, index) => index) : []);
  };

  const handleCheckboxChange = (index: number, checked: boolean) => {
    setSelectedFiles((prev) =>
      checked ? [...prev, index] : prev.filter((idx) => idx !== index)
    );
  };

  const handleDownload = () => {
    alert(`下载 ${selectedFiles.length} 个文件`);
  };

  useEffect(() => {
    const queryParams = new URLSearchParams(window.location.search);
    const defaultRecorder = queryParams.get('download');
    if (defaultRecorder) {
      setRecorder(defaultRecorder);
    }
  }, []);

  return (
    <div className="flex flex-col min-h-screen bg-base-200">
      <header className="flex w-full px-10 shadow-sm bg-base-100 min-h-20 navbar">
        <div className="flex items-center gap-2 text-base-content">
          <img src="/src/assets/logo.svg" alt="Mediahub Logo" className="w-6 h-6 rounded" />
          <span className="text-xl font-bold">Mediahub</span>
          <span className="text-xl font-normal">|</span>
          <span className="text-xl font-bold">录像下载</span>
        </div>
      </header>
      <div className="flex flex-col gap-4 px-10 py-5">
        <div className="flex items-center justify-between w-full">
          <div className="flex flex-1 gap-2 mb-5 flex-wrap">
            <select
              id="recorderSelect"
              className="w-40 h-10 text-base select select-bordered"
              value={recorder}
              onChange={(e) => setRecorder(e.target.value)}
            >
              <option value="">录像机1</option>
              <option value="recorder1">录像机2</option>
              <option value="recorder2">录像机3</option>
            </select>
            <select
              id="channelSelect"
              className="w-40 h-10 text-base select select-bordered"
              value={channel}
              onChange={(e) => setChannel(e.target.value)}
            >
              <option value="all">全部通道</option>
              <option value="1">通道1</option>
              <option value="2">通道2</option>
              <option value="3">通道3</option>
              <option value="4">通道4</option>
            </select>
            <input
              id="recordDate"
              type="date"
              className="h-10 text-base input input-bordered w-48"
              value={recordDate}
              onChange={(e) => setRecordDate(e.target.value)}
            />
          </div>

          <button
            className="text-[14px] text-white bg-primary rounded-lg btn h-9 w-25 hover:bg-primary/90 shrink-0 mb-5"
            onClick={handleDownload}
          >
            下载
          </button>
        </div>

        <div className="overflow-x-auto bg-base-200 rounded-xl whitespace-nowrap">
          <table className="table w-full text-base table-zebra">
            <thead>
              <tr className="text-base text-base-content/60 bg-base-200">
                <th className="w-12 h-12 text-center">
                  <input
                    type="checkbox"
                    className="checkbox h-[18px] w-[18px] rounded-xs"
                    checked={selectedFiles.length === filteredFiles.length && filteredFiles.length > 0}
                    onChange={(e) => handleSelectAll(e.target.checked)}
                  />
                </th>
                {['开始时间', '文件名称', '时长', '文件大小', '通道编号', '通道名称'].map((text) => (
                  <th key={text}>{text}</th>
                ))}
              </tr>
            </thead>
            <tbody id="fileList">
              {filteredFiles.map((file, index) => (
                <tr key={index} className="transition hover:bg-base-100">
                  <td className="text-center">
                    <input
                      type="checkbox"
                      className="fileCheckbox checkbox h-[18px] w-[18px] rounded-xs"
                      checked={selectedFiles.includes(index)}
                      onChange={(e) => handleCheckboxChange(index, e.target.checked)}
                    />
                  </td>
                  <td>{file.time}</td>
                  <td>{file.name}</td>
                  <td>{file.duration}</td>
                  <td>{file.size}</td>
                  <td>{file.channelNo}</td>
                  <td>{file.channelName}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};