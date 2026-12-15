import type { CardData } from './lib';
import { decodeCard, encodeCard } from './lib';

/**
 * 轻量 Supabase REST 客户端（PostgREST），不引入 @supabase/supabase-js，保持包体小。
 * 通过 VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY 配置；任一缺失则 supabaseEnabled=false，
 * 应用优雅降级为纯 URL-hash 模式（短链接与统计关闭，其余功能完全不变）。
 */
const URL = (import.meta.env.VITE_SUPABASE_URL ?? '').trim().replace(/\/+$/, '');
const KEY = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim();
export const supabaseEnabled = Boolean(URL && KEY);
export const PHOTO_BUCKET = 'card-photos';
const DEVICE_KEY = 'xinyi-card-device-id';
export function deviceId(): string { let id = localStorage.getItem(DEVICE_KEY); if (!id) { id = crypto.randomUUID(); localStorage.setItem(DEVICE_KEY, id); } return id; }
export function getDeviceSyncCode(): string { return deviceId(); }
export function bindDeviceSyncCode(code: string): boolean { if (!/^[0-9a-f-]{20,80}$/i.test(code.trim())) return false; localStorage.setItem(DEVICE_KEY, code.trim()); return true; }

function headers(extra?: Record<string, string>): Record<string, string> {
  return {
    apikey: KEY,
    Authorization: `Bearer ${KEY}`,
    'x-device-id': deviceId(),
    'Content-Type': 'application/json',
    ...extra,
  };
}

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
function randomCode(len: number): string {
  const arr = new Uint32Array(len);
  crypto.getRandomValues(arr);
  let s = '';
  for (let i = 0; i < len; i++) s += ALPHABET[arr[i] % ALPHABET.length];
  return s;
}

/** Compress a user-selected image before upload: JPEG, longest edge <=1200, target <300KB. */
export async function compressPhoto(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('无法处理照片');
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  let quality = 0.82;
  let blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
  while (blob && blob.size >= 300 * 1024 && quality > 0.45) {
    quality -= 0.08;
    blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
  }
  if (!blob) throw new Error('照片压缩失败');
  return blob;
}

/** Upload a compressed photo to the public bucket and return its public URL. */
export async function uploadCardPhoto(blob: Blob): Promise<string | null> {
  if (!supabaseEnabled || blob.type !== 'image/jpeg' || blob.size >= 300 * 1024) return null;
  const name = `photos/${randomCode(18)}.jpg`;
  try {
    const res = await fetch(`${URL}/storage/v1/object/${PHOTO_BUCKET}/${name}`, {
      method: 'POST',
      headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'image/jpeg', 'cache-control': '31536000', 'x-upsert': 'false' },
      body: blob,
    });
    if (!res.ok) return null;
    return `${URL}/storage/v1/object/public/${PHOTO_BUCKET}/${name}`;
  } catch {
    return null;
  }
}

/** 生成短链接：把卡片 payload 存进 cards 表，返回短码；失败/未启用返回 null（回退 hash）。 */
export async function createShortLink(data: CardData): Promise<string | null> {
  if (!supabaseEnabled) return null;
  const payload = encodeCard(data);
  for (let attempt = 0; attempt < 3; attempt++) {
    const code = randomCode(8);
    try {
      const res = await fetch(`${URL}/rest/v1/cards`, {
        method: 'POST',
        headers: headers({ Prefer: 'return=minimal' }),
        body: JSON.stringify({ code, payload, template: data.t }),
      });
      if (res.ok) return code;
      if (res.status === 409) continue; // 短码冲突，重试
      return null;
    } catch {
      return null;
    }
  }
  return null;
}

/** 按短码取回卡片；不存在/损坏/未启用返回 null。 */
export async function fetchCardByCode(code: string): Promise<CardData | null> {
  if (!supabaseEnabled) return null;
  try {
    const res = await fetch(
      `${URL}/rest/v1/cards?code=eq.${encodeURIComponent(code)}&select=payload`,
      { headers: headers() },
    );
    if (!res.ok) return null;
    const rows = (await res.json()) as Array<{ payload?: string }>;
    if (!rows.length || typeof rows[0].payload !== 'string') return null;
    return decodeCard(rows[0].payload);
  } catch {
    return null;
  }
}

/** 已送出贺卡总数（cards 行数）；未启用/失败返回 null。 */
export async function countSentCards(): Promise<number | null> {
  if (!supabaseEnabled) return null;
  try {
    const res = await fetch(`${URL}/rest/v1/cards`, {
      method: 'HEAD',
      headers: headers({ Prefer: 'count=exact' }),
    });
    if (!res.ok) return null;
    const total = res.headers.get('Content-Range')?.split('/')[1];
    const n = total ? parseInt(total, 10) : NaN;
    return Number.isFinite(n) ? n : null;
  } catch {
    return null;
  }
}

/** 记录一次打开（fire-and-forget，不阻塞渲染）。 */
export function trackOpen(template: string, code?: string): void {
  if (!supabaseEnabled) return;
  try {
    void fetch(`${URL}/rest/v1/events`, {
      method: 'POST',
      headers: headers({ Prefer: 'return=minimal' }),
      body: JSON.stringify({ kind: 'open', template, code: code ?? null }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    /* 统计失败不影响贺卡 */
  }
}

export interface MyCardRecord { id?: string; code: string; url: string; template: string; recipient: string; created_at: string; }
export async function saveMyCard(record: Omit<MyCardRecord, 'id' | 'created_at'>): Promise<boolean> {
  if (!supabaseEnabled) return false;
  try { const r=await fetch(`${URL}/rest/v1/my_cards`,{method:'POST',headers:headers({Prefer:'return=minimal'}),body:JSON.stringify({...record,device_id:deviceId()})}); return r.ok; } catch { return false; }
}
export async function listMyCards(): Promise<MyCardRecord[] | null> {
  if (!supabaseEnabled) return null;
  try { const r=await fetch(`${URL}/rest/v1/my_cards?device_id=eq.${encodeURIComponent(deviceId())}&select=id,code,url,template,recipient,created_at&order=created_at.desc`,{headers:headers()}); if(!r.ok)return null; return await r.json(); } catch { return null; }
}
export async function deleteMyCard(id: string): Promise<boolean> { if(!supabaseEnabled)return false; try { const r=await fetch(`${URL}/rest/v1/my_cards?id=eq.${encodeURIComponent(id)}&device_id=eq.${encodeURIComponent(deviceId())}`,{method:'DELETE',headers:headers()});return r.ok;}catch{return false;} }
