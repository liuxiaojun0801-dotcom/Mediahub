import React, { useEffect, useState } from 'react';

const themes = [
  { id: 'light', label: 'Light', color: '#e5e7eb' },
  { id: 'dark', label: 'Dark', color: '#1f2937' },
  { id: 'nord', label: 'Nord', color: '#88c0d0' },
  { id: 'forest', label: 'Forest', color: '#2d6a4f' },
  { id: 'sunset', label: 'Sunset', color: '#f97316' },
];

export const ThemeSwitcher: React.FC = () => {
  const [currentTheme, setCurrentTheme] = useState(() => {
    return localStorage.getItem('theme') || 'light';
  });
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.theme = currentTheme;
    localStorage.setItem('theme', currentTheme);
  }, [currentTheme]);

  const activeTheme = themes.find((t) => t.id === currentTheme) || themes[0];

  return (
    <div className="relative">
      <button
        className="flex items-center justify-between w-full px-3 py-2 text-sm rounded-lg text-base-content/70 hover:bg-base-300 transition-colors"
        onClick={() => setOpen(!open)}
      >
        <span className="flex items-center gap-2">
          <span
            className="inline-block w-3 h-3 rounded-full border border-base-300"
            style={{ backgroundColor: activeTheme.color }}
          />
          {activeTheme.label}
        </span>
        <svg
          className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute bottom-full left-0 right-0 z-20 mb-2 p-2 rounded-xl border border-base-200 bg-base-100 shadow-lg">
            {themes.map((theme) => (
              <button
                key={theme.id}
                className={`flex items-center gap-3 w-full px-3 py-2.5 text-sm rounded-lg transition-colors ${
                  currentTheme === theme.id
                    ? 'bg-base-300 text-base-content font-medium'
                    : 'text-base-content/70 hover:bg-base-200 hover:text-base-content'
                }`}
                onClick={() => {
                  setCurrentTheme(theme.id);
                  setOpen(false);
                }}
              >
                <span
                  className="inline-block w-4 h-4 rounded-full border border-base-300 shrink-0"
                  style={{ backgroundColor: theme.color }}
                />
                {theme.label}
                {currentTheme === theme.id && (
                  <svg className="w-4 h-4 ml-auto text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                )}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};
