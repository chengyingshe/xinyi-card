export type TemplateId =
  | 'tree' | 'snowglobe' | 'waxseal' | 'gift'
  | 'wish' | 'scratch' | 'gacha' | 'polaroid' | 'candles' | 'birthday';
export type BgId = 'cabin' | 'wine' | 'vintage' | 'pink' | 'ginger' | 'minimal';

export interface CardData {
  t: TemplateId;
  to: string;
  msg: string;
  from: string;
  date?: string;
  bg?: BgId;
  photo?: string;
  photos?: string[];
  wrap?: string;
  age?: number;
  giftShape?: string;
}

export interface TemplateMeta {
  id: TemplateId;
  name: string;
  festival: string;
  hint: string;
  christmas: boolean;
}

export const TEMPLATES: TemplateMeta[] = [
  { id: 'tree', name: '挂礼物拆礼物', festival: '圣诞', hint: '亲手装饰圣诞树，再拆开树下礼物', christmas: true },
  { id: 'snowglobe', name: '雪球摇一摇', festival: '圣诞', hint: '摇一摇雪球，让雪花漫天飞舞', christmas: true },
  { id: 'waxseal', name: '火漆信封', festival: '圣诞', hint: '划开封蜡，抽出一封手写信', christmas: true },
  { id: 'gift', name: '拆礼物', festival: '圣诞', hint: '点开礼物盒，飘雪里翻开祝福', christmas: true },
  { id: 'wish', name: '烟花许愿', festival: '元旦', hint: '点放烟花，集满五颗许愿星', christmas: false },
  { id: 'scratch', name: '烟花刮刮乐', festival: '元旦', hint: '刮开涂层，烟花里揭晓祝福', christmas: false },
  { id: 'gacha', name: '时光扭蛋', festival: '跨年', hint: '转动旋钮，扭出一颗时光胶囊', christmas: false },
  { id: 'polaroid', name: '拍立得长信', festival: '跨年', hint: '照片墙下，慢慢翻一封长信', christmas: false },
  { id: 'candles', name: '吹蜡烛', festival: '生日', hint: '划起一阵风，吹灭生日蜡烛', christmas: false },
  { id: 'birthday', name: '3D 翻卡', festival: '生日', hint: '拖动旋转，点开弹出派对', christmas: false },
];

export interface BgMeta {
  id: BgId;
  name: string;
  /** 文字主色 token */
  ink: string;
  /** 次级文字色 */
  sub: string;
  /** 是否需要柔和衬底保证可读 */
  scrim: boolean;
}

export const BACKGROUNDS: BgMeta[] = [
  { id: 'cabin', name: '雪夜小屋', ink: '#fdf6e3', sub: '#cfe0ea', scrim: true },
  { id: 'wine', name: '红金圣诞夜', ink: '#fbeed3', sub: '#ecc9a3', scrim: true },
  { id: 'vintage', name: '复古蓝雪', ink: '#274b63', sub: '#4a718c', scrim: false },
  { id: 'pink', name: '粉色梦幻', ink: '#7a2e4a', sub: '#a85a76', scrim: false },
  { id: 'ginger', name: '姜饼暖屋', ink: '#5b3418', sub: '#8a5a33', scrim: false },
  { id: 'minimal', name: '白金极简', ink: '#4a3f28', sub: '#8a7a52', scrim: false },
];

export const LIMITS = { to: 12, msg: 120, from: 12 } as const;

const TEMPLATE_IDS = new Set<string>([...TEMPLATES.map((t) => t.id), 'star']);
const BG_IDS = new Set<string>(BACKGROUNDS.map((b) => b.id));

