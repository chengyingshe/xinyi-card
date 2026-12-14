import { useId } from 'react';
import { boughPath, type TemplateId } from './lib';

/** 模板选择卡里的真实场景小预览：纯装饰 SVG，viewBox 152x84，与主舞台同源造型 */

function MiniPine({ x, y, s = 1, top = '#2c7a52', bottom = '#14503a', star = false }: { x: number; y: number; s?: number; top?: string; bottom?: string; star?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={boughPath(0, -14, 28, 22, 4, 4)} fill={bottom} />
      <path d={boughPath(0, -30, 2, 14, 3, 3)} fill={top} />
      <path d="M0 -30 C-4 -22 -8 -16 -12 -8 L0 -4 Z" fill="#ffffff" opacity="0.14" />
      <path d="M-14 8 Q0 14 14 8 M-18 22 Q0 29 18 22" fill="none" stroke="#f6cf7d" strokeWidth="1.2" strokeDasharray="1 4" strokeLinecap="round" opacity="0.85" />
      <rect x="-2.5" y="28" width="5" height="6" rx="1" fill="#6b4423" />
      {star && <path transform="translate(0 -34) scale(0.42)" d="M0 -14 L4 -4 L14 -3 L6 3 L9 13 L0 7 L-9 13 L-6 3 L-14 -3 L-4 -4 Z" fill="#f6cf7d" />}
    </g>
  );
}

function MiniGift({ x, y, s = 1, body = '#a92c3a', lid = '#c9404f', ribbon = '#f2cf7d' }: { x: number; y: number; s?: number; body?: string; lid?: string; ribbon?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-13" y="-8" width="26" height="20" rx="2.5" fill={body} />
      <rect x="-15" y="-13" width="30" height="7" rx="2.5" fill={lid} />
      <rect x="-2.6" y="-13" width="5.2" height="25" fill={ribbon} />
      <path d="M0 -13 C-6 -22 -14 -17 -9.5 -12.5 C-6.5 -9.5 -2 -11 0 -13 Z" fill={ribbon} stroke="#b98a44" strokeWidth="0.6" />
      <path d="M0 -13 C6 -22 14 -17 9.5 -12.5 C6.5 -9.5 2 -11 0 -13 Z" fill={ribbon} stroke="#b98a44" strokeWidth="0.6" />
      <circle cx="0" cy="-13" r="1.9" fill="#c6a15b" />
      <rect x="-13" y="-8" width="9" height="20" rx="2.5" fill="#ffffff" opacity="0.1" />
    </g>
  );
}

function TreeThumb({ u }: { u: string }) {
  return (
    <>
      <rect width="152" height="84" fill="#0d2038" />
      <rect width="152" height="84" fill={`url(#${u}-night)`} />
      <circle cx="126" cy="16" r="8" fill="#f3e9cf" opacity="0.9" />
      {[[18, 12], [42, 8], [70, 16], [96, 10], [140, 34], [12, 38]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="1.1" fill="#f7ead0" opacity="0.85" />
      ))}
      <path d="M0 70 Q40 62 80 68 T152 66 V84 H0 Z" fill="#dfe9f2" />
      <MiniPine x={76} y={44} s={1.15} star />
      <MiniPine x={24} y={62} s={0.55} top="#1c4a5e" bottom="#12303f" />
      <MiniPine x={132} y={62} s={0.6} top="#1c4a5e" bottom="#12303f" />
      <MiniGift x={104} y={68} s={0.72} />
      {[[62, 38], [86, 46], [70, 56]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="2" fill={['#e58bb0', '#8ecae6', '#f6cf7d'][i]} />
      ))}
    </>
  );
}

