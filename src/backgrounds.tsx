import type { BgId } from './lib';

/* 分层 SVG 圣诞场景背景：无外部图片，viewBox 400x520，slice 铺满舞台 */

function Pine({ x, y, s = 1, color }: { x: number; y: number; s?: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={color}>
      <path d="M0 -56 C-6 -44 -12 -32 -18 -22 H-8 C-14 -10 -22 2 -27 12 H-14 C-20 22 -27 31 -32 40 H32 C27 31 20 22 14 12 H27 C22 2 14 -10 8 -22 H18 C12 -32 6 -44 0 -56 Z" />
      <path d="M0 -48 L0 38 M-12 -25 L0 -18 L12 -25 M-18 4 L0 12 L18 4 M-24 28 L0 36 L24 28" fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="2" strokeLinecap="round" />
      <rect x="-4" y="38" width="8" height="12" rx="2" />
    </g>
  );
}

function Flake({ x, y, s = 1, color, opacity = 0.9 }: { x: number; y: number; s?: number; color: string; opacity?: number }) {
  const arms = [0, 60, 120, 180, 240, 300];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={color} strokeWidth="2.4" strokeLinecap="round" opacity={opacity}>
      {arms.map((a) => (
        <g key={a} transform={`rotate(${a})`}>
          <line x1="0" y1="0" x2="0" y2="-16" />
          <path d="M0 -10 L-5 -15 M0 -10 L5 -15" fill="none" />
        </g>
      ))}
      <circle r="2.2" fill={color} stroke="none" />
    </g>
  );
}

function Sparkle({ x, y, s = 1, color }: { x: number; y: number; s?: number; color: string }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${s})`}
      d="M0 -12 C1.6 -4 4 -1.6 12 0 C4 1.6 1.6 4 0 12 C-1.6 4 -4 1.6 -12 0 C-4 -1.6 -1.6 -4 0 -12 Z"
      fill={color}
    />
  );
}

function Holly({ x, y, s = 1, flip = false }: { x: number; y: number; s?: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <path d="M0 0 Q26 -20 44 -8 Q28 10 4 8 Z" fill="#2e6b46" />
      <path d="M2 4 Q-16 24 -34 18 Q-24 -2 -2 -2 Z" fill="#358052" />
      <circle cx="2" cy="6" r="6" fill="#b3313f" />
      <circle cx="13" cy="12" r="5" fill="#c9404f" />
      <circle cx="-6" cy="15" r="5" fill="#a92c3a" />
    </g>
  );
}

function CandyCane({ x, y, s = 1, rotate = 0 }: { x: number; y: number; s?: number; rotate?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${s})`}>
      <path d="M0 44 V-16 a13 13 0 0 1 26 0 v6" fill="none" stroke="#fff8ee" strokeWidth="11" strokeLinecap="round" />
      <path d="M0 44 V-16 a13 13 0 0 1 26 0 v6" fill="none" stroke="#c9404f" strokeWidth="11" strokeDasharray="7 11" strokeLinecap="round" />
    </g>
  );
}

const STARS: Array<[number, number, number]> = [
  [36, 52, 2], [92, 30, 1.6], [150, 70, 2.2], [220, 38, 1.5], [286, 66, 2], [348, 36, 1.7],
  [64, 128, 1.5], [330, 132, 1.8], [188, 112, 1.4], [262, 150, 1.3], [118, 168, 1.2], [372, 196, 1.4],
];

