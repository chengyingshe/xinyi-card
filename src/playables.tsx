import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import type { CardData } from './lib';
import { boughPath } from './lib';
import { ChristmasScene } from './backgrounds';
import { Blessing, Snowfall, bgMeta, reducedMotion } from './templates';

/* ---------------- 圣诞·雪球摇一摇（摇/划） ---------------- */

const GLOBE_FLAKES = Array.from({ length: 26 }, (_, i) => ({
  left: 12 + ((i * 31) % 76),
  top: 14 + ((i * 47) % 62),
  size: 2.5 + ((i * 7) % 4),
  delay: -((i * 0.83) % 4),
  dur: 2.6 + ((i * 13) % 30) / 10,
}));

export function SnowglobeTemplate({ data }: { data: CardData }) {
  const meta = bgMeta(data);
  const u = useId().replace(/[^a-zA-Z0-9]/g, '');
  const [energy, setEnergy] = useState(0);
  const [phase, setPhase] = useState<'idle' | 'settle' | 'done'>('idle');
  const [swirl, setSwirl] = useState(false);
  const [motionOn, setMotionOn] = useState(false);
  const [motionNote, setMotionNote] = useState('');
  const drag = useRef<{ x: number; moved: number } | null>(null);
  const swirlTimer = useRef<number>(0);
  const settleTimer = useRef<number>(0);
  const energyRef = useRef(0);
  const phaseRef = useRef<'idle' | 'settle' | 'done'>('idle');
  phaseRef.current = phase;

  const addEnergy = useCallback((amount: number) => {
    if (phaseRef.current !== 'idle') return;
    energyRef.current = Math.min(1, energyRef.current + amount);
    setEnergy(energyRef.current);
    if (!reducedMotion()) {
      setSwirl(true);
      window.clearTimeout(swirlTimer.current);
      swirlTimer.current = window.setTimeout(() => setSwirl(false), 900);
    }
    if (energyRef.current >= 1) {
      setPhase('settle');
      window.clearTimeout(settleTimer.current);
      settleTimer.current = window.setTimeout(() => setPhase('done'), reducedMotion() ? 250 : 2100);
    }
  }, []);

  useEffect(() => () => {
    window.clearTimeout(swirlTimer.current);
    window.clearTimeout(settleTimer.current);
  }, []);

  /* DeviceMotion 增强：用户手势后申请，拒绝/不支持时滑动玩法完整可用 */
  const lastShake = useRef(0);
  const motionHandler = useRef<((e: DeviceMotionEvent) => void) | null>(null);
  const enableMotion = async () => {
    if (motionOn || typeof DeviceMotionEvent === 'undefined') return;
    const DME = DeviceMotionEvent as unknown as { requestPermission?: () => Promise<string> };
    try {
      if (typeof DME.requestPermission === 'function') {
        const res = await DME.requestPermission();
        if (res !== 'granted') { setMotionNote('没关系，左右滑动雪球一样好玩'); return; }
      }
      motionHandler.current = (e: DeviceMotionEvent) => {
        const a = e.accelerationIncludingGravity;
        if (!a) return;
        const mag = Math.abs(a.x ?? 0) + Math.abs(a.y ?? 0) + Math.abs(a.z ?? 0);
        const now = performance.now();
        if (mag > 26 && now - lastShake.current > 280) {
          lastShake.current = now;
          addEnergy(0.14);
        }
      };
      window.addEventListener('devicemotion', motionHandler.current);
      setMotionOn(true);
      setMotionNote('摇一摇手机，雪花也会飞起来');
    } catch {
      setMotionNote('没关系，左右滑动雪球一样好玩');
    }
  };
  useEffect(() => () => {
    if (motionHandler.current) window.removeEventListener('devicemotion', motionHandler.current);
  }, []);

  const reset = () => {
    energyRef.current = 0;
    setEnergy(0);
    setPhase('idle');
    setSwirl(false);
  };

  const hint = phase === 'done'
    ? '雪落定了，祝福浮现'
    : phase === 'settle'
      ? '雪幕缓缓落下…'
      : energy > 0.55
        ? '快了！再摇几下，雪花就漫天了'
        : energy > 0.12
          ? '雪花飞起来了，继续摇'
          : '左右快速滑动雪球，或连续点按';

  return (
    <div className="stage-inner" style={{ ['--ink' as string]: meta.ink, ['--sub' as string]: meta.sub } as React.CSSProperties}>
      <ChristmasScene bg={meta.id} />
      <Snowfall count={phase === 'done' ? 34 : 16} strong={phase === 'done'} />
      <div className="globe-scene">
        <div
          className={`globe-wrap${swirl ? ' globe-shake' : ''}${phase === 'settle' ? ' globe-settling' : ''}`}
          role="button"
          tabIndex={0}
          aria-label={phase === 'done' ? '雪球祝福已浮现' : '左右滑动或点按雪球，摇起雪花'}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); addEnergy(0.12); } }}
          onPointerDown={(e) => {
            (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
            drag.current = { x: e.clientX, moved: 0 };
          }}
          onPointerMove={(e) => {
            const d = drag.current;
            if (!d) return;
            const dx = e.clientX - d.x;
            d.x = e.clientX;
            d.moved += Math.abs(dx);
            addEnergy(Math.abs(dx) * 0.0045);
          }}
          onPointerUp={() => {
            if (drag.current && drag.current.moved < 8) addEnergy(0.12);
            drag.current = null;
          }}
          onPointerCancel={() => { drag.current = null; }}
        >
          <svg viewBox="0 0 240 292" className="globe-svg" aria-hidden="true">
            <defs>
              <radialGradient id={`${u}gg`} cx="0.36" cy="0.3" r="0.85">
                <stop offset="0" stopColor="#dff1fb" stopOpacity="0.5" />
                <stop offset="0.55" stopColor="#9cc8e4" stopOpacity="0.16" />
                <stop offset="1" stopColor="#5d93b8" stopOpacity="0.3" />
              </radialGradient>
              <linearGradient id={`${u}gw`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#8a5a33" /><stop offset="0.5" stopColor="#6b4423" /><stop offset="1" stopColor="#4a2e16" />
              </linearGradient>
              <linearGradient id={`${u}gp`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#f6e2ae" /><stop offset="1" stopColor="#c99b45" />
              </linearGradient>
              <clipPath id={`${u}gc`}><circle cx="120" cy="118" r="96" /></clipPath>
            </defs>
            <ellipse cx="120" cy="278" rx="86" ry="9" fill="#08131f" opacity="0.3" />
            {/* 玻璃球 */}
            <circle cx="120" cy="118" r="99" fill="#0e2233" opacity="0.55" />
            <circle cx="120" cy="118" r="96" fill={`url(#${u}gg)`} />
            <g clipPath={`url(#${u}gc)`}>
              <rect x="24" y="22" width="192" height="192" fill="#12294a" opacity="0.5" />
              <circle cx="176" cy="62" r="14" fill="#f3e9cf" opacity="0.9" />
              {[[52, 46], [84, 36], [140, 42], [196, 92], [40, 92]].map(([x, y], i) => (
                <circle key={i} cx={x} cy={y} r="1.4" fill="#f7ead0" opacity="0.85" />
              ))}
              <path d="M24 176 Q80 158 130 172 T216 168 V214 H24 Z" fill="#dfe9f2" />
              {/* 微缩圣诞树 */}
              <g transform="translate(86 150)">
                <path d={boughPath(0, -34, 26, 26, 4, 5)} fill="#1b5a3b" />
                <path d={boughPath(0, -52, -6, 17, 3, 4)} fill="#2c7a52" />
                <path d="M-16 8 Q0 14 16 8" fill="none" stroke="#f6cf7d" strokeWidth="1.4" strokeDasharray="1 4" strokeLinecap="round" />
                <rect x="-3" y="26" width="6" height="9" rx="1.5" fill="#5f3c20" />
                <path transform="translate(0 -56) scale(0.4)" d="M0 -14 L4 -4 L14 -3 L6 3 L9 13 L0 7 L-9 13 L-6 3 L-14 -3 L-4 -4 Z" fill="#f6cf7d" />
              </g>
              {/* 微缩小屋 */}
              <g transform="translate(150 150)">
                <rect x="-22" y="-12" width="44" height="30" rx="2" fill="#7a4a28" />
                <path d="M-27 -12 L0 -34 L27 -12 Z" fill="#5b3418" />
                <path d="M-27 -12 L0 -34 L27 -12" fill="none" stroke="#eef6f2" strokeWidth="4" strokeLinecap="round" />
                <rect x="-13" y="-4" width="10" height="10" rx="1.5" fill="#f6cf7d" />
                <rect x="4" y="-4" width="10" height="10" rx="1.5" fill="#f2bd5c" />
              </g>
              {/* 雪人 */}
              <g transform="translate(52 168)">
                <circle cx="0" cy="0" r="11" fill="#fbfdff" />
                <circle cx="0" cy="-15" r="7.5" fill="#fbfdff" />
                <circle cx="-2.6" cy="-16.5" r="1.1" fill="#26343f" />
                <circle cx="2.6" cy="-16.5" r="1.1" fill="#26343f" />
                <path d="M0 -14 L6 -12.4 L0 -11.6 Z" fill="#f2a93b" />
                <path d="M-7 -21 Q0 -25 7 -21 L6 -18 Q0 -21 -6 -18 Z" fill="#c9404f" />
                <circle cx="0" cy="-2" r="1.2" fill="#26343f" />
                <circle cx="0" cy="3" r="1.2" fill="#26343f" />
              </g>
              {/* 底部积雪 */}
              <path d="M24 190 Q70 178 120 188 T216 184 V214 H24 Z" fill="#f6fafc" />
            </g>
            {/* 玻璃高光 */}
            <path d="M56 62 Q84 30 128 26" fill="none" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" opacity="0.5" />
            <path d="M46 84 Q52 68 62 56" fill="none" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" opacity="0.35" />
            <circle cx="120" cy="118" r="96" fill="none" stroke="#cfe6f4" strokeWidth="2.5" opacity="0.55" />
            {/* 木质底座 */}
            <path d="M58 212 L182 212 L192 252 Q120 264 48 252 Z" fill={`url(#${u}gw)`} />
            <path d="M58 212 L182 212 L185 224 L55 224 Z" fill="#ffffff" opacity="0.08" />
            <ellipse cx="120" cy="252" rx="72" ry="10" fill="#3a2410" />
            {/* 黄铜铭牌 */}
            <rect x="76" y="228" width="88" height="20" rx="5" fill={`url(#${u}gp)`} stroke="#8a6a33" strokeWidth="1" />
            <text x="120" y="241.5" textAnchor="middle" fontSize="9" fontWeight="600" fill="#5b431c" fontFamily="Georgia, serif">Merry Christmas</text>
          </svg>
          {/* 球内飞雪 */}
          <div className={`globe-flakes${swirl ? ' globe-flakes-swirl' : ''}${phase !== 'idle' ? ' globe-flakes-fall' : ''}`} aria-hidden="true">
            {GLOBE_FLAKES.map((f, i) => (
              <span
                key={i}
                style={{
                  left: `${f.left}%`, top: `${f.top}%`, width: f.size, height: f.size,
                  animationDelay: `${f.delay}s`, animationDuration: `${f.dur}s`,
                }}
              />
            ))}
          </div>
        </div>
        {/* 能量雪花刻度 */}
        <div className="globe-meter" aria-hidden="true">
          {[0.2, 0.4, 0.6, 0.8, 1].map((t, i) => (
            <i key={i} className={energy >= t ? 'on' : ''}>❄</i>
          ))}
        </div>
        {phase === 'done' ? (
          <div className="globe-blessing">
            <div className="foil-card">
              <p className="foil-title">Merry Christmas</p>
              <Blessing data={data} ink="#4a3520" sub="#96754a" />
            </div>
            <button type="button" className="replay-btn" style={{ color: meta.ink, borderColor: meta.sub, background: meta.scrim ? 'rgba(10,22,30,0.38)' : 'rgba(255,248,230,0.72)' }} onClick={reset}>
              再摇一次
            </button>
          </div>
        ) : (
          <>
            <p className="stage-hint stage-pill" style={{ color: meta.ink, background: meta.scrim ? 'rgba(10,22,30,0.4)' : 'rgba(255,248,230,0.72)' }}>{hint}</p>
            {typeof DeviceMotionEvent !== 'undefined' && !motionOn && phase === 'idle' && (
              <button type="button" className="globe-motion-btn" onClick={enableMotion}>用手机摇一摇也算</button>
            )}
            {motionNote && <p className="globe-motion-note">{motionNote}</p>}
          </>
        )}
      </div>
    </div>
  );
}

/* ---------------- 圣诞·火漆信封（划开） ---------------- */

export function WaxsealTemplate({ data }: { data: CardData }) {
  const meta = bgMeta(data);
  const u = useId().replace(/[^a-zA-Z0-9]/g, '');
  const [phase, setPhase] = useState<'sealed' | 'crack' | 'open'>('sealed');
  const [cut, setCut] = useState(0);
  const taps = useRef(0);
  const drag = useRef<{ x: number; y: number; total: number } | null>(null);
  const crackTimer = useRef<number>(0);
  const cutRef = useRef(0);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  const openSeal = useCallback(() => {
    if (phaseRef.current !== 'sealed') return;
    if (reducedMotion()) { setPhase('open'); return; }
    setPhase('crack');
    window.clearTimeout(crackTimer.current);
    crackTimer.current = window.setTimeout(() => setPhase('open'), 850);
  }, []);
  useEffect(() => () => window.clearTimeout(crackTimer.current), []);

  const addCut = (amount: number) => {
    if (phase !== 'sealed') return;
    cutRef.current = Math.min(1, cutRef.current + amount);
    setCut(cutRef.current);
    if (cutRef.current >= 1) openSeal();
  };

  const reset = () => {
    cutRef.current = 0;
    taps.current = 0;
    setCut(0);
    setPhase('sealed');
  };

  return (
    <div className="stage-inner" style={{ ['--ink' as string]: meta.ink, ['--sub' as string]: meta.sub } as React.CSSProperties}>
      <ChristmasScene bg={meta.id} />
      <Snowfall count={phase === 'open' ? 30 : 14} strong={phase === 'open'} />
      <div className="wax-scene">
        {phase !== 'open' ? (
          <>
            <p className="stage-kicker stage-pill" style={{ color: meta.ink, background: meta.scrim ? 'rgba(10,22,30,0.32)' : 'rgba(255,248,230,0.66)' }}>一封盖着火漆的圣诞信</p>
            <div
              className={`wax-envelope${phase === 'crack' ? ' wax-cracking' : ''}`}
              role="button"
              tabIndex={0}
              aria-label="沿火漆横向划开，或点按火漆两次"
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); taps.current += 1; if (taps.current >= 2) openSeal(); } }}
              onPointerDown={(e) => {
                (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                drag.current = { x: e.clientX, y: e.clientY, total: 0 };
              }}
              onPointerMove={(e) => {
                const d = drag.current;
                if (!d) return;
                const dx = e.clientX - d.x;
                const dy = e.clientY - d.y;
                d.x = e.clientX; d.y = e.clientY;
                if (Math.abs(dx) > Math.abs(dy) * 0.6) {
                  d.total += Math.abs(dx);
                  addCut(Math.abs(dx) * 0.012);
                }
              }}
              onPointerUp={(e) => {
                const d = drag.current;
                if (d && d.total < 8) {
                  taps.current += 1;
                  if (taps.current >= 2) openSeal();
                  else setCut((c) => Math.max(c, 0.18));
                }
                drag.current = null;
                void e;
              }}
              onPointerCancel={() => { drag.current = null; }}
            >
              <svg viewBox="0 0 260 190" className="wax-svg" aria-hidden="true">
                <defs>
                  <linearGradient id={`${u}we`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#8c2433" /><stop offset="1" stopColor="#5c1626" />
                  </linearGradient>
                  <linearGradient id={`${u}wf`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#a13040" /><stop offset="1" stopColor="#6b1c2c" />
                  </linearGradient>
                  <radialGradient id={`${u}ws`} cx="0.38" cy="0.32" r="0.85">
                    <stop offset="0" stopColor="#d4506a" /><stop offset="0.55" stopColor="#a12c42" /><stop offset="1" stopColor="#6b1428" />
                  </radialGradient>
                </defs>
                <ellipse cx="130" cy="180" rx="104" ry="8" fill="#08131f" opacity="0.3" />
                {/* 信封主体 */}
                <rect x="18" y="42" width="224" height="134" rx="7" fill={`url(#${u}we)`} />
                <rect x="24" y="48" width="212" height="122" rx="5" fill="none" stroke="#e9c46a" strokeWidth="1.4" opacity="0.75" />
                <path d="M24 164 L96 108 M236 164 L164 108" stroke="#4a101e" strokeWidth="1.6" opacity="0.6" />
                {/* 信封盖 */}
                <g className="wax-flap">
                  <path d="M18 46 L130 118 L242 46 L242 42 L18 42 Z" fill={`url(#${u}wf)`} />
                  <path d="M18 46 L130 118 L242 46" fill="none" stroke="#e9c46a" strokeWidth="1.4" opacity="0.8" />
                </g>
                {/* 火漆印章：不规则边缘 + 浮雕雪花 */}
                <g className={`wax-seal${phase === 'crack' ? ' wax-seal-crack' : ''}`}>
                  <g className="wax-half wax-half-l">
                    <path d="M130 78 C112 74 98 82 96 96 C94 110 102 122 114 126 C120 128 126 128 130 127 L130 78 Z" fill={`url(#${u}ws)`} />
                    <path d="M104 90 C100 96 100 106 104 114" fill="none" stroke="#e88ba0" strokeWidth="2" opacity="0.5" strokeLinecap="round" />
                  </g>
                  <g className="wax-half wax-half-r">
                    <path d="M130 78 C148 74 162 82 164 96 C166 110 158 122 146 126 C140 128 134 128 130 127 L130 78 Z" fill={`url(#${u}ws)`} />
                    <path d="M156 90 C160 96 160 106 156 114" fill="none" stroke="#5c0e20" strokeWidth="2" opacity="0.6" strokeLinecap="round" />
                  </g>
                  <g className="wax-emboss" stroke="#f3c9d2" strokeWidth="1.6" strokeLinecap="round" opacity="0.85">
                    {[0, 60, 120].map((a) => (
                      <line key={a} x1={130 + Math.cos((a * Math.PI) / 180) * 12} y1={102 + Math.sin((a * Math.PI) / 180) * 12} x2={130 - Math.cos((a * Math.PI) / 180) * 12} y2={102 - Math.sin((a * Math.PI) / 180) * 12} />
                    ))}
                    {[30, 90, 150, 210, 270, 330].map((a) => (
                      <line key={a} x1={130 + Math.cos((a * Math.PI) / 180) * 7} y1={102 + Math.sin((a * Math.PI) / 180) * 7} x2={130 + Math.cos((a * Math.PI) / 180) * 10.5} y2={102 + Math.sin((a * Math.PI) / 180) * 10.5} />
                    ))}
                  </g>
                  <circle cx="122" cy="92" r="4" fill="#ffffff" opacity="0.28" />
                  {/* 划开进度裂纹 */}
                  <path d="M100 102 L160 102" stroke="#2c060f" strokeWidth="2.4" strokeLinecap="round" strokeDasharray="60" strokeDashoffset={60 - cut * 60} opacity={cut > 0.02 ? 0.9 : 0} />
                </g>
              </svg>
            </div>
            <p className="stage-hint stage-pill" style={{ color: meta.ink, background: meta.scrim ? 'rgba(10,22,30,0.4)' : 'rgba(255,248,230,0.72)' }}>
              {phase === 'crack' ? '火漆裂开了…' : cut > 0.2 ? '继续横向划，火漆快开了' : '沿火漆横向划开（点两下也行）'}
            </p>
          </>
        ) : (
          <div className="wax-open">
            <div className="wax-letter">
              <p className="wax-letter-head">A Christmas Letter</p>
              <Blessing data={data} ink="#4a3520" sub="#96754a" />
            </div>
            <button type="button" className="replay-btn" style={{ color: meta.ink, borderColor: meta.sub, background: meta.scrim ? 'rgba(10,22,30,0.38)' : 'rgba(255,248,230,0.72)' }} onClick={reset}>
              再封一次
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------- 元旦·烟花许愿（点放收集） ---------------- */

const WISH_WORDS = ['平安', '暴富', '脱单', '上岸', '健康'];
const FW_COLORS = ['#f6cf7d', '#e58bb0', '#8ecae6', '#f2bd5c', '#c9f0d8', '#ff9d76'];

type Rocket = { x: number; y: number; ty: number; vy: number; c: string };
type Spark = { x: number; y: number; vx: number; vy: number; life: number; c: string };

export function WishTemplate({ data }: { data: CardData }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rockets = useRef<Rocket[]>([]);
  const sparks = useRef<Spark[]>([]);
  const raf = useRef<number>(0);
  const running = useRef(false);
  const [lit, setLit] = useState(0);
  const [done, setDone] = useState(false);
  const [words, setWords] = useState<Array<{ id: number; text: string; x: number; y: number }>>([]);
  const wordId = useRef(0);
  const litRef = useRef(0);
  const finaleTimers = useRef<number[]>([]);

  const frame = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) { running.current = false; return; }
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = canvas.width / dpr;
    const H = canvas.height / dpr;
    ctx.clearRect(0, 0, W, H);
    const rs = rockets.current;
    for (let i = rs.length - 1; i >= 0; i--) {
      const r = rs[i];
      r.y += r.vy;
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = r.c;
      ctx.beginPath(); ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.35;
      ctx.fillRect(r.x - 0.7, r.y + 4, 1.4, 10);
      if (r.y <= r.ty) {
        rs.splice(i, 1);
        const n = 42;
        for (let k = 0; k < n && sparks.current.length < 380; k++) {
          const a = (k / n) * Math.PI * 2;
          const v = 1.3 + Math.random() * 2.5;
          sparks.current.push({ x: r.x, y: r.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, c: r.c });
        }
      }
    }
    const ps = sparks.current;
    for (let i = ps.length - 1; i >= 0; i--) {
      const p = ps[i];
      p.x += p.vx; p.y += p.vy; p.vy += 0.034; p.vx *= 0.985; p.life *= 0.976;
      if (p.life < 0.03) { ps.splice(i, 1); continue; }
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.c;
      ctx.beginPath(); ctx.arc(p.x, p.y, 2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (rs.length || ps.length) raf.current = requestAnimationFrame(frame);
    else { running.current = false; ctx.clearRect(0, 0, W, H); }
  }, []);

  const kick = useCallback(() => {
    if (!running.current) { running.current = true; raf.current = requestAnimationFrame(frame); }
  }, [frame]);

  const launch = useCallback((x: number, y: number, c?: string) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = canvas.clientWidth * dpr;
    canvas.height = canvas.clientHeight * dpr;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const W = canvas.clientWidth;
    const H = canvas.clientHeight;
    rockets.current.push({
      x: Math.max(14, Math.min(W - 14, x)),
      y: H * 0.86,
      ty: Math.max(H * 0.1, Math.min(H * 0.62, y)),
      vy: -(3.4 + Math.random() * 1.6),
      c: c ?? FW_COLORS[Math.floor(Math.random() * FW_COLORS.length)],
    });
    kick();
  }, [kick]);

  const collect = useCallback((x: number, y: number) => {
    if (litRef.current >= 5) return;
    litRef.current += 1;
    const n = litRef.current;
    setLit(n);
    const id = ++wordId.current;
    const W = canvasRef.current?.clientWidth ?? 360;
    const cx = Math.max(34, Math.min(x, W - 34));
    setWords((w) => [...w.slice(-4), { id, text: WISH_WORDS[(n - 1) % WISH_WORDS.length], x: cx, y }]);
    window.setTimeout(() => setWords((w) => w.filter((it) => it.id !== id)), 1900);
    if (n >= 5) {
      /* 全屏齐放 */
      if (!reducedMotion()) {
        for (let i = 0; i < 6; i++) {
          finaleTimers.current.push(window.setTimeout(() => {
            const canvas = canvasRef.current;
            if (!canvas) return;
            launch(canvas.clientWidth * (0.15 + Math.random() * 0.7), canvas.clientHeight * (0.12 + Math.random() * 0.3), FW_COLORS[i % FW_COLORS.length]);
          }, i * 260));
        }
      }
      finaleTimers.current.push(window.setTimeout(() => setDone(true), reducedMotion() ? 200 : 1700));
    }
  }, [launch]);

  useEffect(() => () => {
    cancelAnimationFrame(raf.current);
    finaleTimers.current.forEach((t) => window.clearTimeout(t));
  }, []);

  const onSky = (e: React.PointerEvent<HTMLDivElement>) => {
    if (done || litRef.current >= 5) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (!reducedMotion()) launch(x, y);
    collect(x, y);
  };

  const reset = () => {
    litRef.current = 0;
    setLit(0);
    setDone(false);
    setWords([]);
    rockets.current = [];
    sparks.current = [];
  };

  return (
    <div className="stage-inner wish-stage">
      <div className="wish-sky" aria-hidden="true">
        {[[8, 8], [24, 5], [44, 12], [62, 7], [80, 14], [92, 6], [16, 24], [70, 26], [38, 20], [88, 30]].map(([x, y], i) => (
          <span key={i} className="sky-dot" style={{ left: `${x}%`, top: `${y}%`, width: 2, height: 2 }} />
        ))}
        <span className="wish-moon" />
        <div className="wish-city" />
        <div className="wish-river" />
      </div>
      <canvas ref={canvasRef} className="fw-canvas" aria-hidden="true" />
      <div
        className="wish-tapzone"
        role="button"
        tabIndex={0}
        aria-label={done ? '许愿完成' : '点按夜空放一枚烟花'}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); const el = e.currentTarget; collect(el.clientWidth / 2, el.clientHeight * 0.3); if (!reducedMotion()) launch(el.clientWidth / 2, el.clientHeight * 0.3); } }}
        onPointerDown={onSky}
      >
        {words.map((w) => (
          <span key={w.id} className="wish-word" style={{ left: w.x, top: Math.max(40, w.y) }}>{w.text}</span>
        ))}
      </div>
      <p className="wish-title">2027 · 烟花许愿</p>
      {!done ? (
        <>
          <div className="wish-stars" aria-label={`许愿星 ${lit}/5`}>
            {[0, 1, 2, 3, 4].map((i) => (
              <svg key={i} viewBox="0 0 24 24" className={`wish-star${i < lit ? ' wish-star-on' : ''}`} aria-hidden="true">
                <path d="M12 1.6 L14.7 8.2 L21.8 8.7 L16.3 13.2 L18 20.2 L12 16.4 L6 20.2 L7.7 13.2 L2.2 8.7 L9.3 8.2 Z" />
              </svg>
            ))}
          </div>
          <p className="stage-hint wish-hint">{lit === 0 ? '点按夜空任意位置，放一枚烟花许个愿' : `已收集 ${lit} 颗许愿星，还差 ${5 - lit} 颗`}</p>
        </>
      ) : (
        <div className="wish-done">
          <div className="foil-card">
            <p className="foil-title">Happy New Year</p>
            <Blessing data={data} ink="#3d2c14" sub="#96754a" />
          </div>
          <button type="button" className="replay-btn replay-light" onClick={reset}>再许一次</button>
        </div>
      )}
    </div>
  );
}