function GiftThumb({ u }: { u: string }) {
  return (
    <>
      <rect width="152" height="84" fill={`url(#${u}-wine)`} />
      {[[22, 14], [56, 8], [110, 12], [136, 26], [16, 40]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="1.2" fill="#e9c46a" opacity="0.8" />
      ))}
      <path d="M-4 20 Q76 40 156 18" fill="none" stroke="#c6a15b" strokeWidth="1.2" strokeDasharray="1 5" strokeLinecap="round" opacity="0.7" />
      <ellipse cx="76" cy="70" rx="44" ry="8" fill="#000000" opacity="0.25" />
      <circle cx="76" cy="48" r="30" fill={`url(#${u}-glow)`} />
      <MiniGift x={76} y={52} s={1.5} />
      <path transform="translate(38 52) scale(0.5)" d="M0 -12 C1.6 -4 4 -1.6 12 0 C4 1.6 1.6 4 0 12 C-1.6 4 -4 1.6 -12 0 C-4 -1.6 -1.6 -4 0 -12 Z" fill="#f2d492" />
      <path transform="translate(116 40) scale(0.38)" d="M0 -12 C1.6 -4 4 -1.6 12 0 C4 1.6 1.6 4 0 12 C-1.6 4 -4 1.6 -12 0 C-4 -1.6 -1.6 -4 0 -12 Z" fill="#f2d492" />
    </>
  );
}

function StarThumb({ u }: { u: string }) {
  return (
    <>
      <rect width="152" height="84" fill={`url(#${u}-star)`} />
      {[[20, 16], [46, 10], [104, 8], [134, 20], [12, 42], [142, 46]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="1.1" fill="#cfe0f4" opacity="0.8" />
      ))}
      <path d="M0 72 Q60 64 152 70 V84 H0 Z" fill="#20304f" />
      <MiniPine x={76} y={48} s={1.2} top="#245c46" bottom="#123a2c" />
      <circle cx="76" cy="12" r="12" fill={`url(#${u}-glow)`} />
      <path transform="translate(76 12) scale(0.62)" d="M0 -14 L4 -4 L14 -3 L6 3 L9 13 L0 7 L-9 13 L-6 3 L-14 -3 L-4 -4 Z" fill="#f6cf7d" />
      {[[64, 42], [88, 50], [70, 60], [84, 66]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="1.8" fill={['#f6cf7d', '#e58bb0', '#8ecae6', '#f2bd5c'][i]} opacity="0.95" />
      ))}
    </>
  );
}

function ScratchThumb({ u }: { u: string }) {
  return (
    <>
      <rect width="152" height="84" fill={`url(#${u}-scratch)`} />
      {[[18, 12], [40, 20], [120, 10], [138, 28], [64, 8]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="1.1" fill="#f7ead0" opacity="0.8" />
      ))}
      {/* 烟花放射线 */}
      <g stroke="#f6cf7d" strokeWidth="1.1" strokeLinecap="round" opacity="0.9">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
          <line key={a} x1={118 + Math.cos((a * Math.PI) / 180) * 5} y1={20 + Math.sin((a * Math.PI) / 180) * 5} x2={118 + Math.cos((a * Math.PI) / 180) * 11} y2={20 + Math.sin((a * Math.PI) / 180) * 11} />
        ))}
      </g>
      <path d="M0 84 V70 L14 70 L14 60 L30 60 L30 72 L52 72 L52 56 L70 56 L70 70 L96 70 L96 62 L118 62 L118 72 L152 72 V84 Z" fill="#171130" />
      <rect x="34" y="34" width="84" height="34" rx="5" fill={`url(#${u}-foil)`} />
      <path d="M96 34 L118 34 L118 52 Q104 48 96 34 Z" fill="#fffdf4" />
      <path d="M96 34 Q104 48 118 52" fill="none" stroke="#a87c3a" strokeWidth="1.4" />
      <rect x="44" y="44" width="40" height="3.4" rx="1.7" fill="#5b431c" opacity="0.75" />
      <rect x="44" y="52" width="28" height="3.4" rx="1.7" fill="#5b431c" opacity="0.5" />
    </>
  );
}

