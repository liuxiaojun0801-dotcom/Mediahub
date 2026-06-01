import React, { useEffect, useRef, useState } from 'react';
import { ActionMenu } from './ActionMenu';
import { logger } from '../utils/logger';

/* 鈹€鈹€鈹€ 鍐呭搴撴挱鏀鹃〉闈?鈹€鈹€鈹€ */

/* 鈹€鈹€鈹€ LibraryVideoHeader 鈹€鈹€鈹€ */

interface LibraryVideoHeaderProps {
  contentName?: string;
  startTime?: string;
  layout?: string;
  onLayoutChange?: (layout: string) => void;
  mode?: 'player' | 'clip';
  onClip?: () => void;
  onBack?: () => void;
}

export const LibraryVideoHeader: React.FC<LibraryVideoHeaderProps> = ({ contentName = '鍐呭鎾斁', startTime, layout = 'grid-2x2', onLayoutChange, mode = 'player', onClip, onBack }) => {
  const [layoutOpen, setLayoutOpen] = useState(false);
  const layoutRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (layoutRef.current && !layoutRef.current.contains(e.target as Node)) {
        setLayoutOpen(false);
      }
    };
    if (layoutOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [layoutOpen]);

  return (
    <header className="font-sans shadow-sm bg-base-100">
      <div className="flex items-center justify-between h-20 px-4 md:px-6 lg:px-10">
        <div className="flex items-center flex-1 min-w-0 gap-2">
          {mode === 'clip' && (
            <button
              type="button"
              className="mr-1 btn btn-circle btn-ghost btn-sm text-base-content/60 hover:text-base-content"
              onClick={onBack}
              title="返回"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
            </button>
          )}
          <img src="/src/assets/logo.svg" alt="Logo" className="w-6 h-6 rounded shrink-0 " />
          <h1 className="whitespace-nowrap" style={{ color: 'var(--color-gray-800, #1E2939)', fontFamily: 'Quicksand', fontSize: '20px', fontStyle: 'normal', fontWeight: 700, lineHeight: '28px' }}>Mediahub</h1>
          <span className="text-xl font-normal text-base-300 shrink-0">|</span>
          <div>
            <h1 className="truncate" style={{ color: 'var(--color-text-default, #020618)', fontFamily: 'var(--font-family-sans, "Noto Sans SC")', fontSize: 'var(--font-size-xl, 20px)', fontStyle: 'normal', fontWeight: 600, lineHeight: 'var(--font-leading-7, 28px)', letterSpacing: 'var(--font-tracking-normal, 0)' }}>{contentName}</h1>
            {startTime && <p className="text-sm" style={{ color: 'var(--color-text-secondary, #6A7282)', fontFamily: 'var(--font-family-sans, "Noto Sans SC")', fontStyle: 'normal', fontWeight: 400, lineHeight: 'var(--font-leading-5, 20px)', letterSpacing: 'var(--font-tracking-normal, 0)' }}>{startTime}</p>}
          </div>
        </div>
        {mode === 'clip' ? (
          <button
            type="button"
            className="btn btn-circle btn-ghost btn-sm text-base-content/60 hover:text-base-content"
            onClick={onBack}
            title="关闭"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        ) : (
          <div className="flex items-center gap-3 shrink-0">
            <div className="relative flex items-center" ref={layoutRef}>
            <button
              type="button"
              className="flex items-center gap-2 px-3 text-sm font-medium bg-white border rounded-md h-9 text-base-content border-black/30 hover:bg-base-100"
              onClick={() => setLayoutOpen(!layoutOpen)}
            >
              <img src="/src/assets/4gg.svg" alt="" className="w-5 h-5" />
              <span className="text-sm whitespace-nowrap">画面布局</span>
              <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>
            {layoutOpen && (
              <div className="absolute right-0 z-50 px-6 py-6 mt-1 bg-white border shadow-xl top-full border-base-200 rounded-xl" style={{ width: '804px', height: '194px' }}>
                <div className="mb-2 text-xs text-base-content" style={{ color: 'var(--color-text-default, #020618)', fontFamily: 'var(--font-family-sans, "Noto Sans SC")', fontSize: 'var(--font-size-base, 16px)', fontStyle: 'normal', fontWeight: 500, lineHeight: 'var(--font-leading-6, 24px)', letterSpacing: 'var(--font-tracking-normal, 0)' }}>画面布局</div>
                <div className="flex gap-4">
                  <div className="flex-3">
                    <div className="flex items-center pl-2 mb-2 rounded bg-base-300" style={{ width: '372px', height: '32px', color: 'var(--color-text-secondary, #6A7282)', fontFamily: 'var(--font-family-sans, "Noto Sans SC")', fontSize: 'var(--font-size-base, 16px)', fontStyle: 'normal', fontWeight: 400, lineHeight: 'var(--font-leading-6, 24px)', letterSpacing: 'var(--font-tracking-normal, 0)' }}>宫格布局</div>
                    <div className="flex gap-2">
                      <div className={`flex flex-col items-center justify-center w-28 h-[74px] gap-1 border rounded-lg cursor-pointer hover:bg-base-100 ${layout === 'grid-2x2' ? 'border-primary' : 'border-base-200'}`} onClick={() => { onLayoutChange?.('grid-2x2'); setLayoutOpen(false); logger.operation('内容库播放', '布局切换', '切换为单画面布局'); }}>
                        <img src={layout === 'grid-2x2' ? '/src/assets/1fen-active.svg' : '/src/assets/1fen.svg'} alt="" className="w-28 h-[74px]" />
                      </div>
                      <div className={`flex flex-col items-center justify-center w-28 h-[74px] gap-1 border rounded-lg cursor-pointer hover:bg-base-100 ${layout === 'grid-3x2' ? 'border-primary' : 'border-base-200'}`} onClick={() => { onLayoutChange?.('grid-3x2'); setLayoutOpen(false); logger.operation('内容库播放', '布局切换', '切换为双画面布局'); }}>
                        <img src={layout === 'grid-3x2' ? '/src/assets/2fen-active.svg' : '/src/assets/2fen.svg'} alt="" className="w-28 h-[74px]" />
                      </div>
                      <div className={`flex flex-col items-center justify-center w-28 h-[74px] gap-1 border rounded-lg cursor-pointer hover:bg-base-100 ${layout === 'grid-3x3' ? 'border-primary' : 'border-base-200'}`} onClick={() => { onLayoutChange?.('grid-3x3'); setLayoutOpen(false); logger.operation('内容库播放', '布局切换', '切换为四画面布局'); }}>
                        <img src={layout === 'grid-3x3' ? '/src/assets/4fen-active.svg' : '/src/assets/4fen.svg'} alt="" className="w-28 h-[74px]" />
                      </div>
                    </div>
                  </div>
                  <div className="flex-2">
                    <div className="flex items-center pl-2 mb-2 rounded bg-base-300" style={{ width: '240px', height: '32px', color: 'var(--color-text-secondary, #6A7282)', fontFamily: 'var(--font-family-sans, "Noto Sans SC")', fontSize: 'var(--font-size-base, 16px)', fontStyle: 'normal', fontWeight: 400, lineHeight: 'var(--font-leading-6, 24px)', letterSpacing: 'var(--font-tracking-normal, 0)' }}>演讲者布局</div>
                    <div className="flex gap-2">
                      <div className={`flex flex-col items-center justify-center w-28 h-[74px] gap-1 border rounded-lg cursor-pointer hover:bg-base-100 ${layout === 'speaker-left' ? 'border-primary' : 'border-base-200'}`} onClick={() => { onLayoutChange?.('speaker-left'); setLayoutOpen(false); logger.operation('内容库播放', '布局切换', '切换为演讲者左侧布局'); }}>
                        <img src={layout === 'speaker-left' ? '/src/assets/1d1x-active.svg' : '/src/assets/1d1x.svg'} alt="" className="w-28 h-[74px]" />
                      </div>
                      <div className={`flex flex-col items-center justify-center w-28 h-[74px] gap-1 border rounded-lg cursor-pointer hover:bg-base-100 ${layout === 'speaker-right' ? 'border-primary' : 'border-base-200'}`} onClick={() => { onLayoutChange?.('speaker-right'); setLayoutOpen(false); logger.operation('内容库播放', '布局切换', '切换为演讲者右侧布局'); }}>
                        <img src={layout === 'speaker-right' ? '/src/assets/1d2x-active.svg' : '/src/assets/1d2x.svg'} alt="" className="w-28 h-[74px]" />
                      </div>
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center pl-2 mb-2 rounded bg-base-300" style={{ width: '112px', height: '32px', color: 'var(--color-text-secondary, #6A7282)', fontFamily: 'var(--font-family-sans, "Noto Sans SC")', fontSize: 'var(--font-size-base, 16px)', fontStyle: 'normal', fontWeight: 400, lineHeight: 'var(--font-leading-6, 24px)', letterSpacing: 'var(--font-tracking-normal, 0)' }}>画中画</div>
                    <div className={`flex flex-col items-center justify-center w-28 h-[74px] gap-1 border rounded-lg cursor-pointer hover:bg-base-100 ${layout === 'pip' ? 'border-primary' : 'border-base-200'}`} onClick={() => { onLayoutChange?.('pip'); setLayoutOpen(false); logger.operation('内容库播放', '布局切换', '切换为画中画布局'); }}>
                      <img src={layout === 'pip' ? '/src/assets/huazhonghua-active.svg' : '/src/assets/huazhonghua.svg'} alt="" className="w-28 h-[74px]" />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
          <button
            type="button"
            className="flex items-center gap-2 px-4 text-sm font-medium bg-white border rounded-md h-9 text-base-content border-black/30 hover:bg-base-100"
            onClick={onClip}
          >
            <img src="/src/assets/jianji.svg" alt="" className="w-4 h-4" />
            <span>剪辑</span>
          </button>
          <button
            type="button"
            className="flex items-center gap-2 px-4 text-sm font-medium rounded-md h-9 bg-primary text-primary-content hover:bg-primary/90"
            onClick={() => {}}
          >
            <img src="/src/assets/dc.svg" alt="" className="w-5 h-5" />
            <span>导出视频</span>
          </button>
        </div>
      )}
      </div>
    </header>
  );
};

/* ─── LibraryVideoPlayer ─── */

export const LibraryVideoPlayer: React.FC<{ sources?: string[]; layout?: string; onSwapChannels?: (from: number, to: number) => void }> = ({ sources = ['/src/assets/video1.mp4', '/src/assets/video1.mp4', '/src/assets/video1.mp4'], layout = 'grid-2x2', onSwapChannels }) => {
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [speed, setSpeed] = useState(1.0);
  const [progress, setProgress] = useState(0);
  const [timeText, setTimeText] = useState('00:00:00 / 00:00:00');
  const [overlayType, setOverlayType] = useState<'play' | 'pause' | null>(null);
  const overlayTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [volumeOpen, setVolumeOpen] = useState(false);
  const [speedOpen, setSpeedOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    logger.info('内容库播放', '加载', `加载内容库播放页面，布局：${layout}，${sources.length} 个通道`);
  }, []);
  const playerRef = useRef<HTMLDivElement>(null);
  const speedRef = useRef<HTMLDivElement>(null);
  const volumeRef = useRef<HTMLDivElement>(null);
  const [zoomedIndex, setZoomedIndex] = useState<number | null>(null);
  const [channelMenuIndex, setChannelMenuIndex] = useState<number | null>(null);
  const [channelMenuPos, setChannelMenuPos] = useState({ x: 0, y: 0 });
  const [mutedChannels, setMutedChannels] = useState<Set<number>>(new Set());
  const channelNamesRef = useRef<string[]>(['通道1', '通道2', '通道3', '通道4']);
  const [channelNames, setChannelNames] = useState<string[]>(['通道1', '通道2', '通道3', '通道4']);
  const clickTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const savedPositions = useRef<number[]>([]);
  const lastPlayPosition = useRef(0);
  const hasPlayed = useRef(false);

  useEffect(() => {
    videoRefs.current.forEach((video) => {
      if (video) {
        video.volume = volume;
        video.playbackRate = speed;
      }
    });
  }, [speed, volume]);

  useEffect(() => {
    const firstVideo = videoRefs.current[0];
    if (!firstVideo) return;

    const handleTimeUpdate = () => {
      if (!firstVideo.duration) return;
      const percent = (firstVideo.currentTime / firstVideo.duration) * 100;
      setProgress(Math.round(percent));
      const formatTime = (t: number) => {
        const h = String(Math.floor(t / 3600)).padStart(2, '0');
        const m = String(Math.floor((t % 3600) / 60)).padStart(2, '0');
        const s = String(Math.floor(t % 60)).padStart(2, '0');
        return `${h}:${m}:${s}`;
      };
      setTimeText(`${formatTime(firstVideo.currentTime)} / ${formatTime(firstVideo.duration)}`);
      lastPlayPosition.current = firstVideo.currentTime;
      // 瀹炴椂鍚屾鎵€鏈変粠瑙嗛鍒颁富瑙嗛鐨勬椂闂磋酱
      videoRefs.current.forEach((video, i) => {
        if (i === 0 || !video?.duration) return;
        if (Math.abs(video.currentTime - firstVideo.currentTime) > 0.03) {
          video.currentTime = firstVideo.currentTime;
        }
      });
    };

    firstVideo.addEventListener('timeupdate', handleTimeUpdate);
    return () => firstVideo.removeEventListener('timeupdate', handleTimeUpdate);
  }, [layout, zoomedIndex]);

  useEffect(() => {
    const target = videoRefs.current[0];
    videoRefs.current.forEach((video, i) => {
      if (!video) return;
      if (i > 0 && target?.duration) video.currentTime = target.currentTime;
      if (isPlaying) video.play().catch(() => {});
      else video.pause();
    });
  }, [sources, layout, zoomedIndex]);

  useEffect(() => {
    const handleFsChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (speedRef.current && !speedRef.current.contains(e.target as Node)) {
        setSpeedOpen(false);
      }
      if (volumeRef.current && !volumeRef.current.contains(e.target as Node)) {
        setVolumeOpen(false);
      }
    };
    if (speedOpen || volumeOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [speedOpen, volumeOpen]);

  const togglePlay = () => {
    const nextState = !isPlaying;
    if (nextState) hasPlayed.current = true;
    setIsPlaying(nextState);
    logger.operation('内容库播放', nextState ? '播放' : '暂停', `${nextState ? '播放' : '暂停'}视频`);
    videoRefs.current.forEach((video) => {
      if (!video) return;
      nextState ? video.play() : video.pause();
    });
  };

  const handlePlayerClick = () => {
    clearTimeout(clickTimer.current);
    clickTimer.current = setTimeout(() => {
      togglePlay();
      setOverlayType(isPlaying ? 'pause' : 'play');
      clearTimeout(overlayTimer.current);
      overlayTimer.current = setTimeout(() => setOverlayType(null), 800);
    }, 250);
  };

  const handleVideoDblClick = (index: number) => {
    clearTimeout(clickTimer.current);
    savedPositions.current = videoRefs.current.map(v => v?.currentTime || 0);
    lastPlayPosition.current = videoRefs.current[0]?.currentTime || 0;
    if (zoomedIndex !== null) {
      setZoomedIndex(null);
    } else {
      setZoomedIndex(index);
    }
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const percent = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    logger.operation('内容库播放', '进度', `拖动进度到 ${Math.round(percent)}%`);
    const firstVideo = videoRefs.current[0];
    if (!firstVideo?.duration) return;
    const time = (percent / 100) * firstVideo.duration;
    videoRefs.current.forEach((video) => {
      if (video?.duration) video.currentTime = time;
    });
    setProgress(percent);
    const formatTime = (t: number) => {
      const h = String(Math.floor(t / 3600)).padStart(2, '0');
      const m = String(Math.floor((t % 3600) / 60)).padStart(2, '0');
      const s = String(Math.floor(t % 60)).padStart(2, '0');
      return `${h}:${m}:${s}`;
    };
    setTimeText(`${formatTime(time)} / ${formatTime(firstVideo.duration)}`);
  };

  const handleVolumeChange = (value: number) => {
    setVolume(value);
    logger.operation('内容库播放', '音量', `调整音量为 ${Math.round(value * 100)}%`);
  };

  const handleSpeedChange = (newSpeed: number) => {
    setSpeed(newSpeed);
    logger.operation('内容库播放', '倍速', `切换倍速为 ${newSpeed.toFixed(1)}x`);
  };

  const handleChannelMenu = (index: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const rect = (e.target as HTMLElement).getBoundingClientRect();
    setChannelMenuPos({ x: rect.right - 144, y: rect.bottom + 4 });
    setChannelMenuIndex(index);
  };

  const handleChannelAction = (action: string) => {
    if (channelMenuIndex === null) return;
    if (action.startsWith('☑') || action.startsWith('☐')) {
      const name = action.replace(/^[☑☐]\s*/, '').trim();
      const idx = channelNames.indexOf(name);
      if (idx >= 0) {
        const wasMuted = mutedChannels.has(idx);
        setMutedChannels(prev => {
          const next = new Set(prev);
          if (next.has(idx)) next.delete(idx);
          else next.add(idx);
          return next;
        });
        logger.operation('内容库播放', '音频', `${wasMuted ? '取消静音' : '静音'} ${name}`);
      }
    } else {
      const name = action.replace(/^[●○]\s*/, '').trim();
      const idx = channelNames.indexOf(name);
      if (idx >= 0 && idx !== channelMenuIndex && onSwapChannels) {
        onSwapChannels(channelMenuIndex, idx);
        const newNames = [...channelNames];
        [newNames[channelMenuIndex], newNames[idx]] = [newNames[idx], newNames[channelMenuIndex]];
        channelNamesRef.current = newNames;
        setChannelNames(newNames);
        logger.operation('内容库播放', '通道切换', `${channelNames[channelMenuIndex]} 与 ${channelNames[idx]} 互换`);
      }
    }
    setChannelMenuIndex(null);
  };

  const toggleFullscreen = async () => {
    if (!document.fullscreenElement) {
      await playerRef.current?.requestFullscreen();
      setIsFullscreen(true);
      logger.operation('内容库播放', '全屏', '进入全屏');
    } else {
      await document.exitFullscreen();
      setIsFullscreen(false);
      logger.operation('内容库播放', '全屏', '退出全屏');
    }
  };

  const renderGridLayout = () => {
    let sourcesToRender = sources;

    if (zoomedIndex !== null) {
      sourcesToRender = [sources[zoomedIndex!]];
    } else if (layout === 'grid-2x2') {
      sourcesToRender = sources.slice(0, 1);
    } else if (layout === 'grid-3x2') {
      sourcesToRender = sources.slice(0, 2);
    } else if (layout === 'grid-3x3') {
      sourcesToRender = sources.slice(0, 4);
    }

    const isTwoCh = zoomedIndex === null && layout === 'grid-3x2';
    const displayCount = sourcesToRender.length;

    if (isTwoCh) {
      return (
        <div className="w-full cursor-pointer" onClick={handlePlayerClick}>
          <div className="flex w-full gap-px md:gap-0.5">
            {sourcesToRender.map((src, index) => (
              <div key={index} className="relative overflow-hidden group" style={{ flex: '1 1 0%', aspectRatio: '16/9' }}>
                <video
                  ref={(el) => { videoRefs.current[index] = el; }}
                  src={src}
                  className="object-cover w-full h-full"
                  muted={mutedChannels.has(index)}
                  preload="auto"
                  playsInline
                  onLoadedMetadata={(e) => {
                    const video = e.target as HTMLVideoElement;
                    if (video.currentTime === 0 && savedPositions.current[index] > 0) {
                      video.currentTime = savedPositions.current[index];
                      savedPositions.current[index] = 0;
                    } else if (video.currentTime === 0) {
                      video.currentTime = videoRefs.current[0]?.currentTime || lastPlayPosition.current || 0.1;
                    }
                  }}
                  onDoubleClick={() => handleVideoDblClick(index)}
                />
                {!isPlaying && !hasPlayed.current && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
                    <span className="px-2 py-0.5 rounded bg-black/50 text-white text-xs">
                      {channelNames[index] || `通道${index + 1}`}
                    </span>
                  </div>
                )}
                <button
                  className="absolute z-10 flex items-center justify-center w-6 h-6 rounded bg-black/40 text-white/80 hover:bg-black/60 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity" style={{ top: '10px', right: '10px', width: '24px', height: '24px' }}
                  onClick={(e) => handleChannelMenu(index, e)}
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                    <circle cx="5" cy="12" r="2" />
                    <circle cx="12" cy="12" r="2" />
                    <circle cx="19" cy="12" r="2" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        </div>
      );
    }

    return (
      <div className="w-full cursor-pointer" onClick={handlePlayerClick}>
        <div
          className={`flex justify-center w-full`}
          style={zoomedIndex !== null && isGrid ? { aspectRatio: '16/9' } : undefined}
        >
          <div
            className={`w-full gap-px md:gap-0.5 min-w-0 min-h-0`}
            style={{
              height: '100%',
              display: 'grid',
              gridTemplateColumns: displayCount <= 1 ? '1fr' : '1fr 1fr',
              gridTemplateRows: displayCount <= 2 ? '1fr' : '1fr 1fr',
            }}
          >
            {sourcesToRender.map((src, index) => (
              <div key={index} className="relative w-full h-full group" style={{ aspectRatio: '16/9' }}>
                <video
                  ref={(el) => { videoRefs.current[index] = el; }}
                  src={src}
                  className="object-cover w-full h-full"
                  muted={mutedChannels.has(index)}
                  preload="auto"
                  playsInline
                  onLoadedMetadata={(e) => {
                    const video = e.target as HTMLVideoElement;
                    if (video.currentTime === 0 && savedPositions.current[index] > 0) {
                      video.currentTime = savedPositions.current[index];
                      savedPositions.current[index] = 0;
                    } else if (video.currentTime === 0) {
                      video.currentTime = videoRefs.current[0]?.currentTime || lastPlayPosition.current || 0.1;
                    }
                  }}
                  onDoubleClick={() => handleVideoDblClick(index)}
                />
                {!isPlaying && !hasPlayed.current && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
                    <span className="px-2 py-0.5 rounded bg-black/50 text-white text-xs">
                      {channelNames[index] || `通道${index + 1}`}
                    </span>
                  </div>
                )}
                <button
                  className="absolute z-10 flex items-center justify-center w-6 h-6 rounded bg-black/40 text-white/80 hover:bg-black/60 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity" style={{ top: '10px', right: '10px', width: '24px', height: '24px' }}
                  onClick={(e) => handleChannelMenu(index, e)}
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                    <circle cx="5" cy="12" r="2" />
                    <circle cx="12" cy="12" r="2" />
                    <circle cx="19" cy="12" r="2" />
                  </svg>
                </button>
              </div>
            ))}
            {zoomedIndex === null && displayCount < 4 && layout === 'grid-3x3' && (
              <div key="placeholder" className="relative w-full h-full group" style={{ aspectRatio: '16/9' }}>
                <video
                  ref={(el) => { videoRefs.current[displayCount] = el; }}
                  src={sources[0]}
                  className="object-cover w-full h-full"
                  muted
                  preload="auto"
                  playsInline
                  onLoadedMetadata={(e) => {
                    const video = e.target as HTMLVideoElement;
                    if (video.currentTime === 0 && savedPositions.current[displayCount] > 0) {
                      video.currentTime = savedPositions.current[displayCount];
                      savedPositions.current[displayCount] = 0;
                    } else if (video.currentTime === 0) {
                      video.currentTime = videoRefs.current[0]?.currentTime || lastPlayPosition.current || 0.1;
                    }
                  }}
                  onDoubleClick={() => handleVideoDblClick(displayCount)}
                />
                {!isPlaying && !hasPlayed.current && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
                    <span className="px-2 py-0.5 rounded bg-black/50 text-white text-xs">
                      {channelNames[displayCount] || `通道${displayCount + 1}`}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderSpeakerLayout = () => {
    if (zoomedIndex !== null) {
      const idx = zoomedIndex;
      return (
        <div className="w-full cursor-pointer" onClick={handlePlayerClick} style={{ aspectRatio: '16/9' }}>
          <div className="relative w-full h-full group">
            <video
              ref={(el) => { videoRefs.current[idx] = el; }}
              src={sources[idx] || sources[0]}
              className="absolute inset-0 object-cover w-full h-full"
              muted={mutedChannels.has(idx)}
              preload="auto"
              playsInline
              onLoadedMetadata={(e) => {
                const video = e.target as HTMLVideoElement;
                if (video.currentTime === 0 && savedPositions.current[idx] > 0) {
                  video.currentTime = savedPositions.current[idx];
                  savedPositions.current[idx] = 0;
                } else if (video.currentTime === 0) {
                  video.currentTime = videoRefs.current[0]?.currentTime || lastPlayPosition.current || 0.1;
                }
              }}
              onDoubleClick={() => handleVideoDblClick(idx)}
            />
            {!isPlaying && !hasPlayed.current && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
                <span className="px-2 py-0.5 rounded bg-black/50 text-white text-xs">{channelNames[idx] || `通道${idx + 1}`}</span>
              </div>
            )}
            <button
              className="absolute z-10 flex items-center justify-center w-6 h-6 rounded bg-black/40 text-white/80 hover:bg-black/60 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity" style={{ top: '10px', right: '10px', width: '24px', height: '24px' }}
              onClick={(e) => handleChannelMenu(idx, e)}
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                <circle cx="5" cy="12" r="2" />
                <circle cx="12" cy="12" r="2" />
                <circle cx="19" cy="12" r="2" />
              </svg>
            </button>
          </div>
        </div>
      );
    }
    const mainFirst = layout === 'speaker-left';
    const smallCount = mainFirst ? 1 : 2;
    return (
      <div className="grid grid-cols-3 gap-px md:gap-0.5 cursor-pointer" onClick={handlePlayerClick}>
        <div className="relative col-span-2 row-span-2 group" style={{ aspectRatio: '16/9' }}>
          <video
            ref={(el) => { videoRefs.current[0] = el; }}
            src={sources[0]}
            className="object-cover w-full h-full"
            muted={mutedChannels.has(0)}
            preload="auto"
            playsInline
            onLoadedMetadata={(e) => {
              const video = e.target as HTMLVideoElement;
              if (video.currentTime === 0 && savedPositions.current[0] > 0) {
                video.currentTime = savedPositions.current[0];
                savedPositions.current[0] = 0;
              } else if (video.currentTime === 0) {
                video.currentTime = videoRefs.current[0]?.currentTime || lastPlayPosition.current || 0.1;
              }
            }}
            onDoubleClick={() => handleVideoDblClick(0)}
          />
          {!isPlaying && !hasPlayed.current && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
              <span className="px-2 py-0.5 rounded bg-black/50 text-white text-xs">
                {channelNames[0] || '通道1'}
              </span>
            </div>
          )}
          <button
            className="absolute z-10 flex items-center justify-center w-6 h-6 rounded bg-black/40 text-white/80 hover:bg-black/60 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity" style={{ top: '10px', right: '10px', width: '24px', height: '24px' }}
            onClick={(e) => handleChannelMenu(0, e)}
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
              <circle cx="5" cy="12" r="2" />
              <circle cx="12" cy="12" r="2" />
              <circle cx="19" cy="12" r="2" />
            </svg>
          </button>
        </div>
        <div className={`col-span-1 row-span-2 ${smallCount > 1 ? 'grid grid-rows-2' : 'flex flex-col justify-center'} gap-px md:gap-0.5`}>
          {Array.from({ length: smallCount }, (_, i) => i + 1).map((idx) => (
            <div key={idx} className="relative w-full group" style={{ aspectRatio: '16/9' }}>
              <video
                ref={(el) => { videoRefs.current[idx] = el; }}
                src={sources[idx] || sources[0]}
                className="object-cover w-full h-full"
                muted={mutedChannels.has(idx)}
                preload="auto"
                playsInline
                onLoadedMetadata={(e) => {
                  const video = e.target as HTMLVideoElement;
                  if (video.currentTime === 0 && savedPositions.current[idx] > 0) {
                    video.currentTime = savedPositions.current[idx];
                    savedPositions.current[idx] = 0;
                  } else if (video.currentTime === 0) {
                    video.currentTime = videoRefs.current[0]?.currentTime || lastPlayPosition.current || 0.1;
                  }
                }}
                onDoubleClick={() => handleVideoDblClick(idx)}
              />
              {!isPlaying && !hasPlayed.current && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
                  <span className="px-2 py-0.5 rounded bg-black/50 text-white text-xs">
                    {channelNames[idx] || `通道${idx + 1}`}
                  </span>
                </div>
              )}
              <button
                className="absolute z-10 flex items-center justify-center w-6 h-6 rounded bg-black/40 text-white/80 hover:bg-black/60 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity" style={{ top: '10px', right: '10px', width: '24px', height: '24px' }}
                onClick={(e) => handleChannelMenu(idx, e)}
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                  <circle cx="5" cy="12" r="2" />
                  <circle cx="12" cy="12" r="2" />
                  <circle cx="19" cy="12" r="2" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderPipLayout = () => (
    <div className="relative cursor-pointer" onClick={handlePlayerClick} style={{ aspectRatio: '16/9' }}>
      <div className="absolute inset-0 group">
        <video
          ref={(el) => { videoRefs.current[0] = el; }}
          src={sources[0]}
          className="object-cover w-full h-full"
          muted={mutedChannels.has(0)}
          preload="auto"
          playsInline
          onLoadedMetadata={(e) => {
            const video = e.target as HTMLVideoElement;
            if (video.currentTime === 0 && savedPositions.current[0] > 0) {
              video.currentTime = savedPositions.current[0];
              savedPositions.current[0] = 0;
            } else if (video.currentTime === 0) {
              video.currentTime = videoRefs.current[0]?.currentTime || lastPlayPosition.current || 0.1;
            }
          }}
          onDoubleClick={() => handleVideoDblClick(0)}
        />
        {!isPlaying && !hasPlayed.current && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
            <span className="px-2 py-0.5 rounded bg-black/50 text-white text-xs">
              通道1
            </span>
          </div>
        )}
        <button
          className="absolute z-10 flex items-center justify-center w-6 h-6 rounded bg-black/40 text-white/80 hover:bg-black/60 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity" style={{ top: '10px', right: '10px', width: '24px', height: '24px' }}
          onClick={(e) => handleChannelMenu(0, e)}
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
            <circle cx="5" cy="12" r="2" />
            <circle cx="12" cy="12" r="2" />
            <circle cx="19" cy="12" r="2" />
          </svg>
        </button>
      </div>
      {zoomedIndex === null && (
        <div className="absolute w-1/4 bottom-4 right-4 h-1/4">
          <div className="relative w-full h-full group">
            <video
              ref={(el) => { videoRefs.current[1] = el; }}
              src={sources[1] || sources[0]}
              className="object-cover w-full h-full rounded-lg shadow-lg"
              muted={mutedChannels.has(1)}
              preload="auto"
              playsInline
              onLoadedMetadata={(e) => {
                const video = e.target as HTMLVideoElement;
                if (video.currentTime === 0 && savedPositions.current[1] > 0) {
                  video.currentTime = savedPositions.current[1];
                  savedPositions.current[1] = 0;
                } else if (video.currentTime === 0) {
                  video.currentTime = videoRefs.current[0]?.currentTime || lastPlayPosition.current || 0.1;
                }
              }}
              onDoubleClick={() => handleVideoDblClick(1)}
            />
            {!isPlaying && !hasPlayed.current && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
                <span className="px-2 py-0.5 rounded bg-black/50 text-white text-xs">
                  通道2
                </span>
              </div>
            )}
            <button
              className="absolute z-10 flex items-center justify-center w-6 h-6 rounded bg-black/40 text-white/80 hover:bg-black/60 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity" style={{ top: '10px', right: '10px', width: '24px', height: '24px' }}
              onClick={(e) => handleChannelMenu(1, e)}
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                <circle cx="5" cy="12" r="2" />
                <circle cx="12" cy="12" r="2" />
                <circle cx="19" cy="12" r="2" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </div>
  );

  const isGrid = layout?.startsWith('grid');

  const chCount = zoomedIndex !== null ? 1 : layout === 'grid-2x2' ? 1 : layout === 'grid-3x2' ? 2 : layout === 'grid-3x3' ? 4 : layout === 'speaker-left' ? 2 : layout === 'speaker-right' ? 3 : layout === 'pip' ? 2 : sources.length;
  const actionMenuItems = [
    { label: '视频', header: true },
    ...Array.from({ length: chCount }, (_, i) => ({
      label: `${channelMenuIndex === i ? '●' : '○'} ${channelNames[i] || `通道${i + 1}`}`, radio: true,
    })),
    { label: '', divider: true },
    { label: '音频', header: true },
    ...(channelMenuIndex !== null ? [{
      label: `${mutedChannels.has(channelMenuIndex) ? '☐' : '☑'} ${channelNames[channelMenuIndex] || `通道${channelMenuIndex + 1}`}`, checkbox: true,
    }] : []),
  ];

  return (
    <section className="flex flex-col items-center justify-center flex-1 min-h-0 overflow-y-auto font-sans" style={{ padding: '24px' }}>
      <div className="w-full mx-auto overflow-hidden bg-black shadow-2xl rounded-xl" ref={playerRef} style={{ maxWidth: zoomedIndex === null && ((layout === 'grid-3x2') || layout?.startsWith('speaker')) ? '100%' : 'min(calc((100vh - 181px) * 16/9), calc(100vw - 48px))' }}>
        <div className="relative">
          {isGrid ? renderGridLayout() : layout?.startsWith('speaker') ? renderSpeakerLayout() : renderPipLayout()}
          {overlayType && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="flex items-center justify-center w-16 h-16 rounded-full bg-black/50">
                {overlayType === 'play' ? (
                  <svg className="w-8 h-8 text-white" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                ) : (
                  <svg className="w-8 h-8 text-white" viewBox="0 0 24 24" fill="currentColor">
                    <rect x="6" y="4" width="4" height="16" rx="1" />
                    <rect x="14" y="4" width="4" height="16" rx="1" />
                  </svg>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="relative flex flex-wrap items-center justify-between gap-1 px-2 md:px-5 md:gap-2" style={{ backgroundColor: '#404040', height: '53px' }}>
          <div className="absolute inset-x-0 top-0 cursor-pointer group" style={{ height: '5px' }} onClick={handleSeek}>
            <div className="w-full h-full bg-white/20 group-hover:h-1.5 transition-all duration-150">
              <div className="relative h-full transition-all duration-200 bg-primary" style={{ width: `${progress}%` }}>
                <div className="absolute right-0 w-3 h-3 transition-opacity -translate-y-1/2 shadow-md opacity-0 top-1/2 bg-primary group-hover:opacity-100" />
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="btn btn-circle btn-ghost btn-sm text-white/80 hover:text-primary"
              onClick={() => {
                togglePlay();
                setOverlayType(isPlaying ? 'pause' : 'play');
                clearTimeout(overlayTimer.current);
                overlayTimer.current = setTimeout(() => setOverlayType(null), 800);
              }}
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                {isPlaying ? (
                  <>
                    <rect x="6" y="4" width="4" height="16" rx="1" />
                    <rect x="14" y="4" width="4" height="16" rx="1" />
                  </>
                ) : (
                  <path d="M8 5v14l11-7z" />
                )}
              </svg>
            </button>

            <div className="relative flex items-center" ref={volumeRef}>
              <button
                type="button"
                className="btn btn-circle btn-ghost btn-sm text-white/60 hover:text-white"
                onClick={() => setVolumeOpen(!volumeOpen)}
                onMouseEnter={() => setVolumeOpen(true)}
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M11 5L6 9H2v6h4l5 4V5z" />
                  <path d="M19.07 4.93a10 10 0 010 14.14M15.54 8.46a5 5 0 010 7.07" />
                </svg>
              </button>
              {volumeOpen && (
                <div className="absolute py-3 mb-3 -translate-x-1/2 rounded-lg shadow-xl bottom-full left-1/2" style={{ backgroundColor: 'rgba(0,0,0,0.8)', width: '40px' }}
                  onMouseLeave={() => setVolumeOpen(false)}>
                  <div className="flex flex-col items-center gap-2">
                    <span className="text-xs select-none text-white/80">{Math.round(volume * 100)}</span>
                    <div className="relative rounded-sm" style={{ width: '4px', height: '80px', backgroundColor: 'rgba(255,255,255,0.2)', cursor: 'pointer' }}
                      onMouseDown={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        const percent = Math.max(0, Math.min(100, ((rect.bottom - e.clientY) / rect.height) * 100));
                        handleVolumeChange(percent / 100);
                        const track = e.currentTarget;
                        const handleMouseMove = (me: MouseEvent) => {
                          const r = track.getBoundingClientRect();
                          const pct = Math.max(0, Math.min(100, ((r.bottom - me.clientY) / r.height) * 100));
                          handleVolumeChange(pct / 100);
                        };
                        const handleMouseUp = () => {
                          document.removeEventListener('mousemove', handleMouseMove);
                          document.removeEventListener('mouseup', handleMouseUp);
                        };
                        document.addEventListener('mousemove', handleMouseMove);
                        document.addEventListener('mouseup', handleMouseUp);
                      }}>
                      <div className="absolute bottom-0 w-full transition-all duration-100" style={{ height: `${volume * 100}%`, backgroundColor: 'var(--color-primary)', borderRadius: '2px' }} />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <span className="font-mono text-xs md:text-sm text-white/60 tabular-nums whitespace-nowrap">{timeText}</span>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex items-center text-sm" ref={speedRef}>
              <button
                type="button"
                className="text-sm text-white/60 hover:text-white"
                onClick={() => setSpeedOpen(!speedOpen)}
              >
                {speed.toFixed(1)}x
              </button>
              {speedOpen && (
                <div className="absolute right-0 flex flex-col gap-1 p-2 mb-2 border shadow-xl bottom-full rounded-xl border-base-200 bg-base-100">
                  {[0.5, 1.0, 1.5, 2.0].map((item) => (
                    <button
                      type="button"
                      key={item}
                      className={`px-3 py-1 text-sm transition-colors rounded-md ${item === speed ? 'text-primary font-semibold' : 'text-base-content/70 hover:text-base-content'}`}
                      onClick={() => { handleSpeedChange(item); setSpeedOpen(false); }}
                    >
                      {item.toFixed(1)}x
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button
              type="button"
              className="btn btn-circle btn-ghost btn-sm text-white/60 hover:text-white"
              onClick={toggleFullscreen}
              title={isFullscreen ? '退出全屏' : '全屏'}
            >
              {isFullscreen ? (
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3" />
                </svg>
              ) : (
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      <ActionMenu
        visible={channelMenuIndex !== null}
        position={channelMenuPos}
        items={actionMenuItems}
        onSelect={handleChannelAction}
        onClose={() => setChannelMenuIndex(null)}
      />
    </section>
  );
};

