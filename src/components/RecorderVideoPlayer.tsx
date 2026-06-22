import React, { useEffect, useMemo, useRef, useState } from 'react';
import Hls from 'hls.js';
import { logger } from '../utils/logger';

/* ─── 录像播放页面 ─── */

/* ─── VideoHeader ─── */

interface VideoHeaderProps {
  recorderName?: string;
  channel?: string;
  onChannelChange?: (channel: string) => void;
  channelLabels?: string[];
}

export const VideoHeader: React.FC<VideoHeaderProps> = ({ recorderName = '录像机', channel = '所有通道', onChannelChange, channelLabels = ['通道1', '通道2', '通道3', '通道4'] }) => {
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);

  const handleDateChange = (val: string) => {
    setDate(val);
    logger.operation('录制播放', '日期筛选', `选择日期 ${val}`);
  };

  const handleDownload = () => {
    window.open(`/src/pages/downloadPage.html?recorder=${encodeURIComponent(recorderName)}`, '_blank');
  };

  return (
    <header className="font-sans shadow-sm bg-base-100">
      <div className="flex items-center justify-between h-20 px-4 md:px-6 lg:px-10">
        <div className="flex items-center flex-1 min-w-0 gap-2">
          <img src="/src/assets/logo.svg" alt="Logo" className="w-6 h-6 rounded shrink-0" />
          <h1 className="whitespace-nowrap" style={{ color: 'var(--color-gray-800, #1E2939)', fontFamily: 'Quicksand', fontSize: '20px', fontStyle: 'normal', fontWeight: 700, lineHeight: '28px' }}>Mediahub</h1>
          <span className="text-xl font-normal text-base-300 shrink-0">|</span>
          <h1 className="truncate" style={{ color: 'var(--color-text-default, #020618)', fontFamily: 'var(--font-family-sans, "Noto Sans SC")', fontSize: 'var(--font-size-xl, 20px)', fontStyle: 'normal', fontWeight: 600, lineHeight: 'var(--font-leading-7, 28px)', letterSpacing: 'var(--font-tracking-normal, 0)' }}>{recorderName}</h1>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <select
            value={channel}
            onChange={(e) => onChannelChange?.(e.target.value)}
            className="px-3 text-sm border rounded-md outline-none h-9 border-black/30 bg-base-100 w-40 appearance-none pr-2.5"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23666' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
              backgroundRepeat: 'no-repeat',
              backgroundPosition: 'right 8px center',
              backgroundSize: '16px'
            }}>
            <option>所有通道</option>
            {channelLabels.map((label) => (
              <option key={label} value={label}>{label}</option>
            ))}
          </select>
          <input
            id="videoDate"
            type="date"
            className="px-3 text-sm border rounded-md outline-none h-9 border-black/30 bg-base-100 w-[200px]"
            value={date}
            onChange={(e) => handleDateChange(e.target.value)}
          />
          <button
            type="button"
            className="flex items-center gap-2 px-4 text-sm font-medium bg-white border rounded-md h-9 text-base-content border-black/30 hover:bg-base-100"
            onClick={() => {}}
          >
            <img src="/src/assets/tqznrk.svg" alt="" className="w-4 h-4" />
            <span>提取至内容库</span>
          </button>
          <button
            type="button"
            className="flex items-center gap-2 px-4 text-sm font-medium rounded-md h-9 bg-primary text-primary-content hover:bg-primary/90"
            onClick={handleDownload}
          >
            <img src="/src/assets/lxxzym.svg" alt="" className="w-4 h-4" />
            <span>录像下载页面</span>
          </button>
        </div>
      </div>
    </header>
  );
};

/* ─── VideoPlayer ─── */

