import type { CardData } from './lib';

/**
 * Supabase 后端（可选）：配了环境变量就把卡片存进 cards 表生成短链接，
 * 没配则完全走 URL hash 长链接，fork 后零配置也能部署使用。
 * 只用 anon key + PostgREST，RLS 只放行匿名 insert/select（见 supabase/migrations）。
 */
const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.replace(/\/$/, '');
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const supabaseEnabled = Boolean(url && anonKey);

const headers = () => ({
  apikey: anonKey!,
  Authorization: `Bearer ${anonKey}`,
  'Content-Type': 'application/json',
});

function shortId(): string {
  const alphabet = 'abcdefghjkmnpqrstuvwxyz23456789';
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
}

/** 存卡并返回短 id；未配置或失败返回 null，调用方回退 hash 链接。 */
export async function saveCard(data: CardData): Promise<string | null> {
  if (!supabaseEnabled) return null;
  for (let attempt = 0; attempt < 3; attempt++) {
    const id = shortId();
    try {
      const res = await fetch(`${url}/rest/v1/cards`, {
        method: 'POST',
        headers: { ...headers(), Prefer: 'return=minimal' },
        body: JSON.stringify({ id, data }),
      });
      if (res.ok) return id;
      if (res.status !== 409) return null; // 非主键冲突不重试
    } catch {
      return null;
    }
  }
  return null;
}

/** 按短 id 取卡数据（未校验的原始 json），不存在/失败返回 null。 */
export async function fetchCard(id: string): Promise<unknown> {
  if (!supabaseEnabled || !/^[a-z0-9]{4,32}$/.test(id)) return null;
  try {
    const res = await fetch(
      `${url}/rest/v1/cards?id=eq.${encodeURIComponent(id)}&select=data`,
      { headers: headers() },
    );
    if (!res.ok) return null;
    const rows = (await res.json()) as Array<{ data: unknown }>;
    return rows[0]?.data ?? null;
  } catch {
    return null;
  }
}
