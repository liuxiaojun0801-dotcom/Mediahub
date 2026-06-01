import React from 'react';
import { createRoot } from 'react-dom/client';
import '../styles/style.css';
import { ExportVideoHeader, ExportVideoPlayer } from '../components/ExportVideoPlayer';

const params = new URLSearchParams(window.location.search);
const exportName = params.get('name') || '瀵煎嚭鍐呭';
const createTime = params.get('createTime') || '';
document.title = exportName;

const App: React.FC = () => {
  return (
    <div className="flex flex-col w-full h-screen">
      <ExportVideoHeader exportName={exportName} createTime={createTime} />
      <ExportVideoPlayer />
    </div>
  );
};

const container = document.getElementById('exportVideoAPP');
if (container) {
  container.className = 'w-full';
  const root = createRoot(container);
  root.render(<App />);
}
