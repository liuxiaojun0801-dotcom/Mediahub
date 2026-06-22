import React, { useState } from 'react';
import { logger } from '../utils/logger';

interface InputFieldProps {
  label: string;
  placeholder?: string;
  type?: string;
  value?: string;
  widthClass?: string;
}

interface SelectFieldProps {
  label: string;
  options: string[];
  defaultValue?: string;
  widthClass?: string;
}

interface FormGroupProps {
  title: string;
  desc?: string;
  children: React.ReactNode;
}

interface CheckItemProps {
  label: string;
  checked?: boolean;
}

const InputField: React.FC<InputFieldProps> = ({
  label,
  placeholder = "",
  type = "text",
  value = "",
  widthClass = "max-w-[520px]"
}) => (
  <label className={`block ${widthClass} space-y-2`}>
    <span className="block text-sm font-medium text-base-content/80">{label}</span>
    <input
      type={type}
      placeholder={placeholder}
      defaultValue={value}
      className="w-full h-10 px-3 text-sm transition input input-bordered"
    />
  </label>
);

const SelectField: React.FC<SelectFieldProps> = ({
  label,
  options,
  defaultValue = "",
  widthClass = "max-w-[520px]"
}) => (
  <label className={`block ${widthClass} space-y-2`}>
    <span className="block text-sm font-medium text-base-content/80">{label}</span>
    <select
      defaultValue={defaultValue}
      className="w-full h-10 text-sm select select-sm text-base-content/70"
    >
      {options.map(option => (
        <option key={option} value={option}>{option}</option>
      ))}
    </select>
  </label>
);

const CheckItem: React.FC<CheckItemProps> = ({ label, checked = true }) => (
  <label className="inline-flex items-center gap-2 text-sm font-medium cursor-pointer text-base-content/80">
    <input
      type="checkbox"
      defaultChecked={checked}
      className="rounded checkbox checkbox-primary checkbox-sm"
    />
    {label}
  </label>
);

const FormGroup: React.FC<FormGroupProps> = ({ title, desc, children }) => (
  <div className="p-5 space-y-4 rounded-xl bg-base-200/70">
    <div className="space-y-1">
      <h3 className="text-[16px] leading-tight font-semibold" style={{ color: 'var(--ink)' }}>{title}</h3>
      {desc && <p className="text-sm text-base-content/50">{desc}</p>}
    </div>
    {children}
  </div>
);

const SectionTitle: React.FC<{ title: string }> = ({ title }) => (
  <div className="flex items-center gap-3 mb-1">
    <h2 className="text-[15px] font-semibold text-base-content">{title}</h2>
  </div>
);

interface TabsProps {
  activeTab: 'config' | 'logs';
  onTabChange: (tab: 'config' | 'logs') => void;
}

const Tabs: React.FC<TabsProps> = ({ activeTab, onTabChange }) => (
  <div className="flex border-b border-base-200">
    <button
      className={`relative px-1 pb-3 text-sm font-medium transition ${
        activeTab === 'config' ? 'text-primary after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-full after:bg-primary' : 'text-base-content/50 hover:text-base-content/70'
      }`}
      onClick={() => onTabChange('config')}
    >
      系统配置
    </button>
    <button
      className={`relative px-1 pb-3 ml-8 text-sm font-medium transition ${
        activeTab === 'logs' ? 'text-primary after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-full after:bg-primary' : 'text-base-content/50 hover:text-base-content/70'
      }`}
      onClick={() => onTabChange('logs')}
    >
      日志管理
    </button>
    
  </div>
);

const ReceiverFields: React.FC = () => (
  <div className="grid max-w-5xl gap-4 lg:grid-cols-3">
    <InputField
      label="接收邮箱 1"
      placeholder="请输入接收人邮箱"
      type="email"
      widthClass="max-w-none"
    />
    <InputField
      label="接收邮箱 2"
      placeholder="请输入接收人邮箱"
      type="email"
      widthClass="max-w-none"
    />
    <InputField
      label="接收邮箱 3"
      placeholder="请输入接收人邮箱"
      type="email"
      widthClass="max-w-none"
    />
  </div>
);

