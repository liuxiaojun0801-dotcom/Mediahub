import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';
import ffmpegPath from '@ffmpeg-installer/ffmpeg';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'log-server',
      configureServer(server) {
        const logDir = path.resolve(__dirname, 'logs');

        server.middlewares.use('/api/log', (req, res) => {
          if (req.method === 'POST') {
            let body = '';
            req.on('data', (chunk) => { body += chunk; });
            req.on('end', () => {
              try {
                const entry = JSON.parse(body);
                const date = entry.timestamp ? entry.timestamp.slice(0, 10).replace(/\//g, '-') : new Date().toISOString().slice(0, 10);
                const file = path.join(logDir, `app-${date}.log`);
                fs.appendFileSync(file, JSON.stringify(entry) + '\n', 'utf-8');
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ ok: true }));
              } catch {
                res.writeHead(400);
                res.end('Bad Request');
              }
            });
          } else {
            res.writeHead(405);
            res.end('Method Not Allowed');
          }
        });

        server.middlewares.use('/api/logs', (req, res) => {
          if (req.method === 'GET') {
            const all: unknown[] = [];
            if (fs.existsSync(logDir)) {
              const files = fs.readdirSync(logDir)
                .filter((f) => f.startsWith('app-') && f.endsWith('.log'))
                .sort();
              for (const file of files) {
                const lines = fs.readFileSync(path.join(logDir, file), 'utf-8').split('\n').filter(Boolean);
                for (const line of lines) {
                  try { all.push(JSON.parse(line)); } catch { /* skip malformed line */ }
                }
              }
            }
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(all));
          } else {
            res.writeHead(405);
            res.end('Method Not Allowed');
          }
        });

        // MJPEG proxy: RTSP → multipart/x-mixed-replace JPEG stream
        const mjpegSessions = new Map<string, ReturnType<typeof spawn>>();

        server.middlewares.use('/api/mjpeg-proxy', (req, res, next) => {
          const urlObj = new URL(req.url || '', `http://${req.headers.host}`);
          const rtspUrl = urlObj.searchParams.get('url');
          if (!rtspUrl?.startsWith('rtsp://')) { next(); return; }

          const sessionId = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
          const fps = urlObj.searchParams.get('fps') || '10';

          const ffmpeg = spawn(ffmpegPath.path, [
            '-rtsp_transport', 'tcp',
            '-i', rtspUrl,
            '-f', 'image2pipe',
            '-vf', `fps=${fps}`,
            '-q:v', '3',
            '-',
          ], { stdio: ['ignore', 'pipe', 'pipe'] });

          mjpegSessions.set(sessionId, ffmpeg);

          const boundary = '--frame';
          res.writeHead(200, {
            'Content-Type': `multipart/x-mixed-replace; boundary=${boundary}`,
            'Cache-Control': 'no-cache',
            'Access-Control-Allow-Origin': '*',
            'Connection': 'close',
          });

          let buffer = Buffer.alloc(0);

          ffmpeg.stdout.on('data', (chunk: Buffer) => {
            buffer = Buffer.concat([buffer, chunk]);
            let start = 0;
            while (true) {
              const soi = buffer.indexOf(Buffer.from([0xFF, 0xD8]), start);
              if (soi < 0) break;
              const eoi = buffer.indexOf(Buffer.from([0xFF, 0xD9]), soi + 2);
              if (eoi < 0) break;
              const jpeg = buffer.slice(soi, eoi + 2);
              start = eoi + 2;
              const header = `${boundary}\r\nContent-Type: image/jpeg\r\nContent-Length: ${jpeg.length}\r\n\r\n`;
              res.write(Buffer.from(header));
              res.write(jpeg);
              res.write(Buffer.from('\r\n'));
            }
            buffer = buffer.slice(start);
          });

          ffmpeg.stderr.on('data', () => {});

          const cleanup = () => {
            ffmpeg.kill();
            mjpegSessions.delete(sessionId);
          };

          ffmpeg.on('exit', () => {
            try { res.end(); } catch {}
            cleanup();
          });

          req.on('close', () => {
            ffmpeg.kill();
            cleanup();
          });
        });

        // RTSP → HLS proxy
        const hlsSessions = new Map<string, { outDir: string; ffmpeg: ReturnType<typeof spawn> }>();
        const cacheDir = path.resolve(__dirname, 'rtsp-cache');
        fs.mkdirSync(cacheDir, { recursive: true });

        // Start HLS transcoding session
        server.middlewares.use('/api/rtsp-proxy', (req, res, next) => {
          const urlObj = new URL(req.url || '', `http://${req.headers.host}`);
          const rtspUrl = urlObj.searchParams.get('url');
          if (!rtspUrl?.startsWith('rtsp://')) { next(); return; }

          const sessionId = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
          const outDir = path.resolve(cacheDir, sessionId);
          fs.mkdirSync(outDir, { recursive: true });
          const hlsPath = path.join(outDir, 'index.m3u8');

          const ffmpeg = spawn(ffmpegPath.path, [
            '-rtsp_transport', 'tcp',
            '-i', rtspUrl,
            '-c', 'copy',
            '-f', 'hls',
            '-hls_time', '2',
            '-hls_list_size', '5',
            '-hls_flags', 'delete_segments+append_list',
            hlsPath,
          ], { stdio: ['ignore', 'ignore', 'pipe'] });

          hlsSessions.set(sessionId, { outDir, ffmpeg });

          // Clean up on exit
          const cleanup = () => {
            ffmpeg.kill();
            setTimeout(() => {
              hlsSessions.delete(sessionId);
              fs.rmSync(outDir, { recursive: true, force: true });
            }, 3000);
          };

          ffmpeg.on('exit', cleanup);
          req.on('close', () => ffmpeg.kill());

          // Wait for first segment and return redirect URL
          let checks = 0;
          const waitForReady = setInterval(() => {
            checks++;
            try {
              if (fs.existsSync(hlsPath) && fs.readFileSync(hlsPath, 'utf-8').includes('#EXTINF')) {
                clearInterval(waitForReady);
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ sessionId, playlistUrl: `/rtsp-hls/${sessionId}/index.m3u8` }));
              } else if (checks > 20) {
                clearInterval(waitForReady);
                res.writeHead(500);
                res.end('Transcoding timeout');
              }
            } catch { /* file locked */ }
          }, 500);
        });

        // Serve HLS files
        server.middlewares.use('/rtsp-hls/', (req, res, next) => {
          const urlObj = new URL(req.url || '', `http://${req.headers.host}`);
          const parts = urlObj.pathname.replace('/rtsp-hls/', '').split('/');
          const sessionId = parts[0];
          const fileName = parts.slice(1).join('/') || 'index.m3u8';
          const session = hlsSessions.get(sessionId);
          if (!session) { next(); return; }
          const filePath = path.join(session.outDir, fileName);
          if (!fs.existsSync(filePath)) { next(); return; }
          const ext = path.extname(filePath);
          res.writeHead(200, {
            'Content-Type': ext === '.m3u8' ? 'application/vnd.apple.mpegurl' : 'video/MP2T',
            'Cache-Control': 'no-cache',
            'Access-Control-Allow-Origin': '*',
          });
          fs.createReadStream(filePath).pipe(res);
        });
      }
    }
  ],
   server: {
    host: true,    // 或 host: '0.0.0.0'，绑定所有网卡 IP
    port: 8080,    // 可选，指定端口
  },
});