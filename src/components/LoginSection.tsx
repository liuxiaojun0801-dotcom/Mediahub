import React, { useEffect, useRef, useState } from 'react';

const themes = [
  { id: 'light', label: 'Light', desc: '专业亮色', color: '#e5e7eb' },
  { id: 'dark', label: 'Dark', desc: '深色模式', color: '#1f2937' },
  { id: 'nord', label: 'Nord', desc: '冷色调蓝灰', color: '#88c0d0' },
  { id: 'forest', label: 'Forest', desc: '森林绿', color: '#2d6a4f' },
  { id: 'sunset', label: 'Sunset', desc: '暖色橙紫', color: '#f97316' },
];

interface UserInfo {
  name: string;
  avatar?: string;
}

interface LoginSectionProps {
  compact?: boolean;
  onLogout?: () => void;
}

export const LoginSection: React.FC<LoginSectionProps> = ({ compact = false, onLogout }) => {
  const [user, setUser] = useState<UserInfo | null>(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });
  const [showModal, setShowModal] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const [currentTheme, setCurrentTheme] = useState(() => {
    return localStorage.getItem('theme') || 'light';
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
    } else {
      localStorage.removeItem('user');
    }
  }, [user]);

  useEffect(() => {
    document.documentElement.dataset.theme = currentTheme;
    localStorage.setItem('theme', currentTheme);
  }, [currentTheme]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleLogin = () => {
    if (!username.trim()) return;
    setUser({ name: username.trim() });
    setShowModal(false);
    setUsername('');
    setPassword('');
  };

  const handleLogout = () => {
    setUser(null);
    setMenuOpen(false);
    onLogout?.();
  };

  return (
    <>
      {user ? (
        <div className="relative" ref={menuRef}>
          <button
            className={`flex items-center w-full rounded-lg text-base-content/80 hover:bg-base-300 transition-colors ${compact ? 'justify-center p-2' : 'gap-2 px-3 py-2 text-sm'}`}
            onClick={() => setMenuOpen(!menuOpen)}
            title={compact ? user.name : undefined}
          >
            <span className="flex items-center justify-center w-7 h-7 rounded-full bg-primary text-primary-content text-xs font-bold shrink-0">
              {user.name.charAt(0)}
            </span>
            {!compact && <span className="truncate">{user.name}</span>}
            {!compact && (
              <svg
                className={`w-4 h-4 ml-auto transition-transform ${menuOpen ? 'rotate-180' : ''}`}
                viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            )}
          </button>

          {menuOpen && (
            <div className="absolute bottom-full left-0 right-0 z-20 mb-2 p-3 rounded-xl border border-base-200 bg-base-100 shadow-lg">
              <button
                className="flex items-center gap-2 w-full px-3 py-2 text-sm rounded-lg text-base-content/70 hover:bg-base-200 transition-colors"
                onClick={handleLogout}
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
                </svg>
                退出登录
              </button>
              <div className="mt-3 pt-3 border-t border-base-200">
                <label className="flex items-center gap-2 text-sm text-base-content/70">
                  <span className="text-[11px] font-medium text-base-content/50 whitespace-nowrap">主题设置</span>
                  <select
                    className="select select-sm w-full h-8 text-xs text-base-content/70 border-base-200"
                    value={currentTheme}
                    onChange={(e) => setCurrentTheme(e.target.value)}
                  >
                    {themes.map((theme) => (
                      <option key={theme.id} value={theme.id}>{theme.label} — {theme.desc}</option>
                    ))}
                  </select>
                </label>
              </div>
            </div>
          )}
        </div>
      ) : (
        <button
          className={`flex items-center w-full rounded-lg text-base-content/60 hover:bg-base-300 hover:text-base-content transition-colors ${compact ? 'justify-center p-2' : 'gap-2 px-3 py-2 text-sm'}`}
          onClick={() => setShowModal(true)}
          title={compact ? '登录' : undefined}
        >
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="8" r="4" />
            <path d="M20 21a8 8 0 1 0-16 0" />
          </svg>
          {!compact && <span>登录</span>}
        </button>
      )}

      {/* 登录弹窗 */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setShowModal(false)}>
          <div
            className="w-full max-w-sm rounded-xl bg-base-100 p-6 shadow-xl border border-base-200"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-semibold text-base-content mb-6">登录</h3>

            <div className="space-y-4">
              <label className="block space-y-1.5">
                <span className="text-sm text-base-content/70">用户名</span>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
                  placeholder="请输入用户名"
                  className="w-full h-10 px-3 text-sm rounded-lg border border-base-200 bg-base-100 text-base-content outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 placeholder:text-base-content/40"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="text-sm text-base-content/70">密码</span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
                  placeholder="请输入密码"
                  className="w-full h-10 px-3 text-sm rounded-lg border border-base-200 bg-base-100 text-base-content outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 placeholder:text-base-content/40"
                />
              </label>
            </div>

            <div className="flex items-center gap-3 mt-6">
              <button
                className="flex-1 h-10 text-sm rounded-lg border border-base-200 text-base-content/70 hover:bg-base-200 transition-colors"
                onClick={() => setShowModal(false)}
              >
                取消
              </button>
              <button
                className="flex-1 h-10 text-sm rounded-lg bg-primary text-primary-content font-medium hover:bg-primary/90 transition-colors"
                onClick={handleLogin}
              >
                登录
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
