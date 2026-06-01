import React, { useCallback, useEffect, useRef, useState } from 'react';
import { logger } from '../utils/logger';

/* ─── 视频剪辑页面 ─── */

/* ─── ClipHeader ─── */

interface ClipHeaderProps {
  videoName?: string;
  startTime?: string;
}

export const ClipHeader: React.FC<ClipHeaderProps> = ({ videoName = '视频剪辑', startTime }) => {
  const [backPressed, setBackPressed] = useState(false);
  return (
    <header className="font-sans shadow-sm bg-base-100" style={{ position: 'relative', zIndex: 50 }}>
      <div className="flex items-center justify-between h-20 px-4 md:px-6 lg:px-10">
        <div className="flex items-center flex-1 min-w-0 gap-2">
          <img src="/src/assets/logo.svg" alt="Logo" className="w-6 h-6 rounded shrink-0 " />
          <h1 className="whitespace-nowrap" style={{ color: 'var(--color-gray-800, #1E2939)', fontSize: '20px', fontStyle: 'normal', fontWeight: 700, lineHeight: '28px' }}>Mediahub</h1>
          <span className="text-xl font-normal text-base-300 shrink-0">|</span>
          <div className="flex flex-col gap-0">
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="flex items-center gap-1 text-sm font-medium rounded-md px-2 py-1"
                style={{ color: backPressed ? 'var(--color-primary)' : '#000', backgroundColor: backPressed ? 'var(--color-primary)/10' : 'var(--color-base-200)' }}
                onClick={() => window.history.back()}
                onMouseDown={() => setBackPressed(true)}
                onMouseUp={() => setBackPressed(false)}
                onMouseLeave={() => setBackPressed(false)}
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M15 18l-6-6 6-6" />
                </svg>
                返回
              </button>
              <h1 className="truncate" style={{ color: 'var(--color-text-default, #020618)', fontSize: 'var(--font-size-xl, 20px)', fontStyle: 'normal', fontWeight: 600, lineHeight: 'var(--font-leading-7, 28px)', letterSpacing: 'var(--font-tracking-normal, 0)' }}>{videoName}</h1>
            </div>
            {startTime && <p className="text-sm" style={{ color: 'var(--color-text-secondary, #6A7282)', fontStyle: 'normal', fontWeight: 400, lineHeight: 'var(--font-leading-5, 20px)', letterSpacing: 'var(--font-tracking-normal, 0)' }}>{startTime}</p>}
          </div>
        </div>
      </div>
    </header>
  );
};

/* ─── Helpers ─── */

const formatTime = (seconds: number): string => {
  if (!isFinite(seconds) || seconds < 0) return '00:00:00';
  const h = String(Math.floor(seconds / 3600)).padStart(2, '0');
  const m = String(Math.floor((seconds % 3600) / 60)).padStart(2, '0');
  const s = String(Math.floor(seconds % 60)).padStart(2, '0');
  return `${h}:${m}:${s}`;
};

/* ─── ClipEditor ─── */

interface ClipEditorProps {
  sources?: string[];
  videoName?: string;
  layout?: string;
}