function Cabin() {
  return (
    <>
      <defs>
        <linearGradient id="bg-cabin-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0b1e3a" /><stop offset="0.58" stopColor="#173a5e" /><stop offset="1" stopColor="#2a5a74" />
        </linearGradient>
        <radialGradient id="bg-cabin-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#f6cf7d" stopOpacity="0.55" /><stop offset="1" stopColor="#f6cf7d" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="bg-cabin-halo" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#f3e9cf" stopOpacity="0.4" /><stop offset="1" stopColor="#f3e9cf" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="520" fill="url(#bg-cabin-sky)" />
      {STARS.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#f7ead0" opacity="0.9" />)}
      <circle cx="326" cy="84" r="56" fill="url(#bg-cabin-halo)" />
      <circle cx="326" cy="84" r="27" fill="#f3e9cf" />
      <circle cx="314" cy="76" r="24" fill="#12294a" opacity="0.28" />
      {/* 远景松林脊线：大气透视 */}
      <path d="M0 340 Q90 308 190 330 T400 316 V520 H0 Z" fill="#1d3d5c" opacity="0.6" />
      <Pine x={140} y={344} s={0.62} color="#274b66" />
      <Pine x={250} y={340} s={0.55} color="#274b66" />
      <Pine x={300} y={348} s={0.5} color="#2a5069" />
      <path d="M0 352 Q110 300 220 338 T400 322 V520 H0 Z" fill="#c9dcea" />
      <Pine x={38} y={352} s={1.15} color="#10283f" />
      <Pine x={84} y={368} s={0.85} color="#14324e" />
      <Pine x={356} y={356} s={1.2} color="#10283f" />
      <Pine x={316} y={374} s={0.8} color="#14324e" />
      <circle cx="200" cy="402" r="105" fill="url(#bg-cabin-glow)" />
      <g>
        <rect x="152" y="392" width="96" height="66" rx="4" fill="#5b3a24" />
        <path d="M140 396 L200 352 L260 396 Z" fill="#3f2817" />
        <path d="M140 396 L200 352 L260 396 L248 396 L200 362 L152 396 Z" fill="#eef4f8" />
        <rect x="222" y="362" width="13" height="24" fill="#4a2f1c" />
        <path d="M228 352 q-8 -12 2 -20 q10 -8 3 -20" fill="none" stroke="#dbe7ef" strokeWidth="5" strokeLinecap="round" opacity="0.75" />
        <rect x="166" y="410" width="22" height="22" rx="3" fill="#f6cf7d" />
        <rect x="212" y="410" width="22" height="22" rx="3" fill="#f2bd5c" />
        <path d="M177 410v22M166 421h22M223 410v22M212 421h22" stroke="#5b3a24" strokeWidth="2.4" />
        <rect x="192" y="424" width="17" height="34" rx="3" fill="#3f2817" />
        <circle cx="204" cy="442" r="2.4" fill="#f6cf7d" />
      </g>
      <path d="M0 452 Q130 416 250 446 T400 440 V520 H0 Z" fill="#e8f1f7" />
      {/* 窗光洒在雪面 */}
      <ellipse cx="177" cy="456" rx="36" ry="11" fill="#f6cf7d" opacity="0.2" />
      <ellipse cx="223" cy="458" rx="36" ry="11" fill="#f2bd5c" opacity="0.18" />
      <ellipse cx="200" cy="464" rx="60" ry="14" fill="#f6cf7d" opacity="0.1" />
      <path d="M0 492 Q160 462 400 486 V520 H0 Z" fill="#f6fafc" />
    </>
  );
}

function Wine() {
  return (
    <>
      <defs>
        <radialGradient id="bg-wine" cx="0.5" cy="0.34" r="0.95">
          <stop offset="0" stopColor="#7d2434" /><stop offset="0.55" stopColor="#5c1626" /><stop offset="1" stopColor="#3d0e1b" />
        </radialGradient>
        <radialGradient id="bg-wine-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#e9c46a" stopOpacity="0.16" /><stop offset="1" stopColor="#e9c46a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="bg-wine-vig" cx="0.5" cy="0.42" r="0.85">
          <stop offset="0.62" stopColor="#1c050d" stopOpacity="0" /><stop offset="1" stopColor="#1c050d" stopOpacity="0.4" />
        </radialGradient>
      </defs>
      <rect width="400" height="520" fill="url(#bg-wine)" />
      <circle cx="200" cy="220" r="200" fill="url(#bg-wine-glow)" />
      {STARS.map(([x, y, r], i) => <circle key={i} cx={x} cy={y + 30} r={r} fill="#e9c46a" opacity="0.85" />)}
      <Sparkle x={66} y={110} s={1.1} color="#e9c46a" />
      <Sparkle x={332} y={88} s={1.4} color="#f2d492" />
      <Sparkle x={356} y={230} s={0.9} color="#e9c46a" />
      <Sparkle x={44} y={262} s={0.8} color="#f2d492" />
      <Sparkle x={200} y={64} s={0.9} color="#f6e2ae" />
      <path d="M-10 150 Q200 226 410 140" fill="none" stroke="#c6a15b" strokeWidth="2" strokeDasharray="1 9" strokeLinecap="round" opacity="0.8" />
      <path d="M-10 196 Q200 268 410 188" fill="none" stroke="#c6a15b" strokeWidth="2" strokeDasharray="1 9" strokeLinecap="round" opacity="0.5" />
      <Holly x={42} y={44} s={1.05} />
      <Holly x={358} y={44} s={1.05} flip />
      {/* 底部双层松林剪影 + 雪丘 */}
      <Pine x={60} y={462} s={0.85} color="#4a1420" />
      <Pine x={130} y={470} s={0.6} color="#4a1420" />
      <Pine x={270} y={468} s={0.65} color="#4a1420" />
      <Pine x={340} y={460} s={0.9} color="#4a1420" />
      <path d="M0 478 Q120 452 240 474 T400 468 V520 H0 Z" fill="#38101c" />
      <Pine x={36} y={492} s={1.05} color="#26080f" />
      <Pine x={368} y={494} s={1.1} color="#26080f" />
      <Holly x={40} y={476} s={0.95} />
      <Holly x={360} y={476} s={0.95} flip />
      <path d="M0 470 Q200 430 400 466 V520 H0 Z" fill="#2c0a14" opacity="0.55" />
      <rect width="400" height="520" fill="url(#bg-wine-vig)" />
    </>
  );
}

function Vintage() {
  return (
    <>
      <defs>
        <linearGradient id="bg-vintage" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a8c6d8" /><stop offset="0.6" stopColor="#c3d9e6" /><stop offset="1" stopColor="#dcebf2" />
        </linearGradient>
        <radialGradient id="bg-vintage-halo" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fffdf4" stopOpacity="0.55" /><stop offset="1" stopColor="#fffdf4" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="520" fill="url(#bg-vintage)" />
      <circle cx="322" cy="88" r="62" fill="url(#bg-vintage-halo)" />
      <circle cx="322" cy="88" r="34" fill="#f6efdd" opacity="0.95" />
      <Flake x={62} y={86} s={1.5} color="#fdfaf0" />
      <Flake x={150} y={150} s={1.05} color="#fdfaf0" opacity={0.85} />
      <Flake x={348} y={196} s={1.25} color="#fdfaf0" opacity={0.9} />
      <Flake x={52} y={246} s={0.95} color="#fdfaf0" opacity={0.8} />
      <Flake x={250} y={72} s={0.8} color="#fdfaf0" opacity={0.85} />
      <Flake x={300} y={300} s={0.75} color="#ffffff" opacity={0.7} />
      {/* 远脊 + 远松 */}
      <path d="M0 372 Q100 340 210 362 T400 348 V520 H0 Z" fill="#b7cfdd" opacity="0.65" />
      <Pine x={150} y={378} s={0.6} color="#8fb0c4" />
      <Pine x={240} y={374} s={0.52} color="#8fb0c4" />
      <path d="M0 380 Q120 332 240 366 T400 352 V520 H0 Z" fill="#eef3ec" />
      <Pine x={52} y={392} s={1.1} color="#5d84a0" />
      <Pine x={104} y={410} s={0.8} color="#7398b0" />
      <Pine x={348} y={394} s={1.15} color="#5d84a0" />
      <Pine x={300} y={414} s={0.75} color="#7398b0" />
      <path d="M0 452 Q150 418 400 448 V520 H0 Z" fill="#faf7ec" />
      <ellipse cx="120" cy="456" rx="70" ry="8" fill="#c9dcea" opacity="0.4" />
      <ellipse cx="310" cy="462" rx="64" ry="7" fill="#c9dcea" opacity="0.35" />
      <path d="M0 492 Q180 466 400 488 V520 H0 Z" fill="#fffdf4" />
    </>
  );
}

function Pink() {
  return (
    <>
      <defs>
        <linearGradient id="bg-pink" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f9dfe8" /><stop offset="0.55" stopColor="#f6cddc" /><stop offset="1" stopColor="#f2b9cf" />
        </linearGradient>
        <radialGradient id="bg-pink-bokeh" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.5" /><stop offset="0.7" stopColor="#ffffff" stopOpacity="0.22" /><stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="520" fill="url(#bg-pink)" />
      <circle cx="70" cy="96" r="52" fill="url(#bg-pink-bokeh)" />
      <circle cx="340" cy="150" r="68" fill="url(#bg-pink-bokeh)" />
      <circle cx="200" cy="60" r="36" fill="url(#bg-pink-bokeh)" />
      <Sparkle x={84} y={150} s={1.1} color="#e58bb0" />
      <Sparkle x={322} y={84} s={1.3} color="#d96f9c" />
      <Sparkle x={356} y={262} s={0.9} color="#e58bb0" />
      <Sparkle x={46} y={300} s={0.8} color="#d96f9c" />
      <Flake x={160} y={104} s={0.9} color="#ffffff" />
      <Flake x={262} y={176} s={0.75} color="#ffffff" opacity={0.9} />
      <Flake x={96} y={226} s={0.65} color="#ffffff" opacity={0.85} />
      <Pine x={150} y={398} s={0.6} color="#e3aec6" />
      <Pine x={250} y={394} s={0.55} color="#e3aec6" />
      <path d="M0 396 Q130 352 260 386 T400 376 V520 H0 Z" fill="#fdf3f6" />
      <Pine x={50} y={404} s={1.05} color="#c97b9c" />
      <Pine x={352} y={406} s={1.1} color="#c97b9c" />
      <Pine x={306} y={426} s={0.72} color="#d99ab6" />
      <CandyCane x={96} y={438} s={0.85} rotate={-10} />
      <CandyCane x={292} y={446} s={0.75} rotate={12} />
      <path d="M0 470 Q170 440 400 464 V520 H0 Z" fill="#ffffff" />
      <ellipse cx="110" cy="474" rx="66" ry="7" fill="#e8a8c2" opacity="0.3" />
      <ellipse cx="300" cy="480" rx="60" ry="6" fill="#e8a8c2" opacity="0.26" />
    </>
  );
}

function Ginger() {
  return (
    <>
      <defs>
        <linearGradient id="bg-ginger" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f3dfc2" /><stop offset="0.6" stopColor="#eed3ac" /><stop offset="1" stopColor="#e6c491" />
        </linearGradient>
        <radialGradient id="bg-ginger-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#f6cf7d" stopOpacity="0.5" /><stop offset="1" stopColor="#f6cf7d" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="520" fill="url(#bg-ginger)" />
      {STARS.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r + 0.6} fill="#fff8ee" opacity="0.9" />)}
      <Sparkle x={70} y={120} s={1} color="#c98a4b" />
      <Sparkle x={336} y={104} s={1.2} color="#b97a3e" />
      <path d="M0 396 Q110 366 220 388 T400 378 V520 H0 Z" fill="#e0b988" opacity="0.5" />
      <path d="M0 404 Q140 364 400 398 V520 H0 Z" fill="#f8ecd6" />
      <circle cx="200" cy="430" r="120" fill="url(#bg-ginger-glow)" />
      <g>
        <rect x="128" y="356" width="144" height="104" rx="8" fill="#9a5a2e" />
        <path d="M112 362 L200 292 L288 362 Z" fill="#7c4522" />
        <path d="M112 362 L200 292 L288 362 L272 362 L200 306 L128 362 Z" fill="#fff8ee" />
        <path d="M128 380 q12 12 24 0 q12 12 24 0 q12 12 24 0 q12 12 24 0 q12 12 24 0 q12 12 24 0" fill="none" stroke="#fff8ee" strokeWidth="5" strokeLinecap="round" />
        <rect x="146" y="398" width="30" height="30" rx="14" fill="#f6cf7d" stroke="#fff8ee" strokeWidth="4" />
        <rect x="224" y="398" width="30" height="30" rx="14" fill="#f6cf7d" stroke="#fff8ee" strokeWidth="4" />
        <rect x="186" y="402" width="28" height="58" rx="13" fill="#6e3d1e" stroke="#fff8ee" strokeWidth="4" />
        <circle cx="200" cy="338" r="13" fill="#c9404f" stroke="#fff8ee" strokeWidth="4" />
        <circle cx="152" cy="352" r="7" fill="#7fb069" />
        <circle cx="248" cy="352" r="7" fill="#e58bb0" />
        <path d="M128 366 L200 308 L272 366" fill="none" stroke="#ffffff" strokeWidth="2" opacity="0.5" />
      </g>
      <ellipse cx="161" cy="462" rx="30" ry="9" fill="#f6cf7d" opacity="0.3" />
      <ellipse cx="239" cy="462" rx="30" ry="9" fill="#f6cf7d" opacity="0.3" />
      <CandyCane x={74} y={420} s={1.05} rotate={-8} />
      <CandyCane x={312} y={426} s={0.95} rotate={10} />
      <Pine x={44} y={428} s={0.9} color="#7c5a36" />
      <Pine x={362} y={430} s={0.95} color="#7c5a36" />
      <path d="M0 478 Q180 452 400 474 V520 H0 Z" fill="#fff6e6" />
      {[[90, 492], [140, 500], [200, 494], [260, 502], [310, 492]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="3.2" fill={i % 2 ? '#c9404f' : '#7fb069'} opacity="0.7" />
      ))}
    </>
  );
}