export function encodeCard(data: CardData): string {
  const json = JSON.stringify(data);
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  bytes.forEach((b) => {
    bin += String.fromCharCode(b);
  });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeCard(code: string): CardData | null {
  try {
    const b64 = code.replace(/-/g, '+').replace(/_/g, '/');
    const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
    const bin = atob(padded);
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    const parsed = JSON.parse(new TextDecoder().decode(bytes)) as Partial<CardData>;
    if (!parsed || typeof parsed !== 'object') return null;
    if (!parsed.t || !TEMPLATE_IDS.has(parsed.t)) return null;
    const str = (v: unknown, max: number) =>
      typeof v === 'string' ? v.slice(0, max) : '';
    const data: CardData = {
      t: parsed.t as TemplateId,
      to: str(parsed.to, LIMITS.to),
      msg: str(parsed.msg, LIMITS.msg),
      from: str(parsed.from, LIMITS.from),
    };
    if (typeof parsed.date === 'string' && parsed.date) data.date = parsed.date.slice(0, 20);
    if (parsed.bg && BG_IDS.has(parsed.bg)) data.bg = parsed.bg as BgId;
    if (typeof parsed.photo === 'string' && parsed.photo.length <= 500) {
      try {
        const photo = new URL(parsed.photo);
        if (photo.protocol === 'https:') data.photo = photo.toString();
      } catch { /* ignore malformed photo URLs */ }
    }
    if (Array.isArray(parsed.photos)) {
      const photos = parsed.photos.filter((v): v is string => typeof v === 'string' && v.length <= 500).map((v) => { try { const u=new URL(v); return u.protocol==='https:' ? u.toString() : ''; } catch { return ''; } }).filter(Boolean).slice(0,3);
      if (photos.length) data.photos = photos;
    } else if (data.photo) data.photos = [data.photo];
    if (parsed.t === 'gift' && typeof parsed.wrap === 'string' && ['redgold','forestgold','pinkdream','midnight','kraft'].includes(parsed.wrap)) data.wrap = parsed.wrap;
    if (parsed.t === 'gift' && typeof parsed.giftShape === 'string' && ['classic','round','tall','heart'].includes(parsed.giftShape)) data.giftShape = parsed.giftShape;
    if (parsed.t === 'candles' && typeof parsed.age === 'number' && parsed.age >= 1 && parsed.age <= 99) data.age = Math.floor(parsed.age);
    return data;
  } catch {
    return null;
  }
}

export type Relation = '朋友' | '家人' | '恋人' | '同事';
export const RELATIONS: Relation[] = ['朋友', '家人', '恋人', '同事'];

type Pool = Record<Relation, string[]>;

export const BLESSINGS: Record<'christmas' | 'newyear' | 'birthday', Pool> = {
  christmas: {
    朋友: [
      '圣诞快乐！愿你的冬天有热可可、有雪、也有我这个随时能约出来的朋友。',
      '把祝福挂在圣诞树最高的那颗星星上，愿你一抬头就能看见好运。',
      '雪落下来的时候，愿所有烦恼都被盖住，只剩下热乎乎的好心情。',
      '圣诞快乐，愿你收到的礼物都合心意，想见的人都在身边。',
    ],
    家人: [
      '圣诞快乐！天冷了记得添衣，愿家里一直灯火温暖、饭菜飘香。',
      '愿这个冬天，平安健康常伴左右，我们一家人整整齐齐就是最好的礼物。',
      '雪再大也挡不住回家的路，圣诞快乐，愿您身体硬朗、笑口常开。',
    ],
    恋人: [
      '圣诞快乐。今年的雪和你一起看，明年的路也想和你一起走。',
      '圣诞老人把礼物放在袜子里，我把心意放在这张卡里，记得查收。',
      '愿我们的冬天有拥抱取暖，有热饮分享，有说不完的小话。',
      '星星都亮了，我的愿望很简单：每个圣诞，身边都是你。',
    ],
    同事: [
      '圣诞快乐！感谢这一年的并肩作战，愿新的一年项目顺利、准时下班。',
      '愿你的圣诞有假期、有美食，回来时灵感满满、好运连连。',
      '圣诞快乐，祝工作顺心、生活有光，我们明年继续一起冲。',
    ],
  },
  newyear: {
    朋友: [
      '新年快乐！愿新的一年，我们都有新的故事、新的热爱和说走就走的勇气。',
      '跨过这一年，愿你的好运像烟花一样，噼里啪啦接二连三。',
      '新的一年，愿你钱包鼓鼓、头发浓密、烦恼清零。',
      '愿 2027 年的你，比今年更自由、更快乐、更接近想成为的样子。',
    ],
    家人: [
      '新年快乐！愿爸妈身体健康、笑口常开，家里年年有余、岁岁平安。',
      '新的一年，愿我们一家人平平安安，日子越过越红火。',
      '跨年啦，愿您吃好睡好心情好，福气一年比一年多。',
    ],
    恋人: [
      '新年快乐。去年有你，今年有你，以后的每一年都想有你。',
      '倒数的时候我许了个愿：和你一起，把平凡日子过成纪念日。',
      '愿新的一年，我们一起看烟花、吃火锅，把小日子过得热气腾腾。',
    ],
    同事: [
      '新年快乐！愿新的一年升职加薪、项目大卖，会议少一点、假期多一点。',
      '祝新年工作顺遂、灵感不断，我们一起把目标一个个拿下。',
      '新年快乐，愿你的努力都被看见，付出都有回报。',
    ],
  },
  birthday: {
    朋友: [
      '生日快乐！愿你新的一岁，快乐不打折，好运不缺货。',
      '又长大一岁啦，愿你眼里有光、心里有梦、身边有我们。',
      '生日快乐，愿蛋糕分你最大块，愿望全部都实现。',
      '愿新的一岁，你想要的都得到，得不到的都释怀。',
    ],
    家人: [
      '生日快乐！愿您身体健康、心情舒畅，岁岁年年都平安喜乐。',
      '祝生日快乐，福如东海、寿比南山，我们陪您过很多很多个生日。',
    ],
    恋人: [
      '生日快乐，我的宝贝。愿你的每一岁，我都在场。',
      '新的一岁，愿你被爱包围——主要是被我包围。生日快乐！',
      '愿你的愿望里有我，我的愿望里全是你。生日快乐。',
    ],
    同事: [
      '生日快乐！愿新的一岁工作顺心、升职加薪，蛋糕和好运都管够。',
      '祝生日快乐，愿你的努力开花结果，日子闪闪发光。',
    ],
  },
};

export function poolFor(template: TemplateId): Pool {
  if (template === 'tree' || template === 'gift' || template === 'snowglobe' || template === 'waxseal') return BLESSINGS.christmas;
  if (template === 'birthday' || template === 'candles') return BLESSINGS.birthday;
  return BLESSINGS.newyear;
}

/** 生成一层锯齿枝条轮廓：顶点 (cx, apexY)，底边半宽 half，teeth 个下垂枝尖 */
export function boughPath(cx: number, apexY: number, baseY: number, half: number, teeth: number, droop: number): string {
  const x0 = cx - half;
  const x1 = cx + half;
  const step = (x1 - x0) / teeth;
  let d = `M${cx} ${apexY} C${cx - half * 0.42} ${apexY + (baseY - apexY) * 0.5} ${cx - half * 0.78} ${baseY - 14} ${x0} ${baseY}`;
  for (let i = 0; i < teeth; i++) {
    const xa = x0 + step * i;
    const tipX = xa + step * 0.5;
    const tipY = baseY + droop * (i % 2 === 0 ? 1 : 0.72);
    d += ` Q${xa + step * 0.18} ${baseY + droop * 0.62} ${tipX} ${tipY} L${xa + step} ${baseY - droop * 0.5}`;
  }
  d += ` C${cx + half * 0.78} ${baseY - 14} ${cx + half * 0.42} ${apexY + (baseY - apexY) * 0.5} ${cx} ${apexY} Z`;
  return d;
}

/** 与 boughPath 对应的枝尖坐标（用于积雪/灯位） */
export function boughTips(cx: number, baseY: number, half: number, teeth: number, droop: number): Array<[number, number]> {
  const x0 = cx - half;
  const step = (half * 2) / teeth;
  return Array.from({ length: teeth }, (_, i) => [x0 + step * (i + 0.5), baseY + droop * (i % 2 === 0 ? 1 : 0.72)] as [number, number]);
}