function PolaroidThumb({ u }: { u: string }) {
  return (
    <>
      <rect width="152" height="84" fill={`url(#${u}-polaroid)`} />
      <g transform="translate(38 26) rotate(-7)">
        <rect x="-16" y="-14" width="32" height="38" rx="2" fill="#fffdf6" />
        <rect x="-13" y="-11" width="26" height="24" fill="#a8c6d8" />
        <path d="M-13 6 Q0 0 13 5 V13 H-13 Z" fill="#eef3ec" />
        <rect x="-7" y="-18" width="14" height="5" fill="#f6cf7d" opacity="0.75" transform="rotate(-3)" />
      </g>
      <g transform="translate(76 22) rotate(3)">
        <rect x="-16" y="-14" width="32" height="38" rx="2" fill="#fffdf6" />
        <rect x="-13" y="-11" width="26" height="24" fill="#274257" />
        <path transform="translate(0 2) scale(0.34)" d="M0 -30 L12 -10 H5 L18 10 H-18 L-5 -10 H-12 Z" fill="#2c7a52" />
        <circle cx="0" cy="-8" r="1.6" fill="#f6cf7d" />
        <rect x="-7" y="-18" width="14" height="5" fill="#f6cf7d" opacity="0.75" transform="rotate(2)" />
      </g>
      <g transform="translate(114 28) rotate(7)">
        <rect x="-16" y="-14" width="32" height="38" rx="2" fill="#fffdf6" />
        <rect x="-13" y="-11" width="26" height="24" fill="#3d2560" />
        <g stroke="#f6cf7d" strokeWidth="1" strokeLinecap="round">
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <line key={a} x1={Math.cos((a * Math.PI) / 180) * 2} y1={1 + Math.sin((a * Math.PI) / 180) * 2} x2={Math.cos((a * Math.PI) / 180) * 7} y2={1 + Math.sin((a * Math.PI) / 180) * 7} />
          ))}
        </g>
        <rect x="-7" y="-18" width="14" height="5" fill="#f6cf7d" opacity="0.75" transform="rotate(4)" />
      </g>
      <rect x="30" y="60" width="92" height="20" rx="3" fill="#fffdf4" />
      <rect x="38" y="66" width="56" height="2.8" rx="1.4" fill="#8a6a42" opacity="0.7" />
      <rect x="38" y="72" width="40" height="2.8" rx="1.4" fill="#8a6a42" opacity="0.45" />
    </>
  );
}

function BirthdayThumb({ u }: { u: string }) {
  return (
    <>
      <rect width="152" height="84" fill={`url(#${u}-birthday)`} />
      {[[20, 14, '#e58bb0'], [44, 8, '#f2bd5c'], [110, 12, '#5aa9a0'], [134, 24, '#8ecae6'], [16, 40, '#f2bd5c'], [138, 48, '#e58bb0']].map(([x, y, c], i) => (
        <rect key={i} x={Number(x)} y={Number(y)} width="3.4" height="5.4" rx="1" fill={String(c)} transform={`rotate(${(i * 47) % 90} ${x} ${y})`} opacity="0.9" />
      ))}
      <g transform="translate(76 50)">
        <rect x="-26" y="-2" width="52" height="24" rx="4" fill="#fff3d6" />
        <rect x="-26" y="8" width="52" height="6" fill="#f2bd5c" />
        <rect x="-26" y="14" width="52" height="8" rx="0" fill="#c9404f" />
        <path d="M-26 -2 Q-19 5 -13 -2 Q-6 5 0 -2 Q7 5 13 -2 Q20 5 26 -2 V2 H-26 Z" fill="#fffdf6" />
        <rect x="-2" y="-16" width="4" height="14" rx="1.6" fill="#8ecae6" />
        <ellipse cx="0" cy="-20" rx="3" ry="4.6" fill="#f2a93b" />
        <ellipse cx="0" cy="-21" rx="1.4" ry="2.4" fill="#fff3d6" />
      </g>
      <path transform="translate(34 62) scale(0.4)" d="M0 -12 C1.6 -4 4 -1.6 12 0 C4 1.6 1.6 4 0 12 C-1.6 4 -4 1.6 -12 0 C-4 -1.6 -1.6 -4 0 -12 Z" fill="#fff3d6" />
      <path transform="translate(120 64) scale(0.32)" d="M0 -12 C1.6 -4 4 -1.6 12 0 C4 1.6 1.6 4 0 12 C-1.6 4 -4 1.6 -12 0 C-4 -1.6 -1.6 -4 0 -12 Z" fill="#fff3d6" />
    </>
  );
}