export const VideoPlayer: React.FC<{ channel?: string; onChannelChange?: (channel: string) => void; channelLabels?: string[]; sourceUrls?: string[] }> = ({ channel = '所有通道', onChannelChange, channelLabels = ['通道1', '通道2', '通道3', '通道4'], sourceUrls }) => {
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const [isPlaying, setIsPlaying] = useState(true);
  const [volume, setVolume] = useState(0.5);
  const [loadedChannels, setLoadedChannels] = useState<Set<number>>(new Set());

  const handleChannelLoad = (index: number) => {
    setLoadedChannels(prev => { const next = new Set(prev); next.add(index); return next; });
  };
  const [speed, setSpeed] = useState(1.0);
  const [progress, setProgress] = useState(0);
  const [wallTime, setWallTime] = useState(() => new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }));

  useEffect(() => {
    logger.info('录制播放', '加载', `加载录制播放页面，${sources.length} 个通道`);
  }, []);

  const allSources = useMemo(
    () => channelLabels.map((_, i) => sourceUrls?.[i] || '/src/assets/video1.mp4'),
    [channelLabels, sourceUrls]
  );

  const sources = useMemo(() => {
    if (channel === '所有通道') return allSources;
    const index = channelLabels.indexOf(channel);
    return index >= 0 ? [allSources[index]] : allSources;
  }, [channel, allSources, channelLabels]);

  // HLS instances for RTSP proxy streams
  useEffect(() => {
    const instances: Hls[] = [];
    sources.forEach((src, i) => {
      const video = videoRefs.current[i];
      if (!video || !src.startsWith('/rtsp-hls/') || !Hls.isSupported()) return;
      const hls = new Hls();
      hls.loadSource(src);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        safePlay(video);
      });
      instances.push(hls);
    });
    return () => instances.forEach(h => h.destroy());
  }, [sources]);

  const gridClass = sources.length === 1 ? 'grid-cols-1 grid-rows-1' : 'grid-cols-2 grid-rows-2';

  useEffect(() => {
    videoRefs.current.forEach((video) => {
      if (video) {
        video.volume = volume;
        video.playbackRate = speed;
      }
    });
  }, [speed, volume]);

  useEffect(() => {
    const tick = setInterval(() => {
      const now = new Date();
      setWallTime(now.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }));
      const secs = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
      setProgress((secs / 86400) * 100);
    }, 1000);
    return () => clearInterval(tick);
  }, []);

  const safePlay = (video: HTMLVideoElement) => {
    video.play().catch((err) => {
      if (err.name !== 'AbortError') console.warn('play error:', err);
    });
  };

  useEffect(() => {
    const target = videoRefs.current[0];
    videoRefs.current.forEach((video, i) => {
      if (!video) return;
      if (i > 0 && target?.duration) video.currentTime = target.currentTime;
      if (isPlaying) safePlay(video);
      else video.pause();
    });
  }, [sources]);

  useEffect(() => {
    if (!isPlaying || sources.length <= 1) return;
    const interval = setInterval(() => {
      const target = videoRefs.current[0];
      if (!target) return;
      videoRefs.current.forEach((video, i) => {
        if (i === 0 || !video?.duration) return;
        if (Math.abs(video.currentTime - target.currentTime) > 0.3) {
          video.currentTime = target.currentTime;
        }
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isPlaying, sources]);

  const togglePlay = () => {
    const nextState = !isPlaying;
    setIsPlaying(nextState);
    logger.operation('录制播放', nextState ? '播放' : '暂停', `${nextState ? '播放' : '暂停'}视频`);
    videoRefs.current.forEach((video) => {
      if (!video) return;
      if (nextState) safePlay(video);
      else video.pause();
    });
  };

  const clickTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const savedPositions = useRef<number[]>([]);
  const lastPlayPosition = useRef(0);

  const handleGridClick = () => {
    clearTimeout(clickTimer.current);
    clickTimer.current = setTimeout(() => {
      togglePlay();
      setOverlayType(isPlaying ? 'pause' : 'play');
      clearTimeout(overlayTimer.current);
      overlayTimer.current = setTimeout(() => setOverlayType(null), 800);
    }, 250);
  };

  const handleSpeedChange = (newSpeed: number) => {
    setSpeed(newSpeed);
    logger.operation('录制播放', '倍速', `切换倍速为 ${newSpeed.toFixed(1)}x`);
  };

  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [showHint, setShowHint] = useState(false);
  const [volumeOpen, setVolumeOpen] = useState(false);
  const [speedOpen, setSpeedOpen] = useState(false);
  const playerRef = useRef<HTMLDivElement>(null);
  const speedRef = useRef<HTMLDivElement>(null);
  const volumeRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [overlayType, setOverlayType] = useState<'play' | 'pause' | null>(null);
  const overlayTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const toggleFullscreen = async () => {
    if (!document.fullscreenElement) {
      await playerRef.current?.requestFullscreen();
      setIsFullscreen(true);
      logger.operation('录制播放', '全屏', '进入全屏');
    } else {
      await document.exitFullscreen();
      setIsFullscreen(false);
      logger.operation('录制播放', '全屏', '退出全屏');
    }
  };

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

  const handleVolumeChange = (value: number) => {
    setVolume(value);
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const percent = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const firstVideo = videoRefs.current[0];
    if (!firstVideo?.duration) return;
    const time = (percent / 100) * firstVideo.duration;
    videoRefs.current.forEach((video) => {
      if (video?.duration) video.currentTime = time;
    });
    setProgress(percent);
    logger.operation('录制播放', '进度', `拖动进度到 ${Math.round(percent)}%`);
  };

  const handleVideoDblClick = (index: number) => {
    clearTimeout(clickTimer.current);
    savedPositions.current = videoRefs.current.map(v => v?.currentTime || 0);
    lastPlayPosition.current = videoRefs.current[0]?.currentTime || 0;
    if (!onChannelChange) return;
    if (sources.length > 1) {
      onChannelChange(channelLabels[index] || `通道${index + 1}`);
    } else {
      onChannelChange('所有通道');
    }
  };


  return (
    <section className="flex flex-col items-center justify-center flex-1 min-h-0 overflow-y-auto font-sans" style={{ padding: '24px' }}>
      <div className="w-full mx-auto overflow-hidden bg-black shadow-2xl rounded-xl" ref={playerRef}
        style={{ maxWidth: 'min(calc((100vh - 181px) * 16/9), calc(100vw - 48px))' }}>
          <div className="relative group" style={{ aspectRatio: '16/9' }}
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              setMousePos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
            }}
            onMouseEnter={() => setShowHint(true)}
            onMouseLeave={() => setShowHint(false)}>
            <div className="absolute inset-0 cursor-pointer" onClick={handleGridClick}>
              <div className="flex justify-center w-full h-full">
                <div
                  className={`w-full h-full gap-px md:gap-0.5 ${sources.length !== 2 ? 'min-w-0 min-h-0' : ''}`}
                  style={sources.length === 2
                    ? { display: 'flex', alignItems: 'center', justifyContent: 'center' }
                    : { display: 'grid', gridTemplateColumns: sources.length === 1 ? '1fr' : '1fr 1fr', gridTemplateRows: sources.length === 1 ? '1fr' : '1fr 1fr' }
                  }
                >
                  {sources.map((src, index) => {
                    const isMjpeg = src.startsWith('/api/mjpeg-proxy?');
                    return (
                    <div key={index} className="relative" style={sources.length === 2 ? { flex: '1 1 0%', aspectRatio: '16/9' } : { width: '100%', height: '100%' }}>
                      {!loadedChannels.has(index) && (
                        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black">
                          <svg className="w-10 h-10 text-white/60 animate-spin" viewBox="0 0 24 24" fill="none">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                          </svg>
                          <span className="mt-2 text-sm text-white/60">加载中</span>
                        </div>
                      )}
                      {isMjpeg ? (
                        <img
                          src={src}
                          className="object-cover w-full h-full"
                          alt={`通道${index + 1}`}
                          onDoubleClick={() => handleVideoDblClick(index)}
                          onLoad={() => handleChannelLoad(index)}
                        />
                      ) : (
                      <video
                        ref={(el) => { videoRefs.current[index] = el; }}
                        {...(src.startsWith('/rtsp-hls/') ? {} : { src })}
                        className="object-cover w-full h-full"
                        muted
                        preload="auto"
                        playsInline
                        onLoadedMetadata={(e) => {
                          handleChannelLoad(index);
                          const video = e.target as HTMLVideoElement;
                          if (video.currentTime === 0 && savedPositions.current[index] > 0) {
                            video.currentTime = savedPositions.current[index];
                            savedPositions.current[index] = 0;
                          } else if (video.currentTime === 0) {
                            video.currentTime = lastPlayPosition.current > 0 ? lastPlayPosition.current : 0.1;
                          }
                        }}
                        onDoubleClick={() => handleVideoDblClick(index)}
                      />
                      )}
                    </div>
                    );
                  })}
                  {sources.length !== 2 && gridClass === 'grid-cols-2 grid-rows-2' && sources.length < 4 && (
                    <div className="flex items-center justify-center w-full h-full text-sm select-none text-white/60 bg-black/20">
                      暂无通道配置
                    </div>
                  )}
                </div>
              </div>
            </div>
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
          {showHint && sources.length > 1 && (
            <div
              className="absolute px-2 py-0.5 text-xs text-white/80 bg-black/50 rounded pointer-events-none select-none whitespace-nowrap"
              style={{ left: mousePos.x, top: mousePos.y - 24 }}
            >
              双击可放大画面
            </div>
          )}
        </div>

        <div className="relative flex flex-wrap items-center justify-between gap-1 px-2 md:px-5 md:gap-2" style={{ backgroundColor: '#404040', height: '53px' }}>
          <div className="absolute inset-x-0 top-0 cursor-pointer group" style={{ height: '5px' }} onClick={handleSeek}>
            <div className="flex w-full h-full group-hover:h-1.5 transition-all duration-150">
              {Array.from({ length: 24 }, (_, i) => {
                const isCurrent = i === Math.floor(progress / (100 / 24));
                const isPast = (i + 1) * (100 / 24) <= progress;
                return (
                  <div
                    key={i}
                    className="relative flex-1 h-full transition-all duration-200"
                    style={{
                      backgroundColor: isCurrent ? '#FF6467' : isPast ? 'var(--color-primary)' : 'rgba(255,255,255,0.15)'
                    }}
                  >
                    {isCurrent && (
                      <div className="absolute pointer-events-none select-none" style={{ left: `${((progress % (100/24)) / (100/24)) * 100}%`, bottom: '0', transform: 'translateX(-50%)', width: '2px', height: '9px', backgroundColor: '#FB2C36' }} />
                    )}
                  </div>
                );
              })}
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

              <span className="font-mono text-xs md:text-sm text-white/80 tabular-nums whitespace-nowrap">{wallTime} / 24:00:00</span>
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
    </section>
  );
};
