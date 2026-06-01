import React, { useEffect, useRef, useState } from 'react';

/* ─── 导出内容播放页面 ─── */

/* ─── ExportVideoHeader ─── */

interface ExportVideoHeaderProps {
  exportName?: string;
  createTime?: string;
}

export const ExportVideoHeader: React.FC<ExportVideoHeaderProps> = ({ exportName = '导出内容', createTime }) => {
  return (
    <header className="font-sans shadow-sm bg-base-100">
      <div className="flex items-center justify-between h-20 px-4 md:px-6 lg:px-10">
        <div className="flex items-center flex-1 min-w-0 gap-2">
          <img src="/src/assets/logo.svg" alt="Logo" className="w-6 h-6 rounded shrink-0" />
          <h1 className="whitespace-nowrap" style={{ color: 'var(--color-gray-800, #1E2939)', fontFamily: 'Quicksand', fontSize: '20px', fontStyle: 'normal', fontWeight: 700, lineHeight: '28px' }}>Mediahub</h1>
          <span className="text-xl font-normal text-base-300 shrink-0">|</span>
          <div>
            <h1 className="truncate" style={{ color: 'var(--color-text-default, #020618)', fontFamily: 'var(--font-family-sans, "Noto Sans SC")', fontSize: 'var(--font-size-xl, 20px)', fontStyle: 'normal', fontWeight: 600, lineHeight: 'var(--font-leading-7, 28px)', letterSpacing: 'var(--font-tracking-normal, 0)' }}>{exportName}</h1>
            {createTime && <p className="text-sm" style={{ color: 'var(--color-text-secondary, #6A7282)', fontFamily: 'var(--font-family-sans, "Noto Sans SC")', fontStyle: 'normal', fontWeight: 400, lineHeight: 'var(--font-leading-5, 20px)', letterSpacing: 'var(--font-tracking-normal, 0)' }}>{createTime}</p>}
          </div>
        </div>
        <button
          type="button"
          className="flex items-center gap-2 px-4 text-sm font-medium rounded-md h-9 bg-primary text-primary-content hover:bg-primary/90"
          onClick={() => {}}
        >
          <img src="/src/assets/lxxzym.svg" alt="" className="w-4 h-4" />
          <span>视频下载</span>
        </button>
      </div>
    </header>
  );
};

/* ─── ExportVideoPlayer ─── */

export const ExportVideoPlayer: React.FC<{ src?: string }> = ({ src = '/src/assets/video1.mp4' }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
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
  const playerRef = useRef<HTMLDivElement>(null);
  const speedRef = useRef<HTMLDivElement>(null);
  const volumeRef = useRef<HTMLDivElement>(null);
  const hasPlayed = useRef(false);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.volume = volume;
      videoRef.current.playbackRate = speed;
    }
  }, [speed, volume]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => {
      if (!video.duration) return;
      const percent = (video.currentTime / video.duration) * 100;
      setProgress(Math.round(percent));
      const formatTime = (t: number) => {
        const h = String(Math.floor(t / 3600)).padStart(2, '0');
        const m = String(Math.floor((t % 3600) / 60)).padStart(2, '0');
        const s = String(Math.floor(t % 60)).padStart(2, '0');
        return `${h}:${m}:${s}`;
      };
      setTimeText(`${formatTime(video.currentTime)} / ${formatTime(video.duration)}`);
    };

    video.addEventListener('timeupdate', handleTimeUpdate);
    return () => video.removeEventListener('timeupdate', handleTimeUpdate);
  }, []);

  useEffect(() => {
    const handleFsChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (speedRef.current && !speedRef.current.contains(e.target as Node)) setSpeedOpen(false);
      if (volumeRef.current && !volumeRef.current.contains(e.target as Node)) setVolumeOpen(false);
    };
    if (speedOpen || volumeOpen) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [speedOpen, volumeOpen]);

  const togglePlay = () => {
    const nextState = !isPlaying;
    if (nextState) hasPlayed.current = true;
    setIsPlaying(nextState);
    if (videoRef.current) {
      nextState ? videoRef.current.play() : videoRef.current.pause();
    }
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const percent = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const video = videoRef.current;
    if (!video?.duration) return;
    const time = (percent / 100) * video.duration;
    video.currentTime = time;
    setProgress(percent);
    const formatTime = (t: number) => {
      const h = String(Math.floor(t / 3600)).padStart(2, '0');
      const m = String(Math.floor((t % 3600) / 60)).padStart(2, '0');
      const s = String(Math.floor(t % 60)).padStart(2, '0');
      return `${h}:${m}:${s}`;
    };
    setTimeText(`${formatTime(time)} / ${formatTime(video.duration)}`);
  };

  const handleVolumeChange = (value: number) => setVolume(value);

  const handleSpeedChange = (newSpeed: number) => setSpeed(newSpeed);

  const toggleFullscreen = async () => {
    if (!document.fullscreenElement) {
      await playerRef.current?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      await document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  return (
    <section className="flex flex-col items-center justify-center flex-1 font-sans min-h-0 overflow-y-auto" style={{ padding: '24px' }}>
      <div className="w-full mx-auto overflow-hidden bg-black shadow-2xl rounded-xl" ref={playerRef}
        style={{ maxWidth: 'min(calc((100vh - 181px) * 16/9), calc(100vw - 48px))' }}>
        <div className="relative">
          <div className="relative cursor-pointer" onClick={() => {
            const timer = setTimeout(() => {
              togglePlay();
              setOverlayType(isPlaying ? 'pause' : 'play');
              clearTimeout(overlayTimer.current);
              overlayTimer.current = setTimeout(() => setOverlayType(null), 800);
            }, 250);
            return () => clearTimeout(timer);
          }} style={{ aspectRatio: '16/9' }}>
            <video
              ref={videoRef}
              src={src}
              className="absolute inset-0 object-cover w-full h-full"
              muted
              preload="auto"
              playsInline
            />
            {!isPlaying && !hasPlayed.current && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
                <span className="px-2 py-0.5 rounded bg-black/50 text-white text-xs">点击播放</span>
              </div>
            )}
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
              onClick={() => { togglePlay(); setOverlayType(isPlaying ? 'pause' : 'play'); clearTimeout(overlayTimer.current); overlayTimer.current = setTimeout(() => setOverlayType(null), 800); }}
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
                <div className="absolute py-3 mb-3 -translate-x-1/2 shadow-xl bottom-full left-1/2 rounded-lg" style={{ backgroundColor: 'rgba(0,0,0,0.8)', width: '40px' }}
                  onMouseLeave={() => setVolumeOpen(false)}>
                  <div className="flex flex-col items-center gap-2">
                    <span className="text-xs text-white/80 select-none">{Math.round(volume * 100)}</span>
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
    </section>
  );
};