function SnowglobeThumb({ u }: { u: string }) {
  return (
    <>
      <rect width="152" height="84" fill={`url(#${u}-night)`} />
      <circle cx="120" cy="18" r="9" fill="#f3e9cf" opacity="0.9" />
      <path d="M0 66 Q40 56 80 64 T152 62 V84 H0 Z" fill="#e8f1f7" />
      <g transform="translate(76 40)">
        <circle cx="0" cy="0" r="27" fill="#9cc8e4" opacity="0.22" />
        <circle cx="0" cy="0" r="27" fill="none" stroke="#cfe6f4" strokeWidth="1.6" opacity="0.6" />
        <path d="M-19 -12 Q-8 -22 6 -23" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" opacity="0.55" />
        <g transform="translate(-6 6) scale(0.62)">
          <path d={boughPath(0, -22, 14, 15, 3, 3)} fill="#2c7a52" />
          <path d={boughPath(0, -32, -4, 9, 2, 2)} fill="#3f9c6e" />
          <rect x="-2" y="14" width="4" height="5" rx="1" fill="#6b4423" />
        </g>
        <g transform="translate(12 8)">
          <circle cx="0" cy="0" r="5.5" fill="#fbfdff" />
          <circle cx="0" cy="-7.5" r="3.8" fill="#fbfdff" />
          <path d="M0 -7 L3 -6 L0 -5.4 Z" fill="#f2a93b" />
        </g>
        {[[-14, -8], [-4, -16], [8, -12], [16, -2], [-18, 4], [2, -4]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="1.3" fill="#ffffff" opacity="0.9" />
        ))}
        <path d="M-24 22 L24 22 L27 32 Q0 37 -27 32 Z" fill="#6b4423" />
        <rect x="-11" y="24" width="22" height="6" rx="2" fill="#e9c46a" />
      </g>
    </>
  );
}

function WaxsealThumb({ u }: { u: string }) {
  return (
    <>
      <rect width="152" height="84" fill={`url(#${u}-wine)`} />
      <path d="M0 70 Q40 62 80 68 T152 66 V84 H0 Z" fill="#2c0a14" opacity="0.6" />
      <g transform="translate(76 44)">
        <rect x="-38" y="-22" width="76" height="46" rx="4" fill="#8c2433" />
        <rect x="-34" y="-18" width="68" height="38" rx="3" fill="none" stroke="#e9c46a" strokeWidth="1" opacity="0.7" />
        <path d="M-38 -22 L0 6 L38 -22 Z" fill="#a13040" />
        <path d="M-38 -22 L0 6 L38 -22" fill="none" stroke="#e9c46a" strokeWidth="1" opacity="0.75" />
        <circle cx="0" cy="4" r="11" fill="#a12c42" />
        <circle cx="0" cy="4" r="11" fill="none" stroke="#6b1428" strokeWidth="1.4" />
        <g stroke="#f3c9d2" strokeWidth="1" strokeLinecap="round" opacity="0.85">
          {[0, 60, 120].map((a) => (
            <line key={a} x1={Math.cos((a * Math.PI) / 180) * 5} y1={4 + Math.sin((a * Math.PI) / 180) * 5} x2={-Math.cos((a * Math.PI) / 180) * 5} y2={4 - Math.sin((a * Math.PI) / 180) * 5} />
          ))}
        </g>
        <circle cx="-3.5" cy="0.5" r="1.8" fill="#ffffff" opacity="0.3" />
      </g>
      <path transform="translate(28 20) scale(0.4)" d="M0 -12 C1.6 -4 4 -1.6 12 0 C4 1.6 1.6 4 0 12 C-1.6 4 -4 1.6 -12 0 C-4 -1.6 -1.6 -4 0 -12 Z" fill="#f6cf7d" opacity="0.9" />
      <path transform="translate(126 26) scale(0.32)" d="M0 -12 C1.6 -4 4 -1.6 12 0 C4 1.6 1.6 4 0 12 C-1.6 4 -4 1.6 -12 0 C-4 -1.6 -1.6 -4 0 -12 Z" fill="#f6cf7d" opacity="0.8" />
    </>
  );
}