export const ClipEditor: React.FC<ClipEditorProps> = ({ sources = ['/src/assets/video1.mp4'], videoName = '', layout = '' }) => {
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [clipStart, setClipStart] = useState(0);
  const [clipEnd, setClipEnd] = useState(1);
  const [splitPoints, setSplitPoints] = useState<number[]>([]);
  const [selectedSegment, setSelectedSegment] = useState<number | null>(null);
  const [deletedSegments, setDeletedSegments] = useState<Set<number>>(new Set());
  const [undoStack, setUndoStack] = useState<{ splitPoints: number[]; deletedSegments: number[]; clipStart: number; clipEnd: number; selectedSegment: number | null }[]>([]);
  const [redoStack, setRedoStack] = useState<{ splitPoints: number[]; deletedSegments: number[]; clipStart: number; clipEnd: number; selectedSegment: number | null }[]>([]);
  const [isPlaying, setIsPlaying] = useState(true);
  const [, setPreviewMode] = useState(false);
  const previewRef = useRef(false);
  const hasPlayed = useRef(true);
  const [speed, setSpeed] = useState(1.0);
  const [speedOpen, setSpeedOpen] = useState(false);
  const [deletePressed, setDeletePressed] = useState(false);
  const [clipPressed, setClipPressed] = useState(false);
  const [fyPressed, setFyPressed] = useState(false);
  const [revocationPressed, setRevocationPressed] = useState(false);
  const [regainPressed, setRegainPressed] = useState(false);
  const [speedPressed, setSpeedPressed] = useState(false);
  const [exitPressed, setExitPressed] = useState(false);
  const [savePressed, setSavePressed] = useState(false);
  const [overlayType, setOverlayType] = useState<'play' | 'pause' | null>(null);
  const overlayTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const speedRef = useRef<HTMLDivElement>(null);
  const [waveformData, setWaveformData] = useState<number[] | null>(null);
  const [waveformLoading, setWaveformLoading] = useState(true);
  /* ── generate waveform (from first source) ── */
  useEffect(() => {
    const generateWaveform = async () => {
      setWaveformLoading(true);
      const src = sources[0];
      if (!src) { setWaveformLoading(false); return; }
      try {
        const response = await fetch(src);
        const arrayBuffer = await response.arrayBuffer();
        const audioCtx = new AudioContext();
        const audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);
        const channelData = audioBuffer.getChannelData(0);
        const samples = 2000;
        const blockSize = Math.floor(channelData.length / samples);
        const peaks: number[] = [];
        for (let i = 0; i < samples; i++) {
          let sum = 0;
          for (let j = 0; j < blockSize; j++) {
            sum += Math.abs(channelData[i * blockSize + j] || 0);
          }
          peaks.push(sum / blockSize);
        }
        const maxVal = Math.max(...peaks, 0.01);
        setWaveformData(peaks.map(v => v / maxVal));
      } catch {
        const fake: number[] = [];
        for (let i = 0; i < 2000; i++) {
          fake.push(Math.random() * 0.8 + 0.2);
        }
        setWaveformData(fake);
      } finally {
        setWaveformLoading(false);
      }
    };
    generateWaveform();
  }, [sources]);

  /* ── draw waveform on canvas ── */
  const drawWaveform = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !waveformData) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const w = rect.width;
    const h = rect.height;
    const barWidth = 3;
    const gap = 1;
    const step = barWidth + gap;
    const fitCount = Math.floor(w / step);
    const count = Math.min(fitCount, waveformData.length);
    const radius = 1;

    ctx.clearRect(0, 0, w, h);

    // 选中片段背景高亮
    if (selectedSegment !== null && splitPoints.length > 0) {
      const b = [0, ...splitPoints, 1];
      if (selectedSegment >= 0 && selectedSegment < b.length - 1) {
        const x = b[selectedSegment] * w;
        const segW = (b[selectedSegment + 1] - b[selectedSegment]) * w;
        ctx.fillStyle = 'rgba(47, 84, 235, 0.06)';
        ctx.fillRect(x, 0, segW, h);
      }
    }

    // 已删除片段灰色遮罩
    if (deletedSegments.size > 0 && splitPoints.length > 0) {
      const b = [0, ...splitPoints, 1];
      ctx.fillStyle = 'rgba(160, 160, 160, 0.25)';
      deletedSegments.forEach((idx) => {
        if (idx >= 0 && idx < b.length - 1) {
          const x = b[idx] * w;
          const segW = (b[idx + 1] - b[idx]) * w;
          ctx.fillRect(x, 0, segW, h);
        }
      });
    }

    const primaryColor = getComputedStyle(document.documentElement).getPropertyValue('--color-primary').trim();
    const barColor = primaryColor || '#3b82f6';

    const startIdx = Math.floor(clipStart * count);
    const endIdx = Math.floor(clipEnd * count);

    const sampleRate = waveformData.length / count;

    // 绘制分割线
    if (duration > 0 && splitPoints.length > 0) {
      ctx.strokeStyle = '#2F54EB';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([3, 3]);
      splitPoints.forEach((sp) => {
        const x = sp * w;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      });
      ctx.setLineDash([]);
    }

    for (let i = 0; i < count; i++) {
      const sampleIdx = Math.floor(i * sampleRate);
      const amp = waveformData[sampleIdx] * h;
      if (amp < 2) continue;
      const x = i * step;
      const inRange = i >= startIdx && i <= endIdx;
      const barHeight = amp - 1;

      ctx.fillStyle = inRange ? barColor : '#2F54EB1A';
      ctx.beginPath();
      ctx.roundRect(x, h - barHeight, barWidth, barHeight, radius);
      ctx.fill();
    }
  }, [waveformData, clipStart, clipEnd, splitPoints, duration, selectedSegment, deletedSegments]);

  useEffect(() => { drawWaveform(); }, [drawWaveform]);
  useEffect(() => {
    const handleResize = () => drawWaveform();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [drawWaveform]);

  /* ── sync speed to all videos ── */
  useEffect(() => {
    videoRefs.current.forEach((video) => {
      if (video) video.playbackRate = speed;
    });
  }, [speed]);

  /* ── auto play when duration is ready ── */
  useEffect(() => {
    if (duration > 0) {
      videoRefs.current.forEach(v => v?.play().catch(() => {}));
    }
  }, [duration]);

  /* ── click outside for speed dropdown ── */
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (speedRef.current && !speedRef.current.contains(e.target as Node)) {
        setSpeedOpen(false);
      }
    };
    if (speedOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [speedOpen]);

  /* ── sync videos to first video's current time ── */
  const syncVideos = useCallback(() => {
    const leader = videoRefs.current[0];
    if (!leader) return;
    videoRefs.current.forEach((v, i) => {
      if (i > 0 && v && Math.abs(v.currentTime - leader.currentTime) > 0.03) {
        v.currentTime = leader.currentTime;
      }
    });
  }, []);

  /* ── video metadata loaded ── */
  const handleFirstMetadata = () => {
    const leader = videoRefs.current[0];
    if (leader?.duration) {
      setDuration(leader.duration);
    }
  };

  /* ── time update ── */
  const handleTimeUpdate = () => {
    syncVideos();
    const leader = videoRefs.current[0];
    if (!leader?.duration) return;

    setCurrentTime(leader.currentTime);

    // 跳过已删除的片段
    if (splitPoints.length > 0 && deletedSegments.size > 0 && leader) {
      const boundaries = [0, ...splitPoints, 1];
      for (let i = 0; i < boundaries.length - 1; i++) {
        if (deletedSegments.has(i)) {
          const segStart = boundaries[i] * duration;
          const segEnd = boundaries[i + 1] * duration;
          if (leader.currentTime >= segStart && leader.currentTime < segEnd - 0.05) {
            videoRefs.current.forEach(v => { if (v) v.currentTime = segEnd; });
            break;
          }
        }
      }
    }

    if (previewRef.current && duration > 0 && leader) {
      const end = clipEnd * duration;
      if (leader.currentTime >= end) {
        const start = clipStart * duration;
        videoRefs.current.forEach(v => { if (v) v.currentTime = start; });
        leader.play();
      }
    }
  };

  /* ── play/pause all ── */
  const togglePlay = () => {
    const leader = videoRefs.current[0];
    if (!leader) return;
    if (isPlaying) {
      videoRefs.current.forEach(v => v?.pause());
      setIsPlaying(false);
      setPreviewMode(false);
      previewRef.current = false;
    } else {
      videoRefs.current.forEach(v => v?.play().catch(() => {}));
      setIsPlaying(true);
      hasPlayed.current = true;
    }
  };

  /* ── timeline click to seek + select segment ── */
  const handleTimelineClick = (e: React.MouseEvent) => {
    const track = trackRef.current;
    if (!track || !duration) return;
    const rect = track.getBoundingClientRect();
    const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));

    // skip deleted segments
    if (splitPoints.length > 0 && deletedSegments.size > 0) {
      const boundaries = [0, ...splitPoints, 1];
      const idx = boundaries.findIndex((b, i) => pct >= b && pct < boundaries[i + 1]);
      if (idx >= 0 && deletedSegments.has(idx)) return;
    }

    const targetTime = pct * duration;
    videoRefs.current.forEach((v) => { if (v) v.currentTime = targetTime; });
    setCurrentTime(targetTime);

    // select segment under cursor if split points exist
    if (splitPoints.length > 0) {
      const boundaries = [0, ...splitPoints, 1];
      const idx = boundaries.findIndex((b, i) => pct >= b && pct < boundaries[i + 1]);
      if (idx >= 0) {
        setSelectedSegment(idx);
        setClipStart(boundaries[idx]);
        setClipEnd(boundaries[idx + 1]);
        previewRef.current = true;
        setPreviewMode(true);
      }
    }
  };

  /* ── page load log ── */
  useEffect(() => {
    logger.info('视频剪辑', '加载', `加载视频剪辑页面，来源：${sources.join(', ')}`);
  }, []);

  /* ── undo helpers ── */
  const pushUndo = () => {
    setUndoStack(prev => [...prev, {
      splitPoints: [...splitPoints],
      deletedSegments: Array.from(deletedSegments),
      clipStart,
      clipEnd,
      selectedSegment,
    }]);
    setRedoStack([]);
  };

  const handleUndo = () => {
    const prev = undoStack[undoStack.length - 1];
    if (!prev) return;
    logger.operation('视频剪辑', '撤销', `撤销操作`);
    setRedoStack(r => [...r, {
      splitPoints: [...splitPoints],
      deletedSegments: Array.from(deletedSegments),
      clipStart,
      clipEnd,
      selectedSegment,
    }]);
    setUndoStack(prev => prev.slice(0, -1));
    setSplitPoints(prev.splitPoints);
    setDeletedSegments(new Set(prev.deletedSegments));
    setClipStart(prev.clipStart);
    setClipEnd(prev.clipEnd);
    setSelectedSegment(prev.selectedSegment);
  };

  const handleRedo = () => {
    const next = redoStack[redoStack.length - 1];
    if (!next) return;
    logger.operation('视频剪辑', '恢复', `恢复操作`);
    setUndoStack(u => [...u, {
      splitPoints: [...splitPoints],
      deletedSegments: Array.from(deletedSegments),
      clipStart,
      clipEnd,
      selectedSegment,
    }]);
    setRedoStack(r => r.slice(0, -1));
    setSplitPoints(next.splitPoints);
    setDeletedSegments(new Set(next.deletedSegments));
    setClipStart(next.clipStart);
    setClipEnd(next.clipEnd);
    setSelectedSegment(next.selectedSegment);
  };

  /* ── split at current time ── */
  const handleSplit = () => {
    const leader = videoRefs.current[0];
    if (!leader || !duration) return;
    const pct = leader.currentTime / duration;
    pushUndo();
    if (pct <= 0.01 || pct >= 0.99) return;
    if (splitPoints.some(sp => Math.abs(sp - pct) < 0.005)) return;

    const newPoints = [...splitPoints, pct].sort((a, b) => a - b);
    setSplitPoints(newPoints);

    // 选择新分割出的片段（上个分割点到当前分割点）
    const segmentIdx = newPoints.indexOf(pct);
    const prevSplit = newPoints[segmentIdx - 1] ?? 0;
    setSelectedSegment(segmentIdx);
    setClipStart(prevSplit);
    setClipEnd(pct);

    // 启用预览循环
    previewRef.current = true;
    setPreviewMode(true);

    logger.operation('视频剪辑', '分割', `在 ${formatTime(leader.currentTime)} 处分割`);
  };

  /* ── delete selected segment ── */
  const handleDelete = () => {
    if (selectedSegment === null || splitPoints.length === 0) return;
    if (deletedSegments.has(selectedSegment)) return;
    pushUndo();
    const newDeleted = new Set(deletedSegments);
    newDeleted.add(selectedSegment);
    setDeletedSegments(newDeleted);

    // 如果当前播放位置在删除片段内，跳到片段末尾
    const leader = videoRefs.current[0];
    if (leader && duration) {
      const boundaries = [0, ...splitPoints, 1];
      const segStart = boundaries[selectedSegment] * duration;
      const segEnd = boundaries[selectedSegment + 1] * duration;
      if (leader.currentTime >= segStart && leader.currentTime < segEnd) {
        leader.currentTime = segEnd;
        setCurrentTime(segEnd);
      }
    }
    logger.operation('视频剪辑', '删除', `删除片段 ${selectedSegment + 1}`);
  };

  /* ── player handlers ── */
  const handlePlayerClick = () => {
    togglePlay();
    setOverlayType(isPlaying ? 'pause' : 'play');
    clearTimeout(overlayTimer.current);
    overlayTimer.current = setTimeout(() => setOverlayType(null), 800);
  };

  /* ── save ── */
  const handleSave = () => {
    logger.operation('视频剪辑', '保存', `保存剪辑 ${videoName}，范围 ${formatTime(clipStart * duration)} - ${formatTime(clipEnd * duration)}`);
    if (window.opener) {
      window.opener.postMessage({
        type: 'clip-save',
        name: videoName,
        sources,
        clipStart,
        clipEnd,
        duration,
        clipDuration: (clipEnd - clipStart) * duration,
      }, '*');
    }
    window.close();
  };

  const videoCount = sources.length;

  return (
    <div className="flex flex-col flex-1 min-h-0 bg-base-100">
      {/* ── Video Preview ── */}
      <section className="flex flex-col items-center justify-center font-sans shrink-0 px-4 md:px-6 py-4 md:py-6">
        <div className="w-full mx-auto overflow-hidden bg-black rounded-xl"
          style={{ maxWidth: layout === 'grid-3x2' || layout?.startsWith('speaker') ? '100%' : videoCount > 2 || videoCount === 1 || layout === 'pip' ? 'calc(100vw - 740px)' : 'min(calc(100vw - 32px), 1200px)' }}>
          <div className="relative cursor-pointer" onClick={handlePlayerClick} style={videoCount === 1 || layout === 'pip' ? { aspectRatio: '16/9' } : {}}>
            {layout?.startsWith('speaker') && videoCount >= 2 ? (
              <div className="grid w-full h-full grid-cols-3 gap-px md:gap-0.5">
                <div className="relative col-span-2 row-span-2" style={{ aspectRatio: '16/9' }}>
                  <video
                    ref={(el) => { videoRefs.current[0] = el; }}
                    src={sources[0]}
                    className="absolute inset-0 object-cover w-full h-full"
                    muted
                    preload="auto"
                    playsInline
                    onLoadedMetadata={handleFirstMetadata}
                    onTimeUpdate={handleTimeUpdate}
                    onEnded={() => { setIsPlaying(false); setPreviewMode(false); previewRef.current = false; }}
                  />
                  {!isPlaying && !hasPlayed.current && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
                      <span className="px-2 py-0.5 rounded bg-black/50 text-white text-xs">通道1</span>
                    </div>
                  )}
                </div>
                <div className="flex flex-col justify-center col-span-1 row-span-2">
                  <div className="relative w-full" style={{ aspectRatio: '16/9' }}>
                    <video
                      ref={(el) => { videoRefs.current[1] = el; }}
                      src={sources[1]}
                      className="absolute inset-0 object-cover w-full h-full"
                      muted
                      preload="auto"
                      playsInline
                    />
                    {!isPlaying && !hasPlayed.current && (
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
                        <span className="px-2 py-0.5 rounded bg-black/50 text-white text-xs">通道2</span>
                      </div>
                    )}
                  </div>
                  {sources[2] && (
                    <div className="relative w-full" style={{ aspectRatio: '16/9' }}>
                      <video
                        ref={(el) => { videoRefs.current[2] = el; }}
                        src={sources[2]}
                        className="absolute inset-0 object-cover w-full h-full"
                        muted
                        preload="auto"
                        playsInline
                      />
                      {!isPlaying && !hasPlayed.current && (
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
                          <span className="px-2 py-0.5 rounded bg-black/50 text-white text-xs">通道3</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ) : layout === 'pip' && videoCount >= 2 ? (
              <div className="relative" style={{ aspectRatio: '16/9' }}>
                <div className="absolute inset-0">
                  <video
                    ref={(el) => { videoRefs.current[0] = el; }}
                    src={sources[0]}
                    className="object-cover w-full h-full"
                    muted
                    preload="auto"
                    playsInline
                    onLoadedMetadata={handleFirstMetadata}
                    onTimeUpdate={handleTimeUpdate}
                    onEnded={() => { setIsPlaying(false); setPreviewMode(false); previewRef.current = false; }}
                  />
                  {!isPlaying && !hasPlayed.current && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
                      <span className="px-2 py-0.5 rounded bg-black/50 text-white text-xs">通道1</span>
                    </div>
                  )}
                </div>
                <div className="absolute w-1/4 bottom-4 right-4 h-1/4">
                  <div className="relative w-full h-full">
                    <video
                      ref={(el) => { videoRefs.current[1] = el; }}
                      src={sources[1]}
                      className="object-cover w-full h-full rounded-lg shadow-lg"
                      muted
                      preload="auto"
                      playsInline
                    />
                    {!isPlaying && !hasPlayed.current && (
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
                        <span className="px-2 py-0.5 rounded bg-black/50 text-white text-xs">通道2</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : videoCount === 2 ? (
              <div className="flex w-full h-full gap-px md:gap-0.5">
                {sources.map((src, index) => (
                  <div key={index} className="relative overflow-hidden" style={{ flex: '1 1 0%', aspectRatio: '16/9' }}>
                    <video
                      ref={(el) => { videoRefs.current[index] = el; }}
                      src={src}
                      className="absolute inset-0 object-cover w-full h-full"
                      muted
                      preload="auto"
                      playsInline
                      onLoadedMetadata={index === 0 ? handleFirstMetadata : undefined}
                      onTimeUpdate={index === 0 ? handleTimeUpdate : undefined}
                      onEnded={index === 0 ? () => { setIsPlaying(false); setPreviewMode(false); previewRef.current = false; } : undefined}
                    />
                    {!isPlaying && !hasPlayed.current && (
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
                        <span className="px-2 py-0.5 rounded bg-black/50 text-white text-xs">通道{index + 1}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : videoCount > 2 ? (
              <div className="w-full h-full gap-px md:gap-0.5 min-w-0 min-h-0" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gridTemplateRows: '1fr 1fr' }}>
                {sources.slice(0, 4).map((src, index) => (
                  <div key={index} className="relative w-full h-full">
                    <video
                      ref={(el) => { videoRefs.current[index] = el; }}
                      src={src}
                      className="object-cover w-full h-full"
                      muted
                      preload="auto"
                      playsInline
                      onLoadedMetadata={index === 0 ? handleFirstMetadata : undefined}
                      onTimeUpdate={index === 0 ? handleTimeUpdate : undefined}
                      onEnded={index === 0 ? () => { setIsPlaying(false); setPreviewMode(false); previewRef.current = false; } : undefined}
                    />
                    {!isPlaying && !hasPlayed.current && (
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
                        <span className="px-2 py-0.5 rounded bg-black/50 text-white text-xs">通道{index + 1}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="absolute inset-0">
                <video
                  ref={(el) => { videoRefs.current[0] = el; }}
                  src={sources[0]}
                  className="absolute inset-0 object-cover w-full h-full"
                  muted
                  preload="auto"
                  playsInline
                  onLoadedMetadata={handleFirstMetadata}
                  onTimeUpdate={handleTimeUpdate}
                  onEnded={() => { setIsPlaying(false); setPreviewMode(false); previewRef.current = false; }}
                />
                {!isPlaying && !hasPlayed.current && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
                    <span className="px-2 py-0.5 rounded bg-black/50 text-white text-xs">通道1</span>
                  </div>
                )}
              </div>
            )}
            {overlayType && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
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

        </div>
      </section>

      {/* ── Preview Button (centered under player) ── */}
      <div className="px-4 md:px-6">
        <div className="flex items-center -mt-3 mb-6 md:mb-8" style={{ maxWidth: layout === 'grid-3x2' || layout?.startsWith('speaker') ? '100%' : videoCount > 2 || videoCount === 1 || layout === 'pip' ? 'calc(100vw - 740px)' : 'min(calc(100vw - 32px), 1200px)', marginLeft: 'auto', marginRight: 'auto', width: '100%' }}>
        <div className="flex items-center justify-start flex-1 gap-2">
          <button type="button" className="flex items-center gap-1 text-xs font-medium border rounded-md" style={{ height: '32px', padding: '0 12px', borderColor: clipPressed ? 'var(--color-primary)' : 'rgba(0,0,0,0.2)', color: clipPressed ? 'var(--color-primary)' : '#000', opacity: (duration > 0 && currentTime >= 1 && currentTime <= duration - 1 && !(splitPoints.some(sp => Math.abs(sp - currentTime / duration) < 0.005))) ? 1 : 0.3 }} disabled={duration > 0 && (currentTime < 1 || currentTime > duration - 1 || splitPoints.some(sp => Math.abs(sp - currentTime / duration) < 0.005))} onClick={handleSplit} onMouseDown={() => setClipPressed(true)} onMouseUp={() => setClipPressed(false)} onMouseLeave={() => setClipPressed(false)}>
            <img src={clipPressed ? "/src/assets/jianji-active.svg" : "/src/assets/jianji.svg"} alt="剪辑" className="w-4 h-4" style={{ opacity: (duration > 0 && currentTime >= 1 && currentTime <= duration - 1 && !(splitPoints.some(sp => Math.abs(sp - currentTime / duration) < 0.005))) ? 1 : 0.3 }} />
            <span>在{formatTime(currentTime)}分割</span>
          </button>
          <button type="button" className="flex items-center justify-center select-none" onClick={handleDelete} onMouseDown={() => setDeletePressed(true)} onMouseUp={() => setDeletePressed(false)} onMouseLeave={() => setDeletePressed(false)} disabled={!(selectedSegment !== null && splitPoints.length > 0 && !deletedSegments.has(selectedSegment))}>
            <img src={deletePressed ? "/src/assets/delete-active.svg" : "/src/assets/delete.svg"} alt="删除" className="w-8 h-8" style={{ opacity: (selectedSegment !== null && splitPoints.length > 0 && !deletedSegments.has(selectedSegment)) ? 1 : 0.3 }} />
          </button>
          <button type="button" className="flex items-center justify-center select-none" onClick={handleUndo} onMouseDown={() => setRevocationPressed(true)} onMouseUp={() => setRevocationPressed(false)} onMouseLeave={() => setRevocationPressed(false)} disabled={undoStack.length === 0}>
            <img src={revocationPressed ? "/src/assets/revocation-active.svg" : "/src/assets/revocation.svg"} alt="撤销" className="w-8 h-8" style={{ opacity: undoStack.length > 0 ? 1 : 0.3 }} />
          </button>
          <button type="button" className="flex items-center justify-center select-none" onClick={handleRedo} onMouseDown={() => setRegainPressed(true)} onMouseUp={() => setRegainPressed(false)} onMouseLeave={() => setRegainPressed(false)} disabled={redoStack.length === 0}>
            <img src={regainPressed ? "/src/assets/regain-active.svg" : "/src/assets/regain.svg"} alt="恢复" className="w-8 h-8" style={{ opacity: redoStack.length > 0 ? 1 : 0.3 }} />
          </button>
        </div>
        <div className="flex flex-wrap items-center justify-center flex-1 gap-2 md:gap-3">
          <button type="button" className="flex items-center justify-center bg-white border rounded-full border-black/30 hover:bg-base-100" style={{ width: '24px', height: '24px' }} onClick={togglePlay}>
          {isPlaying ? (
            <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor">
              <rect x="6" y="4" width="4" height="16" rx="1" />
              <rect x="14" y="4" width="4" height="16" rx="1" />
            </svg>
          ) : (
            <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 5v14l11-7z" />
            </svg>
          )}
        </button>
        <span className="font-sans text-sm tabular-nums" style={{ color: '#000000' }}>
          {formatTime(currentTime)} / {formatTime(duration)}
        </span>
        <div className="relative" ref={speedRef} style={{ zIndex: 50 }}>
          <button
            type="button"
            className="flex items-center justify-center gap-1 text-xs font-medium border rounded-md" style={{ width: '70px', height: '32px', borderColor: speedPressed ? 'var(--color-primary)' : 'rgba(0,0,0,0.2)', color: speedPressed ? 'var(--color-primary)' : '#000' }}
            onClick={() => setSpeedOpen(!speedOpen)}
            onMouseDown={() => setSpeedPressed(true)}
            onMouseUp={() => setSpeedPressed(false)}
            onMouseLeave={() => setSpeedPressed(false)}
          >
            {speed.toFixed(1)}x
            <svg className={`w-3 h-3 transition-transform ${speedOpen ? 'rotate-180' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>
          {speedOpen && (
            <div className="absolute flex flex-col p-1 mt-1 -translate-x-1/2 border rounded-lg shadow-xl left-1/2 top-full border-base-200 bg-base-100" style={{ minWidth: '64px' }}>
              {[0.5, 1.0, 1.5, 2.0].map((item) => (
                <button
                  type="button"
                  key={item}
                  className={`px-3 py-1 text-xs text-center transition-colors rounded ${item === speed ? 'text-black font-semibold bg-black/5' : 'text-black hover:text-black hover:bg-base-200'}`}
                  onClick={() => { setSpeed(item); setSpeedOpen(false); }}
                >
                  {item.toFixed(1)}x
                </button>
              ))}
            </div>
          )}
        </div>
        </div>
        <div className="flex items-center justify-end flex-1">
          <button type="button" className="flex items-center justify-center gap-1 text-xs font-medium border rounded-md" style={{ height: '32px', padding: '0 12px', borderColor: fyPressed ? 'var(--color-primary)' : 'rgba(0,0,0,0.2)', color: fyPressed ? 'var(--color-primary)' : '#000', opacity: (splitPoints.length > 0 || deletedSegments.size > 0) ? 1 : 0.3 }} disabled={splitPoints.length === 0 && deletedSegments.size === 0} onClick={() => { setSplitPoints([]); setSelectedSegment(null); setDeletedSegments(new Set()); setClipStart(0); setClipEnd(1); previewRef.current = false; setPreviewMode(false); setUndoStack([]); setRedoStack([]); }} onMouseDown={() => setFyPressed(true)} onMouseUp={() => setFyPressed(false)} onMouseLeave={() => setFyPressed(false)}>
            <img src={fyPressed ? "/src/assets/fy-active.svg" : "/src/assets/fy.svg"} alt="复原" style={{ width: '15px', height: '14px' }} />
            <span>复原</span>
          </button>
        </div>
      </div>
      </div>

      <div className="px-4 md:px-6">
        <section className="flex flex-col" style={{ maxWidth: layout === 'grid-3x2' || layout?.startsWith('speaker') ? '100%' : videoCount > 2 || videoCount === 1 || layout === 'pip' ? 'calc(100vw - 740px)' : 'min(calc(100vw - 32px), 1200px)', marginLeft: 'auto', marginRight: 'auto', width: '100%', marginTop: '-2px' }}>
          <div className="flex flex-col overflow-visible rounded-xl" style={{ backgroundColor: '#2F54EB1A', border: '2px solid var(--color-primary)' }}>
            {/* Waveform + playhead */}
            <div ref={trackRef} className="relative w-full cursor-pointer select-none overflow-visible" style={{ height: '60px' }} onClick={handleTimelineClick}>
              <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
              {selectedSegment !== null && splitPoints.length > 0 && (() => {
                const b = [0, ...splitPoints, 1];
                return (
                  <div className="absolute top-0 h-full pointer-events-none rounded-xl" style={{
                    left: `${b[selectedSegment] * 100}%`,
                    width: `${(b[selectedSegment + 1] - b[selectedSegment]) * 100}%`,
                    backgroundColor: 'rgba(47, 84, 235, 0.12)',
                    borderLeft: '2px solid rgba(47, 84, 235, 0.5)',
                    borderRight: '2px solid rgba(47, 84, 235, 0.5)',
                  }} />
                );
              })()}
              {deletedSegments.size > 0 && splitPoints.length > 0 && (() => {
                const b = [0, ...splitPoints, 1];
                return Array.from(deletedSegments).map((idx) => (
                  idx >= 0 && idx < b.length - 1 ? (
                    <div key={`del-${idx}`} className="absolute top-0 h-full pointer-events-none rounded-xl" style={{
                      left: `${b[idx] * 100}%`,
                      width: `${(b[idx + 1] - b[idx]) * 100}%`,
                      background: 'rgba(160, 160, 160, 0.2)',
                      backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 3px, rgba(100,100,100,0.25) 3px, rgba(100,100,100,0.25) 6px)',
                    }} />
                  ) : null
                ));
              })()}
              {waveformLoading && (
                <div className="absolute inset-0 flex items-center justify-center text-xs text-white/40">加载波形...</div>
              )}
              {duration > 0 && (
                <img src="/src/assets/timeFrame.svg" alt="" className="absolute pointer-events-none" style={{ left: `${(currentTime / duration) * 100}%`, top: '50%', transform: 'translateX(-4px) translateY(-50%)', height: '86px', width: '8px' }} />
              )}
              {splitPoints.map((sp, i) => sp * duration < duration && (
                <div key={i} className="absolute top-0 w-0.5 h-full pointer-events-none" style={{ left: `${sp * 100}%`, backgroundColor: '#2F54EB', opacity: 0.7 }} />
              ))}
            </div>

          </div>
        </section>
      </div>

      {/* ── Bottom Action Bar ── */}
      <div className="px-4 md:px-6">
      <div className="flex items-center justify-end py-3 border-t shrink-0 bg-base-100 border-base-200" style={{ maxWidth: layout === 'grid-3x2' || layout?.startsWith('speaker') ? '100%' : videoCount > 2 || videoCount === 1 || layout === 'pip' ? 'calc(100vw - 740px)' : 'min(calc(100vw - 32px), 1200px)', marginLeft: 'auto', marginRight: 'auto', width: '100%' }}>
        <div className="flex items-center gap-2 md:gap-3 flex-wrap justify-end">
          <button type="button" className="px-4 text-sm font-medium border rounded-md h-9" style={{ color: exitPressed ? 'var(--color-primary)' : '#000', borderColor: exitPressed ? 'var(--color-primary)' : 'rgba(0,0,0,0.3)', backgroundColor: exitPressed ? 'var(--color-primary)/10' : '#fff' }} onClick={() => { if (splitPoints.length > 0 || deletedSegments.size > 0) { if (!window.confirm('确认退出？未保存的剪辑将丢失。')) return; } window.history.back(); }} onMouseDown={() => setExitPressed(true)} onMouseUp={() => setExitPressed(false)} onMouseLeave={() => setExitPressed(false)}>
            退出
          </button>

          <button type="button" className="flex items-center gap-2 px-4 text-sm font-medium border rounded-md h-9" style={{ color: savePressed ? 'var(--color-primary)' : '#000', borderColor: savePressed ? 'var(--color-primary)' : 'rgba(0,0,0,0.3)', backgroundColor: savePressed ? 'var(--color-primary)/10' : '#fff', opacity: (splitPoints.length > 0 || deletedSegments.size > 0) ? 1 : 0.3 }} disabled={splitPoints.length === 0 && deletedSegments.size === 0} onClick={handleSave} onMouseDown={() => setSavePressed(true)} onMouseUp={() => setSavePressed(false)} onMouseLeave={() => setSavePressed(false)}>
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
              <polyline points="17 21 17 13 7 13 7 21" />
              <polyline points="7 3 7 8 15 8" />
            </svg>
            保存
          </button>
          <button type="button" className="flex items-center gap-2 px-4 text-sm font-medium rounded-md h-9 bg-primary text-primary-content" disabled={splitPoints.length === 0 && deletedSegments.size === 0} onClick={handleSave} style={{ opacity: (splitPoints.length > 0 || deletedSegments.size > 0) ? 1 : 0.3 }}>
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
              <polyline points="17 21 17 13 7 13 7 21" />
              <polyline points="7 3 7 8 15 8" />
            </svg>
            另存为
          </button>
        </div>
      </div>
      </div>
    </div>
  );
};