function Minimal() {
  const line = '#b9975b';
  return (
    <>
      <defs>
        <radialGradient id="bg-min-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#e9c46a" stopOpacity="0.16" /><stop offset="1" stopColor="#e9c46a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="520" fill="#faf6ec" />
      <circle cx="200" cy="252" r="190" fill="url(#bg-min-glow)" />
      <circle cx="200" cy="248" r="168" fill="none" stroke={line} strokeWidth="1" opacity="0.35" />
      <circle cx="200" cy="248" r="138" fill="none" stroke={line} strokeWidth="1" opacity="0.22" />
      {/* 压纹偏移阴影 */}
      <g fill="none" stroke="#d8c9a8" strokeWidth="2" strokeLinejoin="round" opacity="0.55" transform="translate(1.6 2.2)">
        <path d="M200 118 L248 206 H222 L266 286 H234 L282 372 H118 L166 286 H134 L178 206 H152 Z" />
      </g>
      <g fill="none" stroke={line} strokeWidth="2" strokeLinejoin="round" opacity="0.85">
        <path d="M200 118 L248 206 H222 L266 286 H234 L282 372 H118 L166 286 H134 L178 206 H152 Z" />
        <line x1="200" y1="372" x2="200" y2="402" />
        <line x1="168" y1="402" x2="232" y2="402" />
      </g>
      <path transform="translate(200 96)" d="M0 -20 L5 -6 L20 -5 L8 4 L12 19 L0 10 L-12 19 L-8 4 L-20 -5 L-5 -6 Z" fill="none" stroke={line} strokeWidth="2" strokeLinejoin="round" />
      {[[118, 140], [282, 140], [96, 300], [304, 300], [140, 420], [262, 420]].map(([x, y], i) => (
        <Sparkle key={i} x={x} y={y} s={0.62} color={line} />
      ))}
      {STARS.slice(0, 7).map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.8" fill={line} opacity="0.6" />)}
      <ellipse cx="200" cy="404" rx="52" ry="6" fill="#e5d9bd" opacity="0.55" />
      <line x1="60" y1="452" x2="340" y2="452" stroke={line} strokeWidth="1" opacity="0.4" />
    </>
  );
}

export function ChristmasScene({ bg }: { bg: BgId }) {
  return (
    <svg className="scene-svg" data-bg={bg} viewBox="0 0 400 520" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {bg === 'cabin' && <Cabin />}
      {bg === 'wine' && <Wine />}
      {bg === 'vintage' && <Vintage />}
      {bg === 'pink' && <Pink />}
      {bg === 'ginger' && <Ginger />}
      {bg === 'minimal' && <Minimal />}
    </svg>
  );
}

/** 背景选择器小预览：复用同一场景缩放 */
export function BgThumb({ bg }: { bg: BgId }) {
  return (
    <span className="bg-thumb" aria-hidden="true">
      <ChristmasScene bg={bg} />
    </span>
  );
}