function WishThumb({ u }: { u: string }) {
  return (
    <>
      <rect width="152" height="84" fill={`url(#${u}-wish)`} />
      <circle cx="126" cy="16" r="8" fill="#f3e9cf" opacity="0.9" />
      {[[54, 26, '#f6cf7d'], [96, 18, '#e58bb0']].map(([x, y, c], i) => (
        <g key={i} stroke={String(c)} strokeWidth="1.3" strokeLinecap="round" opacity="0.95">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <line key={a} x1={Number(x) + Math.cos((a * Math.PI) / 180) * 3} y1={Number(y) + Math.sin((a * Math.PI) / 180) * 3} x2={Number(x) + Math.cos((a * Math.PI) / 180) * 10} y2={Number(y) + Math.sin((a * Math.PI) / 180) * 10} />
          ))}
          <circle cx={Number(x)} cy={Number(y)} r="1.6" fill={String(c)} stroke="none" />
        </g>
      ))}
      {[30, 58, 86, 114].map((x, i) => (
        <path key={i} transform={`translate(${x} 62) scale(0.34)`} d="M12 1.6 L14.7 8.2 L21.8 8.7 L16.3 13.2 L18 20.2 L12 16.4 L6 20.2 L7.7 13.2 L2.2 8.7 L9.3 8.2 Z" fill={i < 3 ? '#f6cf7d' : '#5c5480'} />
      ))}
      <path d="M0 74 H14 V66 H26 V72 H40 V64 H54 V72 H70 V68 H84 V74 H100 V66 H114 V72 H130 V68 H152 V84 H0 Z" fill="#0d0a24" />
    </>
  );
}