const PhoneField: React.FC = () => {
  const [phones, setPhones] = useState(["", "", ""]);

  const handlePhone = (index: number, value: string) => {
    const cleaned = value.replace(/\D/g, "").slice(0, 11);
    setPhones(prev => { const next = [...prev]; next[index] = cleaned; return next; });
  };

  return (
    <div className="grid max-w-5xl gap-4 lg:grid-cols-3">
      {phones.map((phone, i) => (
        <label key={i} className="block space-y-2">
          <span className="block text-sm font-medium text-base-content/80">接收手机号码 {i + 1}</span>
          <input
            type="text"
            placeholder="请输入接收人手机号码"
            value={phone}
            onInput={(e) => handlePhone(i, e.currentTarget.value)}
            className="w-full h-10 px-3 text-sm transition input input-bordered"
          />
        </label>
      ))}
    </div>
  );
};

const NotificationSettings: React.FC = () => {
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const handleSave = () => {
    setToastMessage("保存成功");
    setTimeout(() => setToastMessage(null), 3000);
  };

  return (
    <section className="space-y-4">
      <SectionTitle title="通知设置" />
      <div className="space-y-4">
        <FormGroup title="发件邮箱配置" desc="导出完成通知将通过配置的发件邮箱发送">
          <CheckItem label="启用导出完成邮件通知" checked={true} />
          <div className="grid max-w-5xl gap-4 lg:grid-cols-2">
            <SelectField
              label="协议类型"
              options={["SMTP", "IMAP", "POP3"]}
              defaultValue="SMTP"
              widthClass="max-w-none"
            />
            <label className="block w-full space-y-2 max-w-none">
              <span className="block text-sm font-medium text-base-content/80">服务器地址</span>
              <input
                type="text"
                placeholder="请输入服务器地址"
                className="w-full h-10 px-3 text-sm transition input input-bordered" />
            </label>
            <InputField
              label="服务器端口"
              placeholder="请输入端口号"
              type="number"
              widthClass="max-w-none"
            />
            <InputField
              label="发件邮箱"
              placeholder="请输入发件邮箱"
              type="email"
              value="space365@mediahub.com"
              widthClass="max-w-none"
            />
            <InputField
              label="授权码 / 密码"
              placeholder="请输入邮箱授权码或密码"
              type="password"
              widthClass="max-w-none"
            />
          </div>
        </FormGroup>
        <FormGroup title="接收通知" desc="用于接收导出完成通知">
          <ReceiverFields />
          <PhoneField />
        </FormGroup>
        <button
          onClick={handleSave}
          className="px-5 text-sm font-medium transition rounded-md shadow-sm text-primary-content bg-primary h-9 hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary/20"
        >
          确定
        </button>
      </div>
      {toastMessage && (
        <div className="z-50 toast toast-top toast-center">
          <div className="text-sm text-white shadow-lg alert alert-success">
            {toastMessage}
          </div>
        </div>
      )}
    </section>
  );
};
const AutomationHeader: React.FC<TabsProps> = ({ activeTab, onTabChange }) => (
  <header className="space-y-6">
    <h1 className="text-2xl font-semibold text-base-content">自动化</h1>
    <Tabs activeTab={activeTab} onTabChange={onTabChange} />
  </header>
);

const AutomationPage: React.FC = () => (
  <div className="pt-2 space-y-6">
    <section className="space-y-4">
      <SectionTitle title="课程设置" />
      <div className="p-5 space-y-4 rounded-xl bg-base-200/70">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h3 className="text-[16px] leading-tight font-semibold" style={{ color: 'var(--ink)' }}>课程自动匹配</h3>
            <p className="text-sm text-base-content/50">开启或关闭自动匹配课程内容的显示</p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer shrink-0">
            <input
              type="checkbox"
              className="sr-only peer"
              defaultChecked={false}
              onChange={(e) => {
                logger.operation('自动化', '课程自动匹配', e.target.checked ? '启用课程自动匹配' : '关闭课程自动匹配');
              }}
            />
            <div className="h-6 w-11 rounded-full bg-base-300 transition peer-checked:bg-primary peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-primary/20 after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-base-100 after:shadow-sm after:transition-all after:content-[''] peer-checked:after:translate-x-5" />
          </label>
        </div>
      </div>
    </section>
    <NotificationSettings />

  </div>
);

export { AutomationHeader, AutomationPage };