/* ---------------- 生日·吹蜡烛（划风吹灭） ---------------- */

const CANDLE_X = [22, 36, 50, 64, 78];

export function CandlesTemplate({ data }: { data: CardData }) {
  const digits = data.age ? String(data.age).split('').map(Number) : [];
  const candleCount = digits.length || 5;
  const [out, setOut] = useState<boolean[]>(Array(candleCount).fill(false));
  const [relit, setRelit] = useState(false);
  const [done, setDone] = useState(false);
  const [wind, setWind] = useState(0);
  const [micState, setMicState] = useState<'idle'|'on'|'denied'>('idle');
  const micRef = useRef<{ stream: MediaStream; ctx: AudioContext; raf: number } | null>(null);
  const energy = useRef(0);
  const outRef = useRef<boolean[]>(Array(candleCount).fill(false));
  const relitRef = useRef(false);
  const doneRef = useRef(false);
  const drag = useRef<{ x: number; moved: number } | null>(null);
  const windTimer = useRef<number>(0);
  const relightTimer = useRef<number>(0);
  const doneTimer = useRef<number>(0);
  const relitOnce = useRef(false);

  const sync = () => { outRef.current = [...outRef.current]; setOut([...outRef.current]); };

  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    window.clearTimeout(doneTimer.current);
    doneTimer.current = window.setTimeout(() => setDone(true), reducedMotion() ? 150 : 900);
  }, []);

  const blowOut = useCallback((index: number) => {
    if (doneRef.current || outRef.current[index]) return;
    outRef.current[index] = true;
    sync();
    if (relitRef.current) {
      relitRef.current = false;
      setRelit(false);
      finish();
      return;
    }
    if (outRef.current.every(Boolean)) {
      if (!relitOnce.current) {
        relitOnce.current = true;
        window.clearTimeout(relightTimer.current);
        relightTimer.current = window.setTimeout(() => {
          outRef.current[2] = false;
          relitRef.current = true;
          setRelit(true);
          sync();
        }, reducedMotion() ? 250 : 850);
      } else {
        finish();
      }
    }
  }, [finish]);

  const addWind = (dx: number) => {
    if (doneRef.current) return;
    const strength = Math.min(1, Math.abs(dx) * 0.06);
    setWind(dx > 0 ? strength : -strength);
    window.clearTimeout(windTimer.current);
    windTimer.current = window.setTimeout(() => setWind(0), 320);
    energy.current += Math.abs(dx) * 0.006;
    const target = Math.min(candleCount, Math.floor(energy.current / 0.18));
    for (let i = 0; i < target; i++) {
      if (!outRef.current[i]) { blowOut(i); break; }
    }
    if (relitRef.current && energy.current > 0.18 * candleCount + 0.12) blowOut(Math.min(2,candleCount-1));
  };

  useEffect(() => () => {
    window.clearTimeout(windTimer.current);
    window.clearTimeout(relightTimer.current);
    window.clearTimeout(doneTimer.current);
    const m=micRef.current; if(m){cancelAnimationFrame(m.raf);m.stream.getTracks().forEach(t=>t.stop());void m.ctx.close();}
  }, []);

  const startMic = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const ctx = new AudioContext(); const source = ctx.createMediaStreamSource(stream); const analyser = ctx.createAnalyser(); analyser.fftSize = 256; source.connect(analyser); const data = new Uint8Array(analyser.frequencyBinCount); let held = 0;
      const loop = () => { analyser.getByteFrequencyData(data); const low = data.slice(1, 18).reduce((a,b)=>a+b,0) / 17; if (low > 42) { held += 1; if (held % 12 === 0) { const i = outRef.current.findIndex((v)=>!v); if (i >= 0) blowOut(i); } } else held = 0; if (micRef.current) micRef.current.raf = requestAnimationFrame(loop); };
      micRef.current = { stream, ctx, raf: requestAnimationFrame(loop) }; setMicState('on');
    } catch { setMicState('denied'); }
  };

  const reset = () => {
    energy.current = 0;
    outRef.current = Array(candleCount).fill(false);
    relitRef.current = false;
    doneRef.current = false;
    relitOnce.current = false;
    setOut([...outRef.current]);
    setRelit(false);
    setDone(false);
    setWind(0);
  };

  const outCount = out.filter(Boolean).length;
  const hint = done
    ? '愿望收到，生日快乐！'
    : relit
      ? '咦，有一支调皮地复燃了！再吹一下'
      : outCount === 0
        ? '左右滑动划起一阵风，吹灭蜡烛（点火焰也行）'
        : `吹灭了 ${outCount} 支，继续吹`;

  const confetti = useMemo(
    () => Array.from({ length: 26 }, (_, i) => ({
      left: 6 + ((i * 37) % 88),
      delay: (i % 9) * 0.07,
      color: ['#e58bb0', '#f2bd5c', '#5aa9a0', '#8ecae6', '#c9404f'][i % 5],
      rot: (i * 53) % 180,
    })),
    [],
  );

  return (
    <div className="stage-inner candles-stage">
      <div className="birthday-dots" aria-hidden="true" />
      <p className="candles-kicker">Happy Birthday</p>
      <div
        className="cake-wrap"
        role="button"
        tabIndex={0}
        aria-label="左右滑动吹风，或点按火焰吹灭蜡烛"
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); const i = outRef.current.findIndex((o) => !o); if (i >= 0) blowOut(i); } }}
        onPointerDown={(e) => {
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          drag.current = { x: e.clientX, moved: 0 };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          const dx = e.clientX - d.x;
          d.x = e.clientX;
          d.moved += Math.abs(dx);
          addWind(dx);
        }}
        onPointerUp={() => { drag.current = null; }}
        onPointerCancel={() => { drag.current = null; }}
      >
        <svg viewBox="0 0 260 210" className="cake-svg" aria-hidden="true">
          <defs>
            <linearGradient id="ck-cream" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fffdf6" /><stop offset="1" stopColor="#f6e7c8" />
            </linearGradient>
            <linearGradient id="ck-body" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#f2a0b4" /><stop offset="1" stopColor="#d9728e" />
            </linearGradient>
            <linearGradient id="ck-body2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fff3d6" /><stop offset="1" stopColor="#f2cf9a" />
            </linearGradient>
            <linearGradient id="ck-plate" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#d8c9b0" />
            </linearGradient>
          </defs>
          <ellipse cx="130" cy="196" rx="102" ry="9" fill="#8a5a3b" opacity="0.22" />
          {/* 盘子 + 反光 */}
          <ellipse cx="130" cy="188" rx="98" ry="12" fill="url(#ck-plate)" />
          <ellipse cx="130" cy="185" rx="88" ry="8" fill="#fffdf6" />
          <path d="M52 186 Q130 178 208 186" fill="none" stroke="#ffffff" strokeWidth="2.4" opacity="0.8" />
          {/* 下层蛋糕 */}
          <rect x="46" y="128" width="168" height="56" rx="9" fill="url(#ck-body)" />
          <path d="M46 138 Q58 150 70 138 Q82 152 94 138 Q106 150 118 138 Q130 152 142 138 Q154 150 166 138 Q178 152 190 138 Q202 150 214 138 V132 H46 Z" fill="url(#ck-cream)" />
          {/* 上层蛋糕 */}
          <rect x="70" y="88" width="120" height="44" rx="8" fill="url(#ck-body2)" />
          <path d="M70 96 Q80 108 90 96 Q100 110 110 96 Q120 108 130 96 Q140 110 150 96 Q160 108 170 96 Q180 108 190 96 V90 H70 Z" fill="#fffdf6" />
          {/* 草莓 / 樱桃 */}
          {[[84, 124], [130, 128], [176, 124]].map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y})`}>
              <path d="M0 -7 C6 -7 8 -2 6 3 C4 7 -4 7 -6 3 C-8 -2 -6 -7 0 -7 Z" fill="#c9404f" />
              <path d="M-2 -7 L0 -10 L2 -7 Z" fill="#5aa9a0" />
              <circle cx="-2" cy="-2" r="0.8" fill="#ffe9a8" />
              <circle cx="2" cy="1" r="0.8" fill="#ffe9a8" />
            </g>
          ))}
          {[[104, 86], [156, 86]].map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y})`}>
              <circle cx="0" cy="0" r="5" fill="#a92c3a" />
              <circle cx="-1.6" cy="-1.8" r="1.4" fill="#ffffff" opacity="0.55" />
              <path d="M0 -5 Q3 -10 6 -11" fill="none" stroke="#5b3418" strokeWidth="1.4" strokeLinecap="round" />
            </g>
          ))}
          {/* 奶油高光 */}
          <path d="M78 100 Q90 96 102 100" fill="none" stroke="#ffffff" strokeWidth="2.4" opacity="0.7" strokeLinecap="round" />
          <path d="M56 146 Q70 142 84 146" fill="none" stroke="#ffffff" strokeWidth="2.4" opacity="0.5" strokeLinecap="round" />
        </svg>
        {/* 蜡烛与火焰 */}
        <div className="candle-row" style={{ ['--wind' as string]: wind } as React.CSSProperties}>
          {(digits.length ? digits.map((_,i)=>50+(i-(digits.length-1)/2)*18) : CANDLE_X).map((x, i) => {
            const isOut = out[i];
            return (
              <span key={i} className={`cake-candle${isOut ? ' candle-out' : ''}`} style={{ left: `${x}%` }}>
                {digits.length ? <svg className="candle-number" viewBox="0 0 40 64" aria-hidden="true"><defs><linearGradient id={`num-${i}`} x1="0" y1="0" x2="1" y2="1"><stop stopColor={['#8ecae6','#e58bb0','#f2bd5c','#5aa9a0','#c98bdb'][i%5]} /><stop offset="1" stopColor="#fff3d6" /></linearGradient></defs><text x="20" y="53" textAnchor="middle" fontSize="57" fontFamily="Georgia, serif" fontWeight="900" fill={`url(#num-${i})`} stroke="#fffdf6" strokeWidth="1.5">{digits[i]}</text></svg> : <i className="candle-stick" style={{ background: ['#8ecae6', '#e58bb0', '#f2bd5c', '#5aa9a0', '#c98bdb'][i % 5] }} />}
                {!isOut && (
                  <button
                    type="button"
                    className="candle-flame-btn"
                    aria-label={`吹灭第 ${i + 1} 支蜡烛`}
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => { e.stopPropagation(); blowOut(i); }}
                  >
                    <i className="candle-flame" />
                    <i className="candle-glow" />
                  </button>
                )}
                {isOut && <i className="candle-smoke" aria-hidden="true" />}
              </span>
            );
          })}
        </div>
        {/* 风的痕迹 */}
        {wind !== 0 && !done && (
          <div className={`wind-streaks${wind < 0 ? ' wind-left' : ''}`} aria-hidden="true">
            <i /><i /><i />
          </div>
        )}
        {done && !reducedMotion() && (
          <div className="confetti confetti-candles" aria-hidden="true">
            {confetti.map((c, i) => (
              <span key={i} style={{ left: `${c.left}%`, background: c.color, animationDelay: `${c.delay}s`, transform: `rotate(${c.rot}deg)` }} />
            ))}
          </div>
        )}
      </div>
      {done ? (
        <div className="candles-done">
          <div className="foil-card">
            <p className="foil-title">Make a Wish</p>
            <Blessing data={data} ink="#5b3418" sub="#a06a3b" />
          </div>
          <button type="button" className="replay-btn candles-replay" onClick={reset}>再吹一次</button>
        </div>
      ) : (
        <div className="candles-controls"><button type="button" className="mic-btn" onClick={startMic}>{micState === 'on' ? '麦克风已开启，持续吹气' : micState === 'denied' ? '麦克风不可用，用滑动/点火焰' : '开启麦克风吹气'}</button><p className="stage-hint candles-hint">{micState === 'on' ? '对着麦克风持续吹气，也可以滑动或点火焰' : hint}</p></div>
      )}
    </div>
  );
}

