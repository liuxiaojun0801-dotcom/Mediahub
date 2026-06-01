import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../styles/style.css';
import { LibraryVideoHeader, LibraryVideoPlayer } from '../components/LibraryVideoPlayer';

const params = new URLSearchParams(window.location.search);
const contentName = params.get('name') || '鍐呭鎾斁';
const startTime = params.get('startTime') || '';
document.title = contentName;

const defaultSources = ['/src/assets/video1.mp4', '/src/assets/video2.mp4', '/src/assets/video3.mp4', '/src/assets/video4.mp4'];

const getClipSources = (layout: string, sources: string[]): string[] => {
  if (layout === 'grid-2x2') return sources.slice(0, 1);
  if (layout === 'grid-3x2') return sources.slice(0, 2);
  if (layout === 'grid-3x3') return sources.slice(0, 4);
  if (layout === 'speaker-left' || layout === 'pip') return sources.slice(0, 2);
  if (layout === 'speaker-right') return sources.slice(0, 3);
  return sources.slice(0, 1);
};

const App: React.FC = () => {
  const [layout, setLayout] = useState('grid-2x2');
  const [sources, setSources] = useState(defaultSources);

  const handleClip = () => {
    const clipSrcs = getClipSources(layout, sources);
    const searchParams = new URLSearchParams({
      name: contentName,
      startTime,
      layout,
      sources: clipSrcs.join(','),
    });
    window.location.href = `/src/pages/clipVideoPage.html?${searchParams}`;
  };

  const handleSwapChannels = (fromIndex: number, toIndex: number) => {
    setSources(prev => {
      const next = [...prev];
      [next[fromIndex], next[toIndex]] = [next[toIndex], next[fromIndex]];
      return next;
    });
  };

  return (
    <div className="flex flex-col w-full h-screen">
      <LibraryVideoHeader
        contentName={contentName}
        startTime={startTime}
        layout={layout}
        onLayoutChange={setLayout}
        onClip={handleClip}
      />
      <LibraryVideoPlayer layout={layout} sources={sources} onSwapChannels={handleSwapChannels} />
    </div>
  );
};

const container = document.getElementById('libraryVideoAPP');
if (container) {
  container.className = 'w-full';
  const root = createRoot(container);
  root.render(<App />);
}
