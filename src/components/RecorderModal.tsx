import React, { useState } from 'react';

interface ChannelConfig {
  id: number;
  enabled: boolean;
  name: string;
  code: string;
  primary: boolean;
  audio: boolean;
}

interface RecorderModalProps {
  visible: boolean;
  onConfirm: (data: {
    name: string;
    enabled: boolean;
    space: string;
    channels: ChannelConfig[];
  }) => void;
  onCancel: () => void;
  initialData?: {
    name?: string;
    enabled?: boolean;
    space?: string;
    channels?: ChannelConfig[];
  };
}

const defaultChannels: ChannelConfig[] = [
  { id: 1, enabled: false, name: '', code: '', primary: false, audio: false },
  { id: 2, enabled: false, name: '', code: '', primary: false, audio: false },
  { id: 3, enabled: false, name: '', code: '', primary: false, audio: false },
  { id: 4, enabled: false, name: '', code: '', primary: false, audio: false }
];

export const RecorderModal: React.FC<RecorderModalProps> = ({
  visible,
  onConfirm,
  onCancel,
  initialData = {}
}) => {
  const [name, setName] = useState(initialData.name ?? '');
  const [space, setSpace] = useState(initialData.space ?? '');
  const [enabled, setEnabled] = useState(initialData.enabled ?? false);
  const [channels, setChannels] = useState<ChannelConfig[]>(
    initialData.channels ? [...initialData.channels] : defaultChannels
  );

  const handleChannelChange = (id: number, field: 'name' | 'code' | 'enabled' | 'primary' | 'audio', value: string | boolean) => {
    setChannels((prev) =>
      prev.map((channel) =>
        channel.id === id
          ? { ...channel, [field]: value }
          : channel
      )
    );
  };

  const handleSubmit = () => {
    if (!name.trim()) {
      alert('请输入录像机名称');
      return;
    }
    if (!space) {
      alert('请选择所属空间');
      return;
    }

    onConfirm({
      name: name.trim(),
      enabled,
      space,
      channels: channels.map((channel) => ({
        ...channel,
        name: channel.name.trim(),
        code: channel.code.trim()
      }))
    });
  };

  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
      <div className="w-full max-w-2xl p-6 shadow-xl rounded-xl bg-base-100">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-base-content">
            {initialData.name ? '编辑录像机' : '添加录像机'}
          </h3>
          <button
            type="button"
            className="text-base-content/50 hover:text-base-content"
            onClick={onCancel}
          >
            关闭
          </button>
        </div>

        <div className="space-y-4">
          <label className="flex flex-col gap-2">
            <span className="text-sm text-base-content/70">录像机名称</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="请输入录像机名称"
              className="w-full px-3 py-2 text-sm bg-base-100 border rounded-md outline-none border-base-200 focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </label>
          <label className="flex flex-col gap-2">
            <span className="text-sm text-base-content/70">所属空间</span>
            <select
              value={space}
              onChange={(e) => setSpace(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-base-100 border rounded-md outline-none border-base-200 focus:border-primary focus:ring-2 focus:ring-primary/20"
            >
              <option value="">-- 请选择空间 --</option>
              {['A1', 'A2', 'A3', 'A4'].map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-2">
            <span className="text-sm text-base-content/70">录制设置</span>
          <label className="flex items-center gap-3 text-sm text-base-content/70">
            <input
              type="checkbox"
              checked={enabled}
              onChange={(e) => setEnabled(e.target.checked)}
              className="checkbox checkbox-sm checkbox-primary rounded-sm"
            />
            启用常态化录制
          </label>
          </label>

        </div>

        <div className="flex flex-col gap-3 mt-6">
          <span className="text-sm text-base-content/70">通道设置</span>

          <div className="overflow-x-auto border rounded-xl border-base-200">
            <table className="table w-full">
              <thead>
                <tr className="text-sm bg-base-200 text-base-content/60">
                  <th className="w-16">启用</th>
                  <th className="w-16">编号</th>
                  <th>通道名称</th>
                  <th>通道代码</th>
                  <th className="w-16">主画面</th>
                  <th className="w-16">音频</th>
                </tr>
              </thead>
              <tbody>
                {channels.map((channel) => (
                  <tr key={channel.id} className="transition-colors hover:bg-base-200">
                    <td>
                      <input
                        type="checkbox"
                        checked={channel.enabled}
                        onChange={(e) => handleChannelChange(channel.id, 'enabled', e.target.checked)}
                        className="toggle toggle-sm toggle-primary"
                      />
                    </td>
                    <td className="text-base-content/50">{channel.id}</td>
                    <td>
                      <input
                        type="text"
                        value={channel.name}
                        onChange={(e) => handleChannelChange(channel.id, 'name', e.target.value)}
                        placeholder="请输入通道名称"
                        disabled={!channel.enabled}
                        className="w-full px-3 py-2 text-sm bg-base-100 border rounded-md outline-none border-base-200 focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:opacity-50 disabled:cursor-not-allowed"
                      />
                    </td>
                    <td>
                      <input
                        type="text"
                        value={channel.code}
                        onChange={(e) => handleChannelChange(channel.id, 'code', e.target.value)}
                        placeholder="请输入通道代码"
                        disabled={!channel.enabled}
                        className="w-full px-3 py-2 text-sm bg-base-100 border rounded-md outline-none border-base-200 focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:opacity-50 disabled:cursor-not-allowed"
                      />
                    </td>
                    <td className="text-center">
                      <input
                        type="checkbox"
                        checked={channel.primary}
                        disabled={!channel.enabled}
                        onChange={() => {
                          setChannels((prev) =>
                            prev.map((ch) => ({
                              ...ch,
                              primary: ch.id === channel.id
                            }))
                          );
                        }}
                        className="checkbox checkbox-sm checkbox-primary rounded-sm disabled:opacity-50"
                      />
                    </td>
                    <td className="text-center">
                      <input
                        type="radio"
                        name="channel-audio"
                        checked={channel.audio}
                        disabled={!channel.enabled}
                        onChange={() => {
                          setChannels((prev) =>
                            prev.map((ch) => ({
                              ...ch,
                              audio: ch.id === channel.id
                            }))
                          );
                        }}
                        className="radio radio-sm radio-primary disabled:opacity-50"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <button
            type="button"
            className="btn btn-ghost btn-outline"
            onClick={onCancel}
          >
            取消
          </button>
          <button
            type="button"
            className="btn bg-primary text-primary-content hover:bg-primary/90"
            onClick={handleSubmit}
          >
            确定
          </button>
        </div>
      </div>
    </div>
  );
};