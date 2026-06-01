import React from 'react';
import { LoginSection } from './LoginSection';

interface MenuItem {
  page: string;
  label: string;
  icon: string;
  activeIcon: string;
}

interface SidebarProps {
  activePage: string;
  onNavigate: (page: string) => void;
  isOpen?: boolean;
  onClose?: () => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  onLogout?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activePage, onNavigate, isOpen, onClose, collapsed, onToggleCollapse, onLogout }) => {

  const menuItems: MenuItem[] = [
    { page: "dashboard", label: "首页", icon: "/src/assets/house.svg", activeIcon: "/src/assets/house-active.svg" },
    { page: "record", label: "录制管理", icon: "/src/assets/Record.svg", activeIcon: "/src/assets/Record-active.svg" },
    { page: "library", label: "内容库", icon: "/src/assets/Library.svg", activeIcon: "/src/assets/Library-active.svg" },
    { page: "export", label: "导出", icon: "/src/assets/Export.svg", activeIcon: "/src/assets/Export-active.svg" },
    { page: "logs", label: "日志", icon: "/src/assets/logs.svg", activeIcon: "/src/assets/logs-active.svg" },
    { page: "automation", label: "自动化", icon: "/src/assets/Automation.svg", activeIcon: "/src/assets/Automation-active.svg" },
  ];

  const handleNavigate = (page: string) => {
    onNavigate(page);
    onClose?.();
  };

  return (
    <aside className={`fixed lg:flex flex-col h-screen bg-base-200 z-20 transition-all duration-300 ${
      collapsed ? 'w-16' : 'w-65'
    } ${isOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
      {/* 顶部 Logo 区域 */}
      <div className={`flex items-center ${collapsed ? 'justify-center' : 'justify-between'} h-16 px-3`}>
        {collapsed ? (
          <button
            type="button"
            className="flex items-center justify-center w-6 h-6 text-base-content/50 hover:text-base-content transition-colors"
            onClick={() => onToggleCollapse?.()}
            title="展开"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        ) : (
          <>
            <div className="flex items-center gap-3 min-w-0">
              <img src="/src/assets/logo.svg" alt="Mediahub Logo" className="w-6 h-6 rounded shrink-0" />
              <h2 className="text-xl font-bold text-base-content truncate">Mediahub</h2>
            </div>
            <button
              type="button"
              className="flex items-center justify-center w-6 h-6 text-base-content/30 hover:text-base-content transition-colors rounded hover:bg-base-300"
              onClick={() => onToggleCollapse?.()}
              title="折叠"
            >
              <svg className="w-4 h-4 rotate-180" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>
          </>
        )}
      </div>

      {/* 菜单列表 */}
      <ul className="flex-1 space-y-1 text-base px-2">
        {menuItems.map(item => (
          <li key={item.page}>
            <a
              className={`flex items-center transition-all rounded-md menu-link hover:bg-base-300 ${
                collapsed ? 'justify-center p-2' : 'gap-3 p-2'
              } ${activePage === item.page ? 'bg-base-300' : ''}`}
              onClick={() => handleNavigate(item.page)}
              title={collapsed ? item.label : undefined}
            >
              <img
                src={activePage === item.page ? item.activeIcon : item.icon}
                alt={item.label}
                className="w-[18px] h-[18px] shrink-0"
              />
              {!collapsed && (
                <span className={`transition-colors truncate ${
                  activePage === item.page ? 'text-primary font-medium' : 'text-base-content'
                }`}>
                  {item.label}
                </span>
              )}
            </a>
          </li>
        ))}
      </ul>

      {/* 底部区域 */}
      <div className={`pt-3 border-t border-base-300 ${collapsed ? 'px-2' : 'px-3'}`}>
        <div className={collapsed ? 'flex justify-center' : ''}>
          <LoginSection compact={collapsed} onLogout={onLogout} />
        </div>
      </div>
    </aside>
  );
};