function GachaThumb({ u }: { u: string }) {
  return (
    <>
      <rect width="152" height="84" fill={`url(#${u}-gacha)`} />
      <g transform="translate(76 40)">
        <circle cx="0" cy="-12" r="24" fill="#a8cfe4" opacity="0.25" />
        <circle cx="0" cy="-12" r="24" fill="none" stroke="#cfe6f4" strokeWidth="1.4" opacity="0.55" />
        {[[-10, -8, '#c9404f', '#f6cf7d'], [4, -4, '#5aa9a0', '#fff3d6'], [12, -14, '#8ecae6', '#e58bb0'], [-2, -20, '#f2bd5c', '#c98bdb']].map(([x, y, c1, c2], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${i * 40 - 60})`}>
            <circle cx="0" cy="0" r="6" fill={String(c2)} />
            <path d="M-6 0 A6 6 0 0 1 6 0 Z" fill={String(c1)} />
          </g>
        ))}
        <path d="M-17 -26 Q-8 -34 4 -35" fill="none" stroke="#ffffff" strokeWidth="2.6" strokeLinecap="round" opacity="0.5" />
        <path d="M-24 12 L24 12 L27 34 Q0 39 -27 34 Z" fill="#b03448" />
        <rect x="-20" y="10" width="40" height="4" rx="2" fill="#8c2433" />
        <circle cx="0" cy="24" r="8" fill="#b8b8b4" />
        <rect x="-1.6" y="17" width="3.2" height="14" rx="1.6" fill="#5c5c58" transform="rotate(35 0 24)" />
        <rect x="-19" y="26" width="12" height="8" rx="2" fill="#4a101e" />
      </g>
      <g transform="translate(124 66)">
        <circle cx="0" cy="0" r="7" fill="#fff3d6" />
        <path d="M-7 0 A7 7 0 0 1 7 0 Z" fill="#c9404f" />
        <circle cx="-2.4" cy="-2.8" r="1.6" fill="#ffffff" opacity="0.5" />
      </g>
    </>
  );
}

function CandlesThumb({ u }: { u: string }) {
  return (
    <>
      <rect width="152" height="84" fill={`url(#${u}-birthday)`} />
      {[[18, 12, '#e58bb0'], [130, 16, '#5aa9a0'], [40, 8, '#8ecae6'], [116, 40, '#f2bd5c']].map(([x, y, c], i) => (
        <rect key={i} x={Number(x)} y={Number(y)} width="3" height="5" rx="1" fill={String(c)} transform={`rotate(${i * 40} ${x} ${y})`} opacity="0.9" />
      ))}
      <g transform="translate(76 56)">
        <ellipse cx="0" cy="20" rx="40" ry="5" fill="#d8c9b0" opacity="0.7" />
        <rect x="-32" y="0" width="64" height="20" rx="4" fill="#f2a0b4" />
        <path d="M-32 4 Q-24 10 -16 4 Q-8 10 0 4 Q8 10 16 4 Q24 10 32 4 V0 H-32 Z" fill="#fffdf6" />
        <rect x="-22" y="-14" width="44" height="14" rx="3" fill="#fff3d6" />
        {[-16, -8, 0, 8, 16].map((x, i) => (
          <g key={i} transform={`translate(${x} -14)`}>
            <rect x="-1.4" y="-9" width="2.8" height="9" rx="1.2" fill={['#8ecae6', '#e58bb0', '#f2bd5c', '#5aa9a0', '#c98bdb'][i]} />
            {i !== 2 && <ellipse cx="0" cy="-12" rx="2" ry="3.2" fill="#f2a93b" />}
            {i !== 2 && <ellipse cx="0" cy="-12.6" rx="0.9" ry="1.6" fill="#fff3d6" />}
            {i === 2 && <path d="M0 -10 Q2 -13 0 -16" fill="none" stroke="#9a9a94" strokeWidth="1" strokeLinecap="round" opacity="0.7" />}
          </g>
        ))}
        <path d="M26 -20 Q32 -22 36 -20 M28 -14 Q34 -16 38 -14" fill="none" stroke="#8ecae6" strokeWidth="1.4" strokeLinecap="round" opacity="0.8" />
      </g>
    </>
  );
}

export function TemplateThumb({ id }: { id: TemplateId }) {
  const u = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <svg className="rail-thumb-svg" viewBox="0 0 152 84" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={`${u}-night`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0b1e3a" stopOpacity="0.9" /><stop offset="1" stopColor="#1d4a5e" stopOpacity="0.65" />
        </linearGradient>
        <radialGradient id={`${u}-wine`} cx="0.5" cy="0.35" r="0.95">
          <stop offset="0" stopColor="#7d2434" /><stop offset="1" stopColor="#3d0e1b" />
        </radialGradient>
        <linearGradient id={`${u}-star`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#101a38" /><stop offset="1" stopColor="#2c4470" />
        </linearGradient>
        <linearGradient id={`${u}-scratch`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#171233" /><stop offset="1" stopColor="#3d2560" />
        </linearGradient>
        <linearGradient id={`${u}-polaroid`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e9dcc3" /><stop offset="1" stopColor="#d8c19a" />
        </linearGradient>
        <linearGradient id={`${u}-birthday`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fdf0d8" /><stop offset="1" stopColor="#f6cf9e" />
        </linearGradient>
        <linearGradient id={`${u}-foil`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e5c888" /><stop offset="0.5" stopColor="#c49a52" /><stop offset="1" stopColor="#e9c46a" />
        </linearGradient>
        <radialGradient id={`${u}-glow`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#f6cf7d" stopOpacity="0.5" /><stop offset="1" stopColor="#f6cf7d" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${u}-wish`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#141033" /><stop offset="1" stopColor="#3d2560" />
        </linearGradient>
        <linearGradient id={`${u}-gacha`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0e2233" /><stop offset="1" stopColor="#1d4a5e" />
        </linearGradient>
      </defs>
      {id === 'tree' && <TreeThumb u={u} />}
      {id === 'snowglobe' && <SnowglobeThumb u={u} />}
      {id === 'waxseal' && <WaxsealThumb u={u} />}
      {id === 'gift' && <GiftThumb u={u} />}
      {id === 'star' && <StarThumb u={u} />}
      {id === 'wish' && <WishThumb u={u} />}
      {id === 'scratch' && <ScratchThumb u={u} />}
      {id === 'gacha' && <GachaThumb u={u} />}
      {id === 'polaroid' && <PolaroidThumb u={u} />}
      {id === 'candles' && <CandlesThumb u={u} />}
      {id === 'birthday' && <BirthdayThumb u={u} />}
    </svg>
  );
}
