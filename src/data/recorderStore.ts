import { RecorderItem } from '../components/RecorderComponents';
import { initialRecorders } from './recorders';

const STORAGE_KEY = 'mediahub_recorders';

function load(): RecorderItem[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const data: RecorderItem[] = JSON.parse(stored);
      // migration: merge source field from initialRecorders
      const initialMap = new Map(initialRecorders.map(r => [r.name, r]));
      return data.map(r => {
        const initial = initialMap.get(r.name);
        if (!initial) return r;
        return {
          ...r,
          channelStatus: initial.channelStatus, // sync channelStatus from initial data
          channels: r.channels.map((ch, i) => ({
            ...ch,
            source: ch.source || initial.channels[i]?.source || '',
          })),
        };
      });
    }
  } catch { /* ignore */ }
  return [...initialRecorders];
}

function save(data: RecorderItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch { /* ignore */ }
}

export const recorderStore = {
  getAll(): RecorderItem[] {
    return load();
  },
  add(item: RecorderItem): void {
    const list = load();
    list.unshift(item);
    save(list);
  },
  update(id: string, item: RecorderItem): void {
    const list = load().map((r) => (r.id === id ? item : r));
    save(list);
  },
  remove(id: string): void {
    const list = load().filter((r) => r.id !== id);
    save(list);
  }
};
