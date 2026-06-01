import React from 'react';
import { createRoot } from 'react-dom/client';
import '../styles/style.css';
import { ClipHeader, ClipEditor } from '../components/clipVideo';

const params = new URLSearchParams(window.location.search);
const videoName = params.get('name') || '视频剪辑';
const sources = (params.get('sources') || '/src/assets/video1.mp4').split(',');
const layout = params.get('layout') || '';
const startTime = params.get('startTime') || '';
document.title = `剪辑 - ${videoName}`;

const App: React.FC = () => {
  return (
    <div className="flex flex-col w-full h-screen">
      <ClipHeader videoName={videoName} startTime={startTime} />
      <ClipEditor sources={sources} videoName={videoName} layout={layout} />
    </div>
  );
};

const container = document.getElementById('clipVideoAPP');
if (container) {
  container.className = 'w-full';
  const root = createRoot(container);
  root.render(<App />);
}
