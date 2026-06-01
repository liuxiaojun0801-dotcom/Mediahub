import React, { useState } from 'react';
import sydlImg from '../assets/sydl.svg';

interface LoginPageProps {
  onLogin: (user: { name: string }) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const showError = (msg: string) => {
    setError(msg);
    setTimeout(() => setError(''), 3000);
  };

  const handleLogin = () => {
    if (!username.trim()) return;
    if (username.trim() === 'admin' && password === '123456') {
      setError('');
      onLogin({ name: username.trim() });
    } else {
      showError('账号或密码错误');
    }
  };

  return (
    <div className="flex h-screen bg-base-100">
      {/* toast */}
      {error && (
        <div className="fixed z-50 px-5 py-3 text-sm text-white -translate-x-1/2 bg-red-500 rounded-lg shadow-lg top-5 left-1/2">
          {error}
        </div>
      )}
      {/* left: login form */}
      <div className="flex items-center justify-center w-full p-4 md:p-8 lg:w-2/5 xl:w-1/3">
        <div className="w-full max-w-[480px]">
          <div className="flex items-center gap-3">
            <img src="/src/assets/logo.svg" alt="Mediahub Logo" className="w-8 h-8 md:w-10 md:h-10" />
            <h1 className="text-2xl font-bold md:text-4xl text-base-content">Mediahub</h1>
          </div>

          <div className="w-full p-6 mt-8 space-y-6 border shadow-sm md:p-8 md:mt-10 md:space-y-10 rounded-xl border-base-200">
            <h2 className="text-lg font-semibold text-base-content">账号登录</h2>
            <div className="relative">
              <img src="/src/assets/zhicon.svg" alt="" className="absolute w-5 h-5 -translate-y-1/2 opacity-50 left-3 top-1/2" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
                placeholder="请输入用户名"
                className="w-full px-4 pl-10 text-sm transition border rounded-lg outline-none h-11 border-base-300 bg-base-100 text-base-content focus:border-primary focus:ring-2 focus:ring-primary/20 placeholder:text-base-content/40"
              />
            </div>
            <div className="relative">
              <img src="/src/assets/mmicon.svg" alt="" className="absolute w-5 h-5 -translate-y-1/2 opacity-50 left-3 top-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
                placeholder="请输入密码"
                className="w-full px-4 pl-10 pr-10 text-sm transition border rounded-lg outline-none h-11 border-base-300 bg-base-100 text-base-content focus:border-primary focus:ring-2 focus:ring-primary/20 placeholder:text-base-content/40"
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-base-content/40 hover:text-base-content/70"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? (
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                    <line x1="1" y1="1" x2="23" y2="23" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
            <button
              className="w-full text-sm font-medium transition-colors rounded-lg h-11 bg-primary text-primary-content hover:bg-primary/90"
              onClick={handleLogin}
            >
              登录
            </button>
            <div className="flex items-center gap-2">
              <span className="flex-1 h-px bg-base-200" />
              <span className="text-xs text-base-content/40 whitespace-nowrap">其他登录方式</span>
              <span className="flex-1 h-px bg-base-200" />
            </div>
            <div className="flex flex-col items-center gap-1">
              <img src="/src/assets/sso.svg" alt="SSO登录" className="w-8 h-8 transition-opacity cursor-pointer opacity-60 hover:opacity-100" />
              <span className="text-xs text-base-content">SSO</span>
            </div>
          </div>
        </div>
      </div>

      {/* right: image */}
      <div className="flex-1 hidden h-screen overflow-hidden lg:block bg-base-200">
        <img src={sydlImg} alt="sydl" className="object-cover object-left w-full h-full" />
      </div>
    </div>
  );
};
