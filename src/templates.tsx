import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CardData } from './lib';
import { BACKGROUNDS } from './lib';
import { ChristmasScene } from './backgrounds';

export const reducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function bgMeta(data: CardData) {
  return BACKGROUNDS.find((b) => b.id === data.bg) ?? BACKGROUNDS[0];
}

export function Snowfall({ count = 36, strong = false }: { count?: number; strong?: boolean }) {
  const flakes = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        left: (i * 37.7 + 11) % 100,
        size: 3 + ((i * 13) % 5),
        delay: -((i * 1.37) % 9),
        dur: 6.5 + ((i * 7) % 5),
        drift: ((i * 29) % 41) - 20,
      })),
    [count],
  );
  return (
    <div className={`snowfall${strong ? ' snowfall-strong' : ''}`} aria-hidden="true">
      {flakes.map((f, i) => (
        <span
          key={i}
          style={
            {
              left: `${f.left}%`,
              width: f.size,
              height: f.size,
              animationDelay: `${f.delay}s`,
              animationDuration: `${f.dur}s`,
              '--drift': `${f.drift}px`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}

export function Blessing({
  data,
  ink,
  sub,
  scrim = false,
  className = '',
}: {
  data: CardData;
  ink: string;
  sub: string;
  scrim?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`blessing${scrim ? ' blessing-scrim' : ''} ${className}`}
      style={{ color: ink, ['--bless-sub' as string]: sub } as React.CSSProperties}
    >
      {data.to && <p className="blessing-to">给 {data.to}</p>}
      <p className="blessing-msg">{data.msg || '愿你被这个冬天温柔以待。'}</p>
      <p className="blessing-from">
        {data.from && <span>—— {data.from}</span>}
        {data.date && <span className="blessing-date">{data.date.replaceAll('-', '.')}</span>}
      </p>
    </div>
  );
}

/* ---------------- 1. 圣诞·拆礼物 ---------------- */

export function GiftTemplate({ data }: { data: CardData }) {
  const [open, setOpen] = useState(false);
  const meta = bgMeta(data);
  return (
    <div className="stage-inner" style={{ ['--ink' as string]: meta.ink, ['--sub' as string]: meta.sub } as React.CSSProperties}>
      <ChristmasScene bg={meta.id} />
      <Snowfall count={open ? 44 : 24} strong={open} />
      {!open ? (
        <div className="gift-closed">
          <p className="stage-kicker stage-pill" style={{ color: meta.ink, background: meta.scrim ? 'rgba(10,22,30,0.32)' : 'rgba(255,248,230,0.66)' }}>一份圣诞心意，正在等你拆开</p>
          <button type="button" className="gift-box" onClick={() => setOpen(true)} aria-label="点开礼物盒">
            <span className="gift-lid"><span className="gift-bow" /></span>
            <span className="gift-body"><span className="gift-ribbon-v" /></span>
            <span className="gift-seal">拆</span>
          </button>
          <p className="stage-hint stage-pill" style={{ color: meta.ink, background: meta.scrim ? 'rgba(10,22,30,0.32)' : 'rgba(255,248,230,0.66)' }}>点一下礼物盒</p>
        </div>
      ) : (
        <div className="gift-open">
          <div className="foil-card">
            <p className="foil-title">Merry Christmas</p>
            <Blessing data={data} ink="#4a3520" sub="#96754a" />
          </div>
          <button type="button" className="replay-btn" style={{ color: meta.ink, borderColor: meta.sub, background: meta.scrim ? 'rgba(10,22,30,0.38)' : 'rgba(255,248,230,0.72)' }} onClick={() => setOpen(false)}>
            再看一次
          </button>
        </div>
      )}
    </div>
  );
}

/* ---------------- 2. 圣诞·点亮星星 ---------------- */

const LIGHTS: Array<{ x: number; y: number; c: string }> = [
  { x: 50, y: 30, c: '#f6cf7d' }, { x: 42, y: 40, c: '#e58bb0' }, { x: 58, y: 42, c: '#8ecae6' },
  { x: 38, y: 52, c: '#f2bd5c' }, { x: 52, y: 54, c: '#c9404f' }, { x: 64, y: 55, c: '#f6cf7d' },
  { x: 34, y: 65, c: '#8ecae6' }, { x: 46, y: 67, c: '#f6cf7d' }, { x: 58, y: 68, c: '#e58bb0' },
  { x: 69, y: 67, c: '#f2bd5c' }, { x: 42, y: 78, c: '#c9404f' }, { x: 56, y: 79, c: '#8ecae6' },
];

export function StarTemplate({ data }: { data: CardData }) {
  const [progress, setProgress] = useState(0);
  const raf = useRef<number>(0);
  const holding = useRef(false);
  const meta = bgMeta(data);
  const lit = progress >= 1;

  const tick = useCallback(() => {
    setProgress((p) => {
      const next = holding.current ? p + 0.011 : Math.max(0, p - 0.006);
      if (next < 1 && (holding.current || next > 0)) {
        raf.current = requestAnimationFrame(tick);
      }
      return Math.min(1, next);
    });
  }, []);

  const start = () => {
    if (lit) return;
    if (reducedMotion()) { setProgress(1); return; }
    holding.current = true;
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(tick);
  };
  const stop = () => {
    holding.current = false;
    cancelAnimationFrame(raf.current);
    if (!lit) raf.current = requestAnimationFrame(tick);
  };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  return (
    <div className="stage-inner" style={{ ['--ink' as string]: meta.ink, ['--sub' as string]: meta.sub } as React.CSSProperties}>
      <ChristmasScene bg={meta.id} />
      <Snowfall count={lit ? 44 : 22} strong={lit} />
      <div className="star-scene">
        <div className={`pine-tree${lit ? ' pine-lit' : ''}`}>
          <svg viewBox="0 0 200 260" className="pine-svg">
            <path d="M100 34 L142 108 H122 L156 168 H132 L168 232 H32 L68 168 H44 L78 108 H58 Z" fill="#175c36" />
            <path d="M100 34 L142 108 H122 L156 168 H132 L168 232 H100 Z" fill="#14532d" opacity="0.65" />
            <rect x="92" y="232" width="16" height="20" fill="#6b4423" />
            <path d="M52 128 Q100 156 148 126 M44 186 Q100 216 156 184" fill="none" stroke="#c6a15b" strokeWidth="2.4" strokeDasharray="1 7" strokeLinecap="round" opacity={0.35 + progress * 0.65} />
          </svg>
          {LIGHTS.map((l, i) => {
            const on = progress * LIGHTS.length > i || lit;
            return (
              <span
                key={i}
                className="tree-light"
                style={{
                  left: `${l.x}%`, top: `${l.y}%`, background: l.c,
                  opacity: on ? 1 : 0.22,
                  boxShadow: on ? `0 0 12px 4px ${l.c}` : 'none',
                }}
              />
            );
          })}
          <button
            type="button"
            className={`hold-star${lit ? ' hold-star-lit' : ''}`}
            style={{ ['--p' as string]: progress } as React.CSSProperties}
            aria-label={lit ? '圣诞树已点亮' : '按住星星点亮圣诞树'}
            onPointerDown={(e) => { e.preventDefault(); start(); }}
            onPointerUp={stop}
            onPointerLeave={stop}
            onPointerCancel={stop}
            onKeyDown={(e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) start(); }}
            onKeyUp={stop}
            onContextMenu={(e) => e.preventDefault()}
          >
            <svg viewBox="0 0 64 64" aria-hidden="true">
              <path d="M32 4 L39.5 24 L60 25.5 L44 38.5 L49 58 L32 47 L15 58 L20 38.5 L4 25.5 L24.5 24 Z" />
            </svg>
            <span className="hold-ring" />
          </button>
        </div>
        {!lit ? (
          <p className="stage-hint" style={{ color: meta.ink }}>
            {progress > 0.05 ? '继续按住，马上就亮了…' : '按住树顶的星星，亲手点亮它'}
          </p>
        ) : (
          <div className="star-blessing">
            <Blessing data={data} ink={meta.ink} sub={meta.sub} scrim={meta.scrim} />
            <button type="button" className="replay-btn" style={{ color: meta.ink, borderColor: meta.sub, background: meta.scrim ? 'rgba(10,22,30,0.38)' : 'rgba(255,248,230,0.72)' }} onClick={() => setProgress(0)}>
              重新点亮
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------- 3. 元旦·烟花刮刮乐 ---------------- */

function fireworkBurst(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = canvas.clientWidth * dpr;
  canvas.height = canvas.clientHeight * dpr;
  ctx.scale(dpr, dpr);
  const W = canvas.clientWidth;
  const H = canvas.clientHeight;
  const colors = ['#f6cf7d', '#e58bb0', '#8ecae6', '#f2bd5c', '#c9f0d8'];
  type P = { x: number; y: number; vx: number; vy: number; life: number; c: string };
  let parts: P[] = [];
  let bursts = 0;
  const spawn = () => {
    const cx = W * (0.22 + Math.random() * 0.56);
    const cy = H * (0.16 + Math.random() * 0.34);
    const c = colors[bursts % colors.length];
    for (let i = 0; i < 46; i++) {
      const a = (i / 46) * Math.PI * 2;
      const v = 1.4 + Math.random() * 2.6;
      parts.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, c });
    }
    bursts += 1;
  };
  spawn();
  const timer = window.setInterval(() => { if (bursts < 5) spawn(); }, 420);
  let raf = 0;
  const frame = () => {
    ctx.clearRect(0, 0, W, H);
    parts = parts.filter((p) => p.life > 0.02);
    for (const p of parts) {
      p.x += p.vx; p.y += p.vy; p.vy += 0.035; p.vx *= 0.985; p.life *= 0.978;
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.c;
      ctx.beginPath(); ctx.arc(p.x, p.y, 2.1, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (parts.length || bursts < 5) raf = requestAnimationFrame(frame);
    else { window.clearInterval(timer); ctx.clearRect(0, 0, W, H); }
  };
  raf = requestAnimationFrame(frame);
  return () => { cancelAnimationFrame(raf); window.clearInterval(timer); };
}

export function ScratchTemplate({ data }: { data: CardData }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fwRef = useRef<HTMLCanvasElement>(null);
  const scratching = useRef(false);
  const lastCheck = useRef(0);
  const [revealed, setRevealed] = useState(false);
  const [round, setRound] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#d9b36a');
    grad.addColorStop(0.45, '#b98a44');
    grad.addColorStop(0.72, '#e5c888');
    grad.addColorStop(1, '#a87c3a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,248,230,0.16)';
    for (let i = 0; i < 90; i++) {
      ctx.beginPath();
      ctx.arc(((i * 53) % w), ((i * 97) % h), 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#5b431c';
    ctx.textAlign = 'center';
    ctx.font = '600 21px "PingFang SC","Microsoft YaHei",sans-serif';
    ctx.fillText('刮开看看', w / 2, h / 2 - 6);
    ctx.font = '14px "PingFang SC","Microsoft YaHei",sans-serif';
    ctx.fillStyle = 'rgba(91,67,28,0.78)';
    ctx.fillText('里面藏着新年祝福', w / 2, h / 2 + 24);
  }, [round]);

  const reveal = useCallback(() => {
    setRevealed((r) => {
      if (!r && fwRef.current && !reducedMotion()) fireworkBurst(fwRef.current);
      return true;
    });
  }, []);

  const scratchAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 26, 0, Math.PI * 2);
    ctx.fill();
    const now = performance.now();
    if (now - lastCheck.current > 350) {
      lastCheck.current = now;
      try {
        const img = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        let clear = 0;
        let total = 0;
        for (let i = 3; i < img.length; i += 4 * 37) {
          total += 1;
          if (img[i] === 0) clear += 1;
        }
        if (total && clear / total > 0.42) reveal();
      } catch { /* 采样失败不阻断刮擦 */ }
    }
  };

  return (
    <div className="stage-inner scratch-stage">
      <div className="scratch-sky" aria-hidden="true">
        {STARS_BG.map(([x, y, r], i) => (
          <span key={i} className="sky-dot" style={{ left: `${x}%`, top: `${y}%`, width: r, height: r }} />
        ))}
        <div className="city-line" />
      </div>
      <canvas ref={fwRef} className="fw-canvas" aria-hidden="true" />
      <p className="scratch-year">2027</p>
      <p className="scratch-sub">新年快乐 · 万事胜意</p>
      <div className="scratch-card">
        <div className="scratch-under">
          <Blessing data={data} ink="#3d2c14" sub="#96754a" />
        </div>
        {!revealed && (
          <canvas
            ref={canvasRef}
            className="scratch-canvas"
            aria-label="刮开涂层揭晓祝福"
            onPointerDown={(e) => { scratching.current = true; (e.target as HTMLElement).setPointerCapture(e.pointerId); scratchAt(e.clientX, e.clientY); }}
            onPointerMove={(e) => { if (scratching.current) scratchAt(e.clientX, e.clientY); }}
            onPointerUp={() => { scratching.current = false; }}
            onPointerCancel={() => { scratching.current = false; }}
          />
        )}
      </div>
      {revealed ? (
        <button type="button" className="replay-btn replay-light" onClick={() => { setRevealed(false); setRound((r) => r + 1); }}>
          再刮一次
        </button>
      ) : (
        <button type="button" className="scratch-skip" onClick={reveal}>刮不动？点这里直接揭晓</button>
      )}
    </div>
  );
}

const STARS_BG: Array<[number, number, number]> = [
  [8, 10, 3], [22, 6, 2], [38, 14, 2.4], [55, 8, 3], [70, 16, 2], [86, 9, 2.6],
  [14, 26, 2], [90, 28, 2.2], [64, 30, 1.8], [30, 32, 1.8], [48, 22, 1.6], [78, 38, 1.6],
];

/* ---------------- 4. 跨年·拍立得长信 ---------------- */

export function PolaroidTemplate({ data }: { data: CardData }) {
  const [page, setPage] = useState(0);
  const msg = data.msg || '这一年，谢谢你一直在。';
  const mid = Math.ceil(msg.length / 2);
  const pages = msg.length > 42 ? [msg.slice(0, mid), msg.slice(mid)] : [msg];
  const total = pages.length + 1;
  return (
    <div className="stage-inner polaroid-stage">
      <div className="polaroid-wall" aria-hidden="true">
        <figure className="polaroid p1"><span className="photo photo-snow" /><figcaption>冬日初雪</figcaption></figure>
        <figure className="polaroid p2"><span className="photo photo-tree" /><figcaption>一起看灯</figcaption></figure>
        <figure className="polaroid p3"><span className="photo photo-fire" /><figcaption>跨年烟花</figcaption></figure>
      </div>
      <div className="letter">
        {page === 0 && (
          <div className="letter-page" key="p0">
            <p className="letter-to">{data.to ? `写给 ${data.to}：` : '写给你的信：'}</p>
            <p className="letter-body">{pages[0]}</p>
          </div>
        )}
        {page === 1 && pages[1] && (
          <div className="letter-page" key="p1">
            <p className="letter-body">{pages[1]}</p>
          </div>
        )}
        {page === total - 1 && (
          <div className="letter-page letter-end" key="pend">
            <p className="letter-body">新的一年，也请多多指教。</p>
            <p className="letter-sign">
              {data.from && <span>{data.from}</span>}
              {data.date && <span>{data.date.replaceAll('-', '.')}</span>}
            </p>
          </div>
        )}
        <div className="letter-nav">
          <span className="letter-dots" aria-hidden="true">
            {Array.from({ length: total }, (_, i) => (
              <i key={i} className={i === page ? 'on' : ''} />
            ))}
          </span>
          {page < total - 1 ? (
            <button type="button" className="letter-next" onClick={() => setPage(page + 1)}>下一页</button>
          ) : (
            <button type="button" className="letter-next" onClick={() => setPage(0)}>从头读</button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------------- 5. 生日·3D翻卡 ---------------- */

export function BirthdayTemplate({ data }: { data: CardData }) {
  const [rot, setRot] = useState({ x: -8, y: -18 });
  const [open, setOpen] = useState(false);
  const drag = useRef<{ sx: number; sy: number; rx: number; ry: number; moved: boolean } | null>(null);
  const confetti = useMemo(
    () =>
      Array.from({ length: 26 }, (_, i) => ({
        left: 6 + ((i * 37) % 88),
        delay: (i % 9) * 0.07,
        color: ['#e58bb0', '#f2bd5c', '#5aa9a0', '#8ecae6', '#c9404f'][i % 5],
        rot: (i * 53) % 180,
      })),
    [],
  );
  return (
    <div className="stage-inner birthday-stage">
      <div className="birthday-dots" aria-hidden="true" />
      <p className="birthday-kicker">生日快乐</p>
      <div
        className="card3d-wrap"
        role="button"
        tabIndex={0}
        aria-label={open ? '贺卡已打开，点一下合上' : '拖动旋转贺卡，点一下打开'}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setOpen(!open); } }}
        onPointerDown={(e) => {
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          drag.current = { sx: e.clientX, sy: e.clientY, rx: rot.x, ry: rot.y, moved: false };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          const dx = e.clientX - d.sx;
          const dy = e.clientY - d.sy;
          if (Math.abs(dx) + Math.abs(dy) > 7) d.moved = true;
          setRot({
            y: Math.max(-52, Math.min(52, d.ry + dx * 0.45)),
            x: Math.max(-30, Math.min(24, d.rx - dy * 0.32)),
          });
        }}
        onPointerUp={() => {
          if (drag.current && !drag.current.moved) setOpen(!open);
          drag.current = null;
        }}
        onPointerCancel={() => { drag.current = null; }}
      >
        <div
          className="card3d"
          style={{ transform: `rotateX(${rot.x}deg) rotateY(${rot.y}deg)` }}
        >
          <div className="card3d-inside">
            <Blessing data={data} ink="#5b3418" sub="#a06a3b" />
          </div>
          <div className={`card3d-cover${open ? ' cover-open' : ''}`}>
            <span className="cover-cake" aria-hidden="true">
              <i className="candle" /><i className="flame" />
            </span>
            <span className="cover-title">Happy Birthday</span>
            <span className="cover-to">{data.to ? `给 ${data.to}` : '给特别的你'}</span>
          </div>
          {open && (
            <div className="confetti" aria-hidden="true">
              {confetti.map((c, i) => (
                <span
                  key={i}
                  style={{ left: `${c.left}%`, background: c.color, animationDelay: `${c.delay}s`, transform: `rotate(${c.rot}deg)` }}
                />
              ))}
            </div>
          )}
        </div>
      </div>
      <p className="stage-hint birthday-hint">{open ? '点一下合上 · 拖动可以转着看' : '拖动旋转 · 点一下打开贺卡'}</p>
    </div>
  );
}
