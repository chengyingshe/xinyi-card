import { useId, useRef, useState } from 'react';
import { boughPath, boughTips, type CardData } from './lib';
import { ChristmasScene } from './backgrounds';
import { Blessing, GiftBow, Snowfall, bgMeta } from './templates';

type OrnamentId = 'ball' | 'star' | 'candy' | 'bell' | 'mini-gift';

const ORNAMENTS: Array<{ id: OrnamentId; name: string }> = [
  { id: 'ball', name: '彩球' },
  { id: 'star', name: '星星' },
  { id: 'candy', name: '拐杖糖' },
  { id: 'bell', name: '铃铛' },
  { id: 'mini-gift', name: '小礼物' },
];

/** 树上挂点（相对树容器百分比） */
const POINTS = [
  { x: 36, y: 30 },
  { x: 64, y: 34 },
  { x: 27, y: 54 },
  { x: 73, y: 56 },
  { x: 50, y: 70 },
];

function OrnamentArt({ id, size = 40 }: { id: OrnamentId; size?: number }) {
  const u = useId().replace(/[^a-zA-Z0-9]/g, '');
  const s = { width: size, height: size };
  if (id === 'ball')
    return (
      <svg viewBox="0 0 48 48" style={s} aria-hidden="true">
        <defs>
          <radialGradient id={`${u}b`} cx="0.36" cy="0.3" r="0.85">
            <stop offset="0" stopColor="#e0596a" /><stop offset="0.62" stopColor="#c9404f" /><stop offset="1" stopColor="#9c2836" />
          </radialGradient>
          <linearGradient id={`${u}c`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f2d492" /><stop offset="1" stopColor="#c6a15b" />
          </linearGradient>
        </defs>
        <line x1="24" y1="2" x2="24" y2="10" stroke="#c6a15b" strokeWidth="2" />
        <rect x="19" y="9" width="10" height="6" rx="2" fill={`url(#${u}c)`} />
        <circle cx="24" cy="29" r="15" fill={`url(#${u}b)`} />
        <path d="M10 24 Q24 32 38 24" fill="none" stroke="#f6cf7d" strokeWidth="3" />
        <path d="M12 35 Q24 41 36 35" fill="none" stroke="#f6cf7d" strokeWidth="1.4" opacity="0.5" />
        <ellipse cx="18" cy="22" rx="4" ry="6" fill="#ffffff" opacity="0.5" transform="rotate(-24 18 22)" />
        <circle cx="30" cy="36" r="2" fill="#ffffff" opacity="0.22" />
      </svg>
    );
  if (id === 'star')
    return (
      <svg viewBox="0 0 48 48" style={s} aria-hidden="true">
        <defs>
          <linearGradient id={`${u}s`} x1="0" y1="0" x2="0.6" y2="1">
            <stop offset="0" stopColor="#f6e2ae" /><stop offset="0.55" stopColor="#e9c46a" /><stop offset="1" stopColor="#d9a94e" />
          </linearGradient>
        </defs>
        <line x1="24" y1="1" x2="24" y2="8" stroke="#c6a15b" strokeWidth="2" />
        <path d="M24 7 L29.5 20 L43 21.5 L33 30.5 L36.5 44 L24 36.5 L11.5 44 L15 30.5 L5 21.5 L18.5 20 Z" fill={`url(#${u}s)`} stroke="#c6a15b" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M24 26 L24 7 M24 26 L43 21.5 M24 26 L36.5 44 M24 26 L11.5 44 M24 26 L5 21.5" stroke="#b98a44" strokeWidth="0.9" opacity="0.4" />
        <circle cx="24" cy="26" r="3.4" fill="#fff3d6" />
      </svg>
    );
  if (id === 'candy')
    return (
      <svg viewBox="0 0 48 48" style={s} aria-hidden="true">
        <path d="M17 44 V16 a9 9 0 0 1 18 0 v4" fill="none" stroke="#fff8ee" strokeWidth="9" strokeLinecap="round" />
        <path d="M17 44 V16 a9 9 0 0 1 18 0 v4" fill="none" stroke="#c9404f" strokeWidth="9" strokeDasharray="5.5 8.5" strokeLinecap="round" />
        <path d="M14.5 40 V17 a11 11 0 0 1 6 -9.5" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
      </svg>
    );
  if (id === 'bell')
    return (
      <svg viewBox="0 0 48 48" style={s} aria-hidden="true">
        <defs>
          <linearGradient id={`${u}g`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f6e2ae" /><stop offset="0.6" stopColor="#e9c46a" /><stop offset="1" stopColor="#c99b45" />
          </linearGradient>
        </defs>
        <circle cx="24" cy="8" r="4" fill="none" stroke="#c6a15b" strokeWidth="2.6" />
        <path d="M24 12 C15 12 12 20 12 28 L10 36 H38 L36 28 C36 20 33 12 24 12 Z" fill={`url(#${u}g)`} />
        <path d="M10 36 H38 L36.6 39 H11.4 Z" fill="#c99b45" />
        <path d="M13 31 Q24 36 35 31" fill="none" stroke="#b98a44" strokeWidth="2" opacity="0.7" />
        <circle cx="24" cy="41" r="4.4" fill="#c9404f" />
        <circle cx="22.6" cy="39.8" r="1.3" fill="#ffffff" opacity="0.5" />
        <ellipse cx="18" cy="22" rx="3" ry="6" fill="#ffffff" opacity="0.5" transform="rotate(-18 18 22)" />
      </svg>
    );
  return (
    <svg viewBox="0 0 48 48" style={s} aria-hidden="true">
      <defs>
        <linearGradient id={`${u}m`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a84ad" /><stop offset="1" stopColor="#255a7c" />
        </linearGradient>
      </defs>
      <rect x="9" y="20" width="30" height="22" rx="3" fill={`url(#${u}m)`} />
      <rect x="7" y="14" width="34" height="9" rx="3" fill="#4a94bd" />
      <rect x="21.5" y="14" width="5" height="28" fill="#f6cf7d" />
      <path d="M24 14 C17 5 8 9 12 15 C15 19 21 17 24 14 Z" fill="#f2d492" stroke="#c6a15b" strokeWidth="1" />
      <path d="M24 14 C31 5 40 9 36 15 C33 19 27 17 24 14 Z" fill="#f2d492" stroke="#c6a15b" strokeWidth="1" />
      <circle cx="24" cy="14" r="2.6" fill="#c6a15b" />
      <rect x="11" y="22" width="7" height="18" rx="2" fill="#ffffff" opacity="0.18" />
      <rect x="7" y="14" width="34" height="3" rx="1.5" fill="#ffffff" opacity="0.22" />
    </svg>
  );
}

const TREE_LIGHTS = [
  [44, 22], [56, 26], [38, 42], [52, 46], [66, 44], [32, 64], [46, 66], [60, 64], [72, 66], [40, 82], [56, 84], [68, 82],
] as const;
const LIGHT_COLORS = ['#f6cf7d', '#e58bb0', '#8ecae6', '#f2bd5c'];

/** 五层锯齿枝叶：由深到浅、由宽到窄 */
const TIERS = [
  { apex: 150, base: 256, half: 92, teeth: 7, droop: 13, g: 'bt-l5' },
  { apex: 108, base: 210, half: 76, teeth: 6, droop: 12, g: 'bt-l4' },
  { apex: 70, base: 164, half: 60, teeth: 5, droop: 11, g: 'bt-l3' },
  { apex: 38, base: 118, half: 45, teeth: 4, droop: 10, g: 'bt-l2' },
  { apex: 12, base: 74, half: 30, teeth: 3, droop: 9, g: 'bt-l1' },
];
const GARLANDS = [
  { y: 92, w: 52 },
  { y: 138, w: 78 },
  { y: 186, w: 102 },
  { y: 234, w: 128 },
];
function garlandBulbs({ y, w }: { y: number; w: number }) {
  return [-0.82, -0.42, 0, 0.42, 0.82].map((t) => {
    const x = 120 + t * w;
    const t01 = (t + 1) / 2;
    const yy = y - 2 + 2 * t01 * (1 - t01) * 24;
    return [x, yy] as [number, number];
  });
}

export function TreeTemplate({ data }: { data: CardData }) {
  const meta = bgMeta(data);
  const [placed, setPlaced] = useState<Partial<Record<OrnamentId, number>>>({});
  const [selected, setSelected] = useState<OrnamentId | null>(null);
  const [opened, setOpened] = useState(false);
  const [ghost, setGhost] = useState<{ id: OrnamentId; x: number; y: number } | null>(null);
  const [justPlaced, setJustPlaced] = useState<OrnamentId | null>(null);
  const pointRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const dragInfo = useRef<{ id: OrnamentId; sx: number; sy: number; moved: boolean } | null>(null);

  const placedCount = Object.keys(placed).length;
  const lit = placedCount === ORNAMENTS.length;
  const remaining = ORNAMENTS.length - placedCount;

  const place = (id: OrnamentId, pointIdx: number) => {
    if (placed[id] !== undefined) return;
    if (Object.values(placed).includes(pointIdx)) return;
    setPlaced((p) => ({ ...p, [id]: pointIdx }));
    setSelected(null);
    setJustPlaced(id);
    window.setTimeout(() => setJustPlaced((j) => (j === id ? null : j)), 900);
  };

  const reset = () => {
    setPlaced({});
    setSelected(null);
    setOpened(false);
    setGhost(null);
  };

  const onTrayPointerDown = (id: OrnamentId) => (e: React.PointerEvent) => {
    if (placed[id] !== undefined || opened) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragInfo.current = { id, sx: e.clientX, sy: e.clientY, moved: false };
  };
  const onTrayPointerMove = (e: React.PointerEvent) => {
    const d = dragInfo.current;
    if (!d) return;
    if (Math.abs(e.clientX - d.sx) + Math.abs(e.clientY - d.sy) > 9) d.moved = true;
    if (d.moved) setGhost({ id: d.id, x: e.clientX, y: e.clientY });
  };
  const onTrayPointerUp = (e: React.PointerEvent) => {
    const d = dragInfo.current;
    dragInfo.current = null;
    setGhost(null);
    if (!d) return;
    if (!d.moved) {
      setSelected((s) => (s === d.id ? null : d.id));
      return;
    }
    // 拖拽吸附：找最近的空挂点
    let best = -1;
    let bestDist = 64;
    pointRefs.current.forEach((el, idx) => {
      if (!el || Object.values(placed).includes(idx)) return;
      const r = el.getBoundingClientRect();
      const dist = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
      if (dist < bestDist) { bestDist = dist; best = idx; }
    });
    if (best >= 0) place(d.id, best);
  };

  return (
    <div className={`stage-inner tree-stage${meta.scrim ? '' : ' tree-stage-light'}`} style={{ ['--ink' as string]: meta.ink, ['--sub' as string]: meta.sub } as React.CSSProperties}>
      <ChristmasScene bg={meta.id} />
      <Snowfall count={lit ? 48 : 22} strong={lit} />
      <p className="tree-progress" style={{ color: meta.ink }} aria-live="polite">
        {opened
          ? '圣诞快乐！'
          : lit
            ? '挂满啦，整棵树都亮了'
            : selected
              ? `已选中${ORNAMENTS.find((o) => o.id === selected)?.name}，点树上发光的挂点`
              : `把装饰挂到树上，还差 ${remaining} 件`}
      </p>

      <div className="tree-wrap">
        <svg viewBox="0 0 240 300" className="big-tree" aria-hidden="true">
          <defs>
            <linearGradient id="bt-l1" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#3f9a68" /><stop offset="1" stopColor="#27714c" />
            </linearGradient>
            <linearGradient id="bt-l2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#358a5b" /><stop offset="1" stopColor="#1f6442" />
            </linearGradient>
            <linearGradient id="bt-l3" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#2b7a50" /><stop offset="1" stopColor="#185638" />
            </linearGradient>
            <linearGradient id="bt-l4" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#226a46" /><stop offset="1" stopColor="#124c31" />
            </linearGradient>
            <linearGradient id="bt-l5" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#1b5a3b" /><stop offset="1" stopColor="#0c3a25" />
            </linearGradient>
            <linearGradient id="bt-trunk" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#7c5230" /><stop offset="0.5" stopColor="#5f3c20" /><stop offset="1" stopColor="#472c16" />
            </linearGradient>
            <clipPath id="bt-right"><rect x="120" y="0" width="120" height="300" /></clipPath>
            <clipPath id="bt-left"><rect x="0" y="0" width="120" height="300" /></clipPath>
          </defs>
          <ellipse cx="120" cy="288" rx="82" ry="9" fill="#08131f" opacity="0.3" />
          <rect x="108" y="260" width="24" height="28" rx="3" fill="url(#bt-trunk)" />
          {/* 五层锯齿枝叶：底深顶浅 */}
          {TIERS.map((t, i) => {
            const d = boughPath(120, t.apex, t.base, t.half, t.teeth, t.droop);
            const tips = boughTips(120, t.base, t.half, t.teeth, t.droop);
            return (
              <g key={i}>
                <path d={d} fill={`url(#${t.g})`} />
                {/* 右侧背光面 */}
                <path d={d} fill="#06281a" opacity="0.24" clipPath="url(#bt-right)" />
                {/* 左侧迎光面 */}
                <path d={d} fill="#ffffff" opacity="0.08" clipPath="url(#bt-left)" />
                {/* 枝条纹理：自顶点扇形展开 */}
                <g stroke="#0a3322" strokeWidth="1.4" opacity="0.22" strokeLinecap="round">
                  {tips.filter((_, k) => k % 2 === 0).map(([tx, ty], k) => (
                    <line key={k} x1="120" y1={t.apex + 10} x2={tx} y2={ty - 4} />
                  ))}
                </g>
                {/* 枝尖积雪 */}
                {i >= 1 && tips.filter((_, k) => k % 2 === 1).map(([tx, ty], k) => (
                  <ellipse key={k} cx={tx} cy={ty - 1.5} rx="3.4" ry="1.7" fill="#eef6f2" opacity="0.55" />
                ))}
              </g>
            );
          })}
          {/* 灯串：金色绞线 + 发光灯泡（未点亮时微光） */}
          <g opacity={lit ? 1 : 0.55}>
            {GARLANDS.map((g, i) => (
              <path key={i} d={`M${120 - g.w} ${g.y} Q120 ${g.y + 24} ${120 + g.w} ${g.y - 2}`} fill="none" stroke="#c6a15b" strokeWidth="1.6" strokeDasharray="1 6" strokeLinecap="round" opacity="0.8" />
            ))}
            {GARLANDS.flatMap((g, i) =>
              garlandBulbs(g).map(([x, y], k) => {
                const c = LIGHT_COLORS[(i + k) % LIGHT_COLORS.length];
                return (
                  <g key={`${i}-${k}`}>
                    <circle cx={x} cy={y} r="5.5" fill={c} opacity="0.26" />
                    <circle cx={x} cy={y} r="2.3" fill={c} />
                    <circle cx={x - 0.7} cy={y - 0.7} r="0.8" fill="#ffffff" opacity="0.8" />
                  </g>
                );
              }),
            )}
          </g>
        </svg>
        <span className={`tree-top-star${lit ? ' tree-top-star-lit' : ''}`} aria-hidden="true">
          <svg viewBox="0 0 64 64"><path d="M32 4 L39.5 24 L60 25.5 L44 38.5 L49 58 L32 47 L15 58 L20 38.5 L4 25.5 L24.5 24 Z" /></svg>
        </span>
        {lit &&
          TREE_LIGHTS.map(([x, y], i) => (
            <span
              key={i}
              className="tree-light tree-light-twinkle"
              style={{
                left: `${x}%`, top: `${y}%`,
                background: LIGHT_COLORS[i % LIGHT_COLORS.length],
                boxShadow: `0 0 12px 4px ${LIGHT_COLORS[i % LIGHT_COLORS.length]}`,
                animationDelay: `${(i % 6) * 0.28}s`,
              }}
            />
          ))}
        {POINTS.map((pt, idx) => {
          const occupant = (Object.entries(placed) as Array<[OrnamentId, number]>).find(([, v]) => v === idx)?.[0];
          return (
            <span key={idx} className="hang-slot" style={{ left: `${pt.x}%`, top: `${pt.y}%` }}>
              {occupant ? (
                <span className={`placed-ornament${justPlaced === occupant ? ' placed-pop' : ''}`}>
                  <OrnamentArt id={occupant} size={46} />
                  {justPlaced === occupant && <span className="place-sparkle" aria-hidden="true" />}
                </span>
              ) : (
                <button
                  type="button"
                  ref={(el) => { pointRefs.current[idx] = el; }}
                  className={`hang-point${selected ? ' hang-point-active' : ''}`}
                  aria-label={selected ? '挂到这里' : '装饰挂点，先选一件装饰'}
                  onClick={() => { if (selected) place(selected, idx); }}
                />
              )}
            </span>
          );
        })}

        <button
          type="button"
          className={`big-gift${lit && !opened ? ' big-gift-bounce' : ''}${opened ? ' big-gift-open' : ''}`}
          aria-label={lit ? '拆开树下的礼物' : '树下的礼物，挂满装饰后拆开'}
          onClick={() => { if (lit) setOpened(true); }}
        >
          <span className="big-gift-lid"><GiftBow className="gift-bow-svg" /></span>
          <span className="big-gift-body"><span className="gift-ribbon-v" /><span className="gift-sheen" /></span>
          {lit && !opened && <span className="big-gift-tag">拆开它</span>}
        </button>
      </div>

      {opened ? (
        <div className="tree-blessing">
          <div className="burst-stars" aria-hidden="true">
            {Array.from({ length: 14 }, (_, i) => (
              <span key={i} style={{ ['--a' as string]: `${i * 25.7}deg`, animationDelay: `${(i % 5) * 0.05}s` } as React.CSSProperties} />
            ))}
          </div>
          <div className="foil-card tree-foil">
            <p className="foil-title">Merry Christmas</p>
            <Blessing data={data} ink="#4a3520" sub="#96754a" />
          </div>
          <button type="button" className="replay-btn" style={{ color: meta.ink, borderColor: meta.sub, background: meta.scrim ? 'rgba(10,22,30,0.38)' : 'rgba(255,248,230,0.72)' }} onClick={reset}>
            重新玩一次
          </button>
        </div>
      ) : (
        <div className="ornament-tray" role="group" aria-label="装饰托盘">
          {ORNAMENTS.map((o) => {
            const done = placed[o.id] !== undefined;
            return (
              <button
                key={o.id}
                type="button"
                className={`tray-item${selected === o.id ? ' tray-selected' : ''}${done ? ' tray-done' : ''}`}
                aria-label={done ? `${o.name}已挂上` : `${o.name}，拖到树上或点选后点挂点`}
                aria-pressed={selected === o.id}
                disabled={done}
                onPointerDown={onTrayPointerDown(o.id)}
                onPointerMove={onTrayPointerMove}
                onPointerUp={onTrayPointerUp}
                onPointerCancel={() => { dragInfo.current = null; setGhost(null); }}
              >
                <OrnamentArt id={o.id} size={38} />
                <span>{done ? '已挂上' : o.name}</span>
              </button>
            );
          })}
        </div>
      )}

      {ghost && (
        <span className="drag-ghost" style={{ left: ghost.x, top: ghost.y }} aria-hidden="true">
          <OrnamentArt id={ghost.id} size={52} />
        </span>
      )}
    </div>
  );
}
