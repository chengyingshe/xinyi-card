import { useRef, useState } from 'react';
import type { CardData } from './lib';
import { ChristmasScene } from './backgrounds';
import { Blessing, Snowfall, bgMeta } from './templates';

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
  const s = { width: size, height: size };
  if (id === 'ball')
    return (
      <svg viewBox="0 0 48 48" style={s} aria-hidden="true">
        <line x1="24" y1="2" x2="24" y2="10" stroke="#c6a15b" strokeWidth="2" />
        <rect x="19" y="9" width="10" height="6" rx="2" fill="#c6a15b" />
        <circle cx="24" cy="29" r="15" fill="#c9404f" />
        <path d="M10 24 Q24 32 38 24" fill="none" stroke="#f6cf7d" strokeWidth="3" />
        <ellipse cx="18" cy="22" rx="4" ry="6" fill="#ffffff" opacity="0.45" transform="rotate(-24 18 22)" />
      </svg>
    );
  if (id === 'star')
    return (
      <svg viewBox="0 0 48 48" style={s} aria-hidden="true">
        <line x1="24" y1="1" x2="24" y2="8" stroke="#c6a15b" strokeWidth="2" />
        <path d="M24 7 L29.5 20 L43 21.5 L33 30.5 L36.5 44 L24 36.5 L11.5 44 L15 30.5 L5 21.5 L18.5 20 Z" fill="#e9c46a" stroke="#c6a15b" strokeWidth="1.6" strokeLinejoin="round" />
        <circle cx="24" cy="26" r="3.4" fill="#fff3d6" />
      </svg>
    );
  if (id === 'candy')
    return (
      <svg viewBox="0 0 48 48" style={s} aria-hidden="true">
        <path d="M17 44 V16 a9 9 0 0 1 18 0 v4" fill="none" stroke="#fff8ee" strokeWidth="9" strokeLinecap="round" />
        <path d="M17 44 V16 a9 9 0 0 1 18 0 v4" fill="none" stroke="#c9404f" strokeWidth="9" strokeDasharray="5.5 8.5" strokeLinecap="round" />
      </svg>
    );
  if (id === 'bell')
    return (
      <svg viewBox="0 0 48 48" style={s} aria-hidden="true">
        <circle cx="24" cy="8" r="4" fill="none" stroke="#c6a15b" strokeWidth="2.6" />
        <path d="M24 12 C15 12 12 20 12 28 L10 36 H38 L36 28 C36 20 33 12 24 12 Z" fill="#e9c46a" />
        <path d="M13 31 Q24 36 35 31" fill="none" stroke="#c6a15b" strokeWidth="2.6" />
        <circle cx="24" cy="41" r="4.4" fill="#c9404f" />
        <ellipse cx="18" cy="22" rx="3" ry="6" fill="#ffffff" opacity="0.5" transform="rotate(-18 18 22)" />
      </svg>
    );
  return (
    <svg viewBox="0 0 48 48" style={s} aria-hidden="true">
      <rect x="9" y="20" width="30" height="22" rx="3" fill="#2e6b8f" />
      <rect x="7" y="14" width="34" height="9" rx="3" fill="#3a84ad" />
      <rect x="21.5" y="14" width="5" height="28" fill="#f6cf7d" />
      <path d="M24 14 C16 6 10 12 15 15 C19 17 24 14 24 14 C24 14 29 17 33 15 C38 12 32 6 24 14Z" fill="#f6cf7d" />
    </svg>
  );
}

const TREE_LIGHTS = [
  [44, 22], [56, 26], [38, 42], [52, 46], [66, 44], [32, 64], [46, 66], [60, 64], [72, 66], [40, 82], [56, 84], [68, 82],
] as const;
const LIGHT_COLORS = ['#f6cf7d', '#e58bb0', '#8ecae6', '#f2bd5c'];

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
    <div className="stage-inner tree-stage" style={{ ['--ink' as string]: meta.ink, ['--sub' as string]: meta.sub } as React.CSSProperties}>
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
          <path d="M120 30 L168 116 H144 L186 190 H158 L202 268 H38 L82 190 H54 L96 116 H72 Z" fill="#175c36" />
          <path d="M120 30 L168 116 H144 L186 190 H158 L202 268 H120 Z" fill="#14532d" opacity="0.6" />
          <path d="M74 128 Q120 158 166 126 M60 200 Q120 234 180 198" fill="none" stroke="#c6a15b" strokeWidth="2.6" strokeDasharray="1 8" strokeLinecap="round" opacity={lit ? 1 : 0.45} />
          <rect x="110" y="268" width="20" height="24" fill="#6b4423" />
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
          <span className="big-gift-lid"><span className="gift-bow" /></span>
          <span className="big-gift-body"><span className="gift-ribbon-v" /></span>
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