/* ---------------- 跨年·时光扭蛋（转旋钮） ---------------- */

const CAPSULE_COLORS: Array<[string, string]> = [
  ['#c9404f', '#f6cf7d'], ['#5aa9a0', '#fff3d6'], ['#8ecae6', '#e58bb0'],
  ['#f2bd5c', '#c98bdb'], ['#e58bb0', '#8ecae6'],
];

export function GachaTemplate({ data }: { data: CardData }) {
  const u = useId().replace(/[^a-zA-Z0-9]/g, '');
  const [phase, setPhase] = useState<'idle' | 'turning' | 'drop' | 'ready' | 'open'>('idle');
  const [angle, setAngle] = useState(0);
  const [progress, setProgress] = useState(0);
  const [capsule, setCapsule] = useState<[string, string]>(CAPSULE_COLORS[0]);
  const knobRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ last: number; total: number; moved: number } | null>(null);
  const angleRef = useRef(0);
  const totalRef = useRef(0);
  const timers = useRef<number[]>([]);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const dispense = useCallback(() => {
    if (phaseRef.current !== 'idle' && phaseRef.current !== 'turning') return;
    setCapsule(CAPSULE_COLORS[Math.floor(Math.random() * CAPSULE_COLORS.length)]);
    setPhase('drop');
    timers.current.push(window.setTimeout(() => setPhase('ready'), reducedMotion() ? 150 : 950));
  }, []);

  const autoTurn = useCallback(() => {
    if (phaseRef.current !== 'idle') return;
    setPhase('turning');
    if (reducedMotion()) { dispense(); return; }
    const start = performance.now();
    const from = angleRef.current;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / 800);
      const eased = 1 - Math.pow(1 - t, 3);
      angleRef.current = from + eased * 360;
      setAngle(angleRef.current);
      setProgress(eased);
      if (t < 1) requestAnimationFrame(step);
      else dispense();
    };
    requestAnimationFrame(step);
  }, [dispense]);

  const knobCenter = () => {
    const el = knobRef.current;
    if (!el) return { cx: 0, cy: 0 };
    const r = el.getBoundingClientRect();
    return { cx: r.left + r.width / 2, cy: r.top + r.height / 2 };
  };

  const onKnobDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (phase !== 'idle') return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    const { cx, cy } = knobCenter();
    drag.current = { last: Math.atan2(e.clientY - cy, e.clientX - cx), total: 0, moved: 0 };
  };
  const onKnobMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || phaseRef.current !== 'idle') return;
    const { cx, cy } = knobCenter();
    const a = Math.atan2(e.clientY - cy, e.clientX - cx);
    let delta = a - d.last;
    if (delta > Math.PI) delta -= Math.PI * 2;
    if (delta < -Math.PI) delta += Math.PI * 2;
    d.last = a;
    d.total += Math.abs(delta);
    d.moved += Math.abs(delta);
    angleRef.current += (delta * 180) / Math.PI;
    setAngle(angleRef.current);
    totalRef.current = d.total;
    setProgress(Math.min(1, d.total / (Math.PI * 2)));
    if (d.total >= Math.PI * 2 * 0.98) {
      drag.current = null;
      dispense();
    }
  };
  const onKnobUp = () => {
    const d = drag.current;
    drag.current = null;
    if (d && d.moved < 0.12 && phaseRef.current === 'idle') autoTurn();
  };

  const reset = () => {
    angleRef.current = 0;
    totalRef.current = 0;
    setAngle(0);
    setProgress(0);
    setPhase('idle');
  };

  const hint = phase === 'open'
    ? '时光胶囊已打开'
    : phase === 'ready'
      ? '点开胶囊，看看扭到了什么'
      : phase === 'drop'
        ? '咔哒——胶囊滚出来了'
        : progress > 0.35
          ? '快转满一圈了，继续！'
          : '拖拽旋钮转满一圈（点一下自动转）';

  return (
    <div className="stage-inner gacha-stage">
      <div className="gacha-backdrop" aria-hidden="true" />
      <p className="gacha-kicker">时光扭蛋 · 2027</p>
      <div className={`gacha-machine${phase === 'drop' ? ' gacha-shake' : ''}`}>
        <svg viewBox="0 0 240 300" className="gacha-svg" aria-hidden="true">
          <defs>
            <radialGradient id={`${u}gd`} cx="0.35" cy="0.28" r="0.9">
              <stop offset="0" stopColor="#e8f4fb" stopOpacity="0.55" />
              <stop offset="0.6" stopColor="#a8cfe4" stopOpacity="0.18" />
              <stop offset="1" stopColor="#5d93b8" stopOpacity="0.32" />
            </radialGradient>
            <linearGradient id={`${u}gb`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#d4506a" /><stop offset="0.5" stopColor="#b03448" /><stop offset="1" stopColor="#8c2433" />
            </linearGradient>
            <linearGradient id={`${u}gm`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#f2f2f0" /><stop offset="0.5" stopColor="#b8b8b4" /><stop offset="1" stopColor="#8a8a86" />
            </linearGradient>
            <clipPath id={`${u}gc`}><circle cx="120" cy="92" r="78" /></clipPath>
          </defs>
          <ellipse cx="120" cy="290" rx="88" ry="8" fill="#08131f" opacity="0.3" />
          {/* 玻璃仓 + 胶囊堆 */}
          <circle cx="120" cy="92" r="81" fill="#0e2233" opacity="0.5" />
          <circle cx="120" cy="92" r="78" fill={`url(#${u}gd)`} />
          <g clipPath={`url(#${u}gc)`}>
            {[
              [70, 132, '#c9404f', '#f6cf7d'], [104, 140, '#5aa9a0', '#fff3d6'], [140, 134, '#8ecae6', '#e58bb0'],
              [168, 126, '#f2bd5c', '#c98bdb'], [86, 110, '#e58bb0', '#8ecae6'], [124, 114, '#f6cf7d', '#c9404f'],
              [156, 104, '#c98bdb', '#fff3d6'], [104, 88, '#8ecae6', '#f2bd5c'], [140, 82, '#c9404f', '#fff3d6'],
            ].map(([x, y, c1, c2], i) => (
              <g key={i} transform={`translate(${x} ${y}) rotate(${(i * 47) % 70 - 35})`}>
                <circle cx="0" cy="0" r="15" fill={String(c2)} />
                <path d="M-15 0 A15 15 0 0 1 15 0 Z" fill={String(c1)} />
                <circle cx="-5" cy="-6" r="3" fill="#ffffff" opacity="0.5" />
              </g>
            ))}
          </g>
          <path d="M62 44 Q84 22 116 18" fill="none" stroke="#ffffff" strokeWidth="6" strokeLinecap="round" opacity="0.5" />
          <circle cx="120" cy="92" r="78" fill="none" stroke="#cfe6f4" strokeWidth="2.4" opacity="0.5" />
          {/* 机身 */}
          <path d="M40 168 L200 168 L206 272 Q120 284 34 272 Z" fill={`url(#${u}gb)`} />
          <path d="M40 168 L200 168 L202 182 L38 182 Z" fill="#ffffff" opacity="0.1" />
          <rect x="52" y="164" width="136" height="10" rx="5" fill="#8c2433" />
          {/* 投币口 */}
          <rect x="164" y="196" width="26" height="34" rx="5" fill="#6b1428" />
          <rect x="173" y="204" width="8" height="18" rx="3" fill="#2c060f" />
          <circle cx="177" cy="228" r="2" fill="#e9c46a" opacity="0.8" />
          {/* 出蛋口 */}
          <rect x="60" y="238" width="52" height="34" rx="8" fill="#4a101e" />
          <rect x="66" y="244" width="40" height="22" rx="6" fill="#1c050d" />
          <path d="M66 250 Q86 246 106 250" fill="none" stroke="#e9c46a" strokeWidth="1.2" opacity="0.5" />
          {/* 旋钮底座 */}
          <circle cx="120" cy="212" r="30" fill="#6b1428" />
          <circle cx="120" cy="212" r="26" fill={`url(#${u}gm)`} />
        </svg>
        {/* 可交互旋钮 */}
        <div
          ref={knobRef}
          className="gacha-knob"
          role="button"
          tabIndex={0}
          aria-label={phase === 'idle' ? '拖拽旋钮转满一圈，或点一下自动转' : '旋钮已转动'}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); autoTurn(); } }}
          onPointerDown={onKnobDown}
          onPointerMove={onKnobMove}
          onPointerUp={onKnobUp}
          onPointerCancel={() => { drag.current = null; }}
        >
          <svg viewBox="0 0 60 60" aria-hidden="true">
            <circle cx="30" cy="30" r="27" fill="none" stroke="#e9c46a" strokeWidth="3" opacity="0.35" />
            <circle cx="30" cy="30" r="27" fill="none" stroke="#f6cf7d" strokeWidth="3" strokeLinecap="round" strokeDasharray={2 * Math.PI * 27} strokeDashoffset={2 * Math.PI * 27 * (1 - progress)} transform="rotate(-90 30 30)" />
            <g transform={`rotate(${angle} 30 30)`}>
              <rect x="26" y="8" width="8" height="44" rx="4" fill="#5c5c58" />
              <rect x="27.5" y="10" width="3" height="40" rx="1.5" fill="#f2f2f0" opacity="0.7" />
              <circle cx="30" cy="30" r="7" fill="#8a8a86" />
              <circle cx="28" cy="28" r="2.4" fill="#ffffff" opacity="0.6" />
            </g>
          </svg>
        </div>
        {/* 滚落的胶囊 */}
        {(phase === 'drop' || phase === 'ready') && (
          <span className={`gacha-capsule-drop${phase === 'ready' ? ' capsule-landed' : ''}`} style={{ ['--c1' as string]: capsule[0], ['--c2' as string]: capsule[1] } as React.CSSProperties} aria-hidden="true" />
        )}
      </div>
      {phase === 'ready' && (
        <button
          type="button"
          className="gacha-capsule-btn"
          style={{ ['--c1' as string]: capsule[0], ['--c2' as string]: capsule[1] } as React.CSSProperties}
          aria-label="点开时光胶囊"
          onClick={() => setPhase('open')}
        >
          <span className="cap-top" /><span className="cap-bottom" /><span className="cap-shine" />
        </button>
      )}
      {phase === 'open' ? (
        <div className="gacha-open">
          <div className="gacha-capsule-open" style={{ ['--c1' as string]: capsule[0], ['--c2' as string]: capsule[1] } as React.CSSProperties} aria-hidden="true">
            <span className="cap-top" /><span className="cap-bottom" />
          </div>
          <div className="foil-card gacha-paper">
            <p className="foil-title">Happy 2027</p>
            <Blessing data={data} ink="#3d2c14" sub="#96754a" />
          </div>
          <button type="button" className="replay-btn replay-light" onClick={reset}>再扭一颗</button>
        </div>
      ) : (
        <p className="stage-hint gacha-hint">{hint}</p>
      )}
    </div>
  );
}