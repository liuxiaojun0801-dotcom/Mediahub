import React from 'react';

interface SettingCardProps {
  title: string;
  desc: string;
  enabled?: boolean;
  onChange?: (enabled: boolean) => void;
}

export const SettingCard: React.FC<SettingCardProps> = ({
  title,
  desc,
  enabled = false,
  onChange
}) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange && onChange(e.target.checked);
  };

  return (
    <div className="flex min-h-18 items-center justify-between rounded-xl bg-base-200/80 px-5 py-4 transition hover:bg-base-200">
      <div className="min-w-0">
        <div className="text-sm font-semibold text-base-content">{title}</div>
        <div className="mt-1 text-sm text-base-content/50">{desc}</div>
      </div>
      <label className="relative inline-flex shrink-0 cursor-pointer items-center">
        <input
          type="checkbox"
          className="peer sr-only"
          defaultChecked={enabled}
          onChange={handleChange}
        />
        <div className="h-6 w-11 rounded-full bg-base-300 transition peer-checked:bg-primary peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-primary/20 after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-base-100 after:shadow-sm after:transition-all after:content-[''] peer-checked:after:translate-x-5" />
      </label>
    </div>
  );
};
