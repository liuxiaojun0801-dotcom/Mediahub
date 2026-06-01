import React, { useEffect, useRef } from 'react';

interface ActionItem {
  label: string;
  danger?: boolean;
  header?: boolean;
  divider?: boolean;
  disabled?: boolean;
  primary?: boolean;
  checkbox?: boolean;
  radio?: boolean;
}

interface ActionMenuProps {
  visible: boolean;
  position: { x: number; y: number };
  items: ActionItem[];
  onSelect: (action: string) => void;
  onClose: () => void;
}

export const ActionMenu: React.FC<ActionMenuProps> = ({
  visible,
  position,
  items,
  onSelect,
  onClose,
}) => {
  const menuRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    if (visible) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [visible, onClose]);

  if (!visible) return null;

  return (
    <ul
      ref={menuRef}
      className="fixed z-50 py-1 overflow-hidden text-sm rounded-md shadow-xl w-30 bg-base-100 text-base-content/80 ring-1 ring-black/5"
      style={{
        top: position.y,
        left: position.x,
      }}
    >
      {items.map((item, index) => (
        <li key={index}>
          {item.divider ? (
            <div className="border-t border-base-300 my-1 mx-2.5" />
          ) : item.header ? (
            <div className="px-3 py-1.5 text-xs font-semibold text-base-content/40 uppercase tracking-wider">
              {item.label}
            </div>
          ) : (
            <a
              className={`block px-3 py-2 ${
                item.disabled
                  ? 'text-base-content/30 cursor-default'
                  : `cursor-pointer hover:bg-base-200 ${item.danger ? 'text-red-600' : ''}`
              }`}
              onClick={() => {
                if (!item.disabled) {
                  onSelect(item.label);
                  onClose();
                }
              }}
            >
              {item.radio ? (
                <span className="flex items-center gap-2">
                  <input
                    type="radio"
                    className="pointer-events-none radio radio-xs radio-primary"
                    checked={item.label.startsWith('●')}
                    readOnly
                  />
                  <span>{item.label.replace(/^[●○]\s*/, '')}</span>
                </span>
              ) : item.checkbox ? (
                <span className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    className="rounded-sm pointer-events-none checkbox checkbox-xs checkbox-primary"
                    checked={item.label.startsWith('☑')}
                    readOnly
                  />
                  <span>{item.label.replace(/^[☑☐]\s*/, '')}</span>
                </span>
              ) : item.label}
            </a>
          )}
        </li>
      ))}
    </ul>
  );
};
