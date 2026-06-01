import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../styles/style.css';
import { VideoHeader, VideoPlayer } from '../components/RecorderVideoPlayer';
import { recorderStore } from '../data/recorderStore';

const params = new URLSearchParams(window.location.search);
const recorderName = params.get('name') || '褰曞儚鎾斁';
document.title = recorderName;

const recorder = recorderStore.getAll().find(r => r.name === recorderName);
const channelLabels = recorder?.channels?.filter(c => c.enabled).map((ch, i) => ch.name || `閫氶亾${i + 1}`) || [];
const rawSourceUrls = recorder?.channels?.filter(c => c.enabled).map(ch => ch.source || '') || [];
const sourceUrls = rawSourceUrls.map(url =>
  url.startsWith('rtsp://') ? `/api/mjpeg-proxy?url=${encodeURIComponent(url)}` : url
);

const App: React.FC = () => {
  const [channel, setChannel] = useState('鎵€鏈夐€氶亾');

  return (
    <div className="flex flex-col w-full h-screen">
      <VideoHeader recorderName={recorderName} channel={channel} onChannelChange={setChannel} channelLabels={channelLabels} />
      <VideoPlayer channel={channel} onChannelChange={setChannel} channelLabels={channelLabels} sourceUrls={sourceUrls} />
    </div>
  );
};

const container = document.getElementById('videoPageAPP');
if (container) {
  container.className = 'w-full';
  const root = createRoot(container);
  root.render(<App />);
}
