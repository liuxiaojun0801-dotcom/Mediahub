type LogLevel = 'info' | 'warn' | 'error';
type LogCategory = 'system' | 'operation';

export interface LogEntry {
  id: string;
  timestamp: string;
  level: LogLevel;
  category: LogCategory;
  user: string;
  module: string;
  action: string;
  message: string;
  details?: Record<string, unknown>;
}

const MAX_LOGS = 2000;
const logs: LogEntry[] = [];
let idCounter = 0;
let loaded = false;

async function persistToDisk(entry: LogEntry): Promise<void> {
  try {
    await fetch('/api/log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(entry),
    });
  } catch {
    // Server not available — silently skip
  }
}

const STORAGE_KEY = 'mediahub_logs';

function saveToLocal(): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(logs));
  } catch {
    // localStorage full or unavailable — silently skip
  }
}

function add(
  level: LogLevel,
  category: LogCategory,
  module: string,
  action: string,
  message: string,
  details?: Record<string, unknown>,
): void {
  const now = new Date();
  const pad = (n: number) => n.toString().padStart(2, '0');
  const timestamp = `${now.getFullYear()}/${pad(now.getMonth() + 1)}/${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

  const currentUser = (() => {
    try { const u = JSON.parse(localStorage.getItem('user') || '{}'); return u.name || ''; } catch { return ''; }
  })();

  const entry: LogEntry = {
    id: `LOG_${++idCounter}`,
    timestamp,
    level,
    category,
    user: currentUser,
    module,
    action,
    message,
    details,
  };
  logs.push(entry);
  if (logs.length > MAX_LOGS) logs.shift();

  saveToLocal();
  persistToDisk(entry);
}

export const logger = {
  /** 系统日志 — 应用生命周期、错误、警告 */
  info: (module: string, action: string, message: string, details?: Record<string, unknown>) =>
    add('info', 'system', module, action, message, details),
  warn: (module: string, action: string, message: string, details?: Record<string, unknown>) =>
    add('warn', 'system', module, action, message, details),
  error: (module: string, action: string, message: string, details?: Record<string, unknown>) =>
    add('error', 'system', module, action, message, details),

  /** 操作日志 — 用户 CRUD、导入导出等 */
  operation: (module: string, action: string, message: string, details?: Record<string, unknown>) =>
    add('info', 'operation', module, action, message, details),

  /** 从本地文件加载历史日志 */
  async loadFromDisk(): Promise<void> {
    if (loaded) return;
    loaded = true;
    try {
      const res = await fetch('/api/logs');
      const serverLogs: LogEntry[] = await res.json();
      // 按时间排序，保持顺序
      for (const entry of serverLogs) {
        if (!logs.some((l) => l.id === entry.id)) {
          logs.push(entry);
        }
      }
      while (logs.length > MAX_LOGS) logs.shift();
      saveToLocal();
    } catch {
      // Server not available
    }
  },

  /** 从 localStorage 加载日志 */
  loadFromLocal(): void {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed: LogEntry[] = JSON.parse(stored);
        for (const entry of parsed) {
          if (!logs.some((l) => l.id === entry.id)) {
            logs.push(entry);
          }
        }
        const maxId = parsed.reduce((max, e) => {
          const num = parseInt(e.id.replace('LOG_', ''), 10);
          return isNaN(num) ? max : Math.max(max, num);
        }, 0);
        if (maxId > idCounter) idCounter = maxId;
        while (logs.length > MAX_LOGS) logs.shift();
      }
    } catch {
      // localStorage unavailable
    }
  },

  getAll: (): LogEntry[] => [...logs],
  getSystem: (): LogEntry[] => logs.filter((e) => e.category === 'system'),
  getOperation: (): LogEntry[] => logs.filter((e) => e.category === 'operation'),
  clear: () => { logs.length = 0; saveToLocal(); },
};
