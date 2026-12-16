import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { BgId, CardData, Relation, TemplateId } from './lib';
import {
  BACKGROUNDS, BLESSINGS, LIMITS, RELATIONS, TEMPLATES,
  decodeCard, encodeCard, poolFor,
} from './lib';
import { BgThumb } from './backgrounds';
import { TemplateThumb } from './thumbs';
import {
  BirthdayTemplate, GiftTemplate, PolaroidTemplate, ScratchTemplate,
} from './templates';
import { TreeTemplate } from './tree';
import { CandlesTemplate, GachaTemplate, SnowglobeTemplate, WaxsealTemplate, WishTemplate } from './playables';
import { GiftThreeScene, GIFT_WRAPS, type GiftWrap } from './gift3d';
import { compressPhoto, countSentCards, countVisits, createShortLink, fetchCardByCode, supabaseEnabled, trackEvent, trackOpen, uploadCardPhoto } from './supabase';

function TemplateView({ data }: { data: CardData }) {
  switch (data.t) {
    case 'tree': return <TreeTemplate data={data} />;
    case 'snowglobe': return <SnowglobeTemplate data={data} />;
    case 'waxseal': return <WaxsealTemplate data={data} />;
    case 'gift': return <GiftThreeScene data={data} wrapId={(data.wrap as GiftWrap) || 'redgold'} shape={data.giftShape || 'classic'} />;
    case 'wish': return <WishTemplate data={data} />;
    case 'scratch': return <ScratchTemplate data={data} />;
    case 'gacha': return <GachaTemplate data={data} />;
    case 'polaroid': return <PolaroidTemplate data={data} />;
    case 'candles': return <CandlesTemplate data={data} />;
    case 'birthday': return <BirthdayTemplate data={data} />;
  }
}

function parseHash(): { card: CardData | null; bad: boolean } {
  const hash = window.location.hash;
  if (!hash.startsWith('#c=')) return { card: null, bad: false };
  const card = decodeCard(hash.slice(3));
  return { card, bad: !card };
}

function parseShortPath(): string | null {
  const m = window.location.pathname.match(/^\/c\/([A-Za-z0-9]{4,16})\/?$/);
  return m ? m[1] : null;
}

function festivalLine(): string {
  const now = new Date();
  const christmas = new Date(now.getFullYear(), 11, 25);
  const day = 24 * 60 * 60 * 1000;
  const diff = Math.ceil((christmas.getTime() - new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()) / day);
  if (diff > 0) return `圣诞还有 ${diff} 天，把心意做成会动的贺卡`;
  if (diff === 0) return '圣诞快乐，把心意做成会动的贺卡';
  const newYear = new Date(now.getFullYear() + 1, 0, 1);
  const nd = Math.ceil((newYear.getTime() - new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()) / day);
  if (nd > 0 && nd <= 7) return `元旦还有 ${nd} 天，把心意做成会动的贺卡`;
  return '把心意做成会动的贺卡，点开就能亲手玩';
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    ta.remove();
    return ok;
  }
}

const ALL_BLESSINGS = new Set(
  Object.values(BLESSINGS).flatMap((pool) => Object.values(pool).flat()),
);

export default function App() {
  const [received, setReceived] = useState<CardData | null>(null);
  const [loadingCard, setLoadingCard] = useState(false);
  const [toast, setToast] = useState('');
  const toastTimer = useRef<number>(0);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(''), 2600);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const apply = () => {
      const { card, bad } = parseHash();
      if (card) {
        if ((card.t as string) === 'star') {
          window.history.replaceState(null, '', '/');
          setReceived(null);
          showToast('「点亮星星」玩法已下线，做一张新的贺卡吧');
          return false;
        }
        setReceived(card);
        setToast('');
        trackOpen(card.t);
        return true;
      }
      if (bad) {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
        showToast('这个链接好像损坏了，已为你打开制作台');
      }
      return false;
    };
    const fromHash = apply();
    const code = parseShortPath();
    if (!fromHash && code) {
      if (supabaseEnabled) {
        setLoadingCard(true);
        void fetchCardByCode(code).then((card) => {
          if (cancelled) return;
          setLoadingCard(false);
          if (card) {
            if ((card.t as string) === 'star') {
              window.history.replaceState(null, '', '/');
              setReceived(null);
              showToast('「点亮星星」玩法已下线，做一张新的贺卡吧');
            } else {
              setReceived(card);
              trackOpen(card.t, code);
            }
          } else {
            window.history.replaceState(null, '', '/');
            showToast('这个链接好像损坏了，已为你打开制作台');
          }
        });
      } else {
        window.history.replaceState(null, '', '/');
        showToast('这个链接好像损坏了，已为你打开制作台');
      }
    }
    window.addEventListener('hashchange', apply);
    return () => { cancelled = true; window.removeEventListener('hashchange', apply); };
  }, [showToast]);

  if (loadingCard) {
    return (
      <main className="recipient">
        <div className="stage stage-recipient">
          <p className="card-loading">正在打开贺卡…</p>
        </div>
      </main>
    );
  }

  if (received) {
    return (
      <main className="recipient">
        <div className="stage stage-recipient">
          <TemplateView key={encodeCard(received)} data={received} />
        </div>
        <footer className="recipient-footer">
          <span className="recipient-brand">心意贺卡 · 会动的节日贺卡</span>
          <button
            type="button"
            className="cta-btn"
            onClick={() => {
              window.history.pushState(null, '', '/');
              setReceived(null);
              window.scrollTo(0, 0);
            }}
          >
            我也要免费做一张
          </button>
        </footer>
        {toast && <div className="toast" role="status">{toast}</div>}
      </main>
    );
  }

  return <Workspace showToast={showToast} toast={toast} />;
}

function Workspace({ showToast, toast }: { showToast: (m: string) => void; toast: string }) {
  const [template, setTemplate] = useState<TemplateId>('tree');
  const [bg, setBg] = useState<BgId>('cabin');
  const [relation, setRelation] = useState<Relation>('朋友');
  const [to, setTo] = useState('');
  const [msg, setMsg] = useState(BLESSINGS.christmas['朋友'][0]);
  const [from, setFrom] = useState('');
  const [date, setDate] = useState('');
  const [link, setLink] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [wrap, setWrap] = useState<GiftWrap>('redgold');
  const [giftShape, setGiftShape] = useState('classic');
  const [age, setAge] = useState('');
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const [sentCount, setSentCount] = useState<number | null>(null);
  const [visits, setVisits] = useState<number | null>(null);
  const msgRef = useRef<HTMLTextAreaElement>(null);

  const refreshSentCount = useCallback(() => {
    if (!supabaseEnabled) return;
    void countSentCards().then((n) => { if (n !== null) setSentCount(n); });
  }, []);
  useEffect(() => { refreshSentCount(); }, [refreshSentCount]);
  useEffect(() => { trackEvent('page_view'); void countVisits().then(setVisits); }, []);

  const meta = TEMPLATES.find((t) => t.id === template)!;
  const data: CardData = useMemo(
    () => ({
      t: template,
      to: to.trim(),
      msg: msg.trim(),
      from: from.trim(),
      ...(template === 'polaroid' && photos.length ? { photos } : {}),
      ...(template === 'gift' && wrap !== 'redgold' ? { wrap } : {}),
      ...(template === 'gift' && giftShape !== 'classic' ? { giftShape } : {}),
      ...(template === 'candles' && age ? { age: Number(age) } : {}),
      ...(date ? { date } : {}),
      ...(meta.christmas ? { bg } : {}),
    }),
    [template, to, msg, from, date, bg, meta.christmas, photos, wrap, giftShape, age],
  );

  const pickTemplate = (id: TemplateId) => {
    setTemplate(id);
    setLink('');
    if (ALL_BLESSINGS.has(msg.trim()) || !msg.trim()) {
      setMsg(poolFor(id)[relation][0]);
    }
  };

  const choosePhoto = async (index: number, file?: File) => {
    if (!file || template !== 'polaroid') return;
    if (!supabaseEnabled) { setPhotoError('上传照片需要先配置 Supabase 后端'); return; }
    if (!file.type.startsWith('image/')) { setPhotoError('请选择图片文件'); return; }
    setPhotoBusy(true); setPhotoError(''); setLink('');
    try {
      const blob = await compressPhoto(file);
      const url = await uploadCardPhoto(blob);
      if (!url) throw new Error('上传失败，请稍后再试');
      setPhotos((old) => { const next=[...old]; next[index]=url; return next.slice(0,3); });
    } catch (e) {
      setPhotoError(e instanceof Error ? e.message : '照片处理失败');
    } finally { setPhotoBusy(false); }
  };


  const shuffleBlessing = () => {
    const pool = poolFor(template)[relation];
    const options = pool.filter((b) => b !== msg.trim());
    const next = options[Math.floor(Math.random() * options.length)] ?? pool[0];
    setMsg(next);
    setLink('');
  };

  const generate = async () => {
    if (!msg.trim()) {
      showToast('先写一句祝福吧');
      msgRef.current?.focus();
      return;
    }
    let url = `${window.location.origin}/#c=${encodeCard(data)}`;
    let short = false;
    trackEvent('generate', template);
    if (supabaseEnabled) {
      const code = await createShortLink(data);
      if (code) { url = `${window.location.origin}/c/${code}`; short = true; }
    }
    setLink(url);
    const ok = await copyText(url);
    showToast(short
      ? (ok ? '短链接已生成并复制，发给 TA 吧' : '短链接已生成，点下方按钮复制')
      : (ok ? '贺卡链接已生成并复制，发给 TA 吧' : '贺卡链接已生成，点下方按钮复制'));
    refreshSentCount();
  };

  const share = async () => {
    if (!link) return;
    const shareData = {
      title: '心意贺卡',
      text: to.trim() ? `给${to.trim()}做了一张会动的贺卡，点开玩玩看` : '给你做了一张会动的贺卡，点开玩玩看',
      url: link,
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch (e) {
        if ((e as Error)?.name === 'AbortError') return;
      }
    }
    const ok = await copyText(link);
    showToast(ok ? '链接已复制，去微信粘贴发送吧' : '复制失败，请长按链接手动复制');
  };

  return (
    <main className="workspace">
      <header className="ws-header">
        <div className="brand-row">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#122e2b" /><path d="M32 10l4.2 9.6L46 21l-7.2 6.6 2 10.2L32 32.6l-8.8 5.2 2-10.2L18 21l9.8-1.4z" fill="#d9b36a" /><path d="M14 46c6-3 12-3 18 0 6-3 12-3 18 0v8c-6-3-12-3-18 0-6-3-12-3-18 0z" fill="#f3ead8" /></svg>
          </span>
          <div>
            <h1>心意贺卡</h1>
            <p className="brand-sub">会动的节日贺卡 · 免费 · 无需登录</p>
          </div>
          <span className="header-snow" aria-hidden="true">❄</span>
        </div>
        <p className="festival-line">{festivalLine()}</p>
        {(sentCount !== null || visits !== null) && (
          <p className="sent-count">{sentCount !== null ? `已有 ${sentCount} 张心意贺卡从这里送出` : ''}{sentCount !== null && visits !== null ? ' · ' : ''}{visits !== null ? `累计访问 ${visits} 次` : ''}</p>
        )}
      </header>

      <section aria-label="选择模板">
        <div className="section-head">
          <h2 className="section-title">挑一款会动的玩法</h2>
          <span className="section-note">左右滑动看更多</span>
        </div>
        <div className="rail" role="listbox" aria-label="贺卡模板">
          {TEMPLATES.map((t) => (
            <button
              key={t.id}
              type="button"
              role="option"
              aria-selected={template === t.id}
              className={`rail-card rail-${t.id}${template === t.id ? ' rail-on' : ''}`}
              onClick={() => pickTemplate(t.id)}
            >
              <span className="rail-thumb"><TemplateThumb id={t.id} /></span>
              <span className="rail-meta">
                <span className="rail-festival">{t.festival}{template === t.id && <span className="rail-check" aria-hidden="true">✓</span>}</span>
                <span className="rail-name">{t.name}</span>
                <span className="rail-hint">{t.hint}</span>
              </span>
            </button>
          ))}
          <div className="rail-card rail-soon" aria-disabled="true">
            <span className="rail-thumb rail-thumb-soon" aria-hidden="true">🏮</span>
            <span className="rail-meta">
              <span className="rail-festival">春节</span>
              <span className="rail-name">红包灯笼</span>
              <span className="rail-hint">即将上线 · 2月见</span>
            </span>
          </div>
          <div className="rail-card rail-soon" aria-disabled="true">
            <span className="rail-thumb rail-thumb-soon" aria-hidden="true">💌</span>
            <span className="rail-meta">
              <span className="rail-festival">情人节</span>
              <span className="rail-name">心动告白</span>
              <span className="rail-hint">即将上线 · 2月见</span>
            </span>
          </div>
        </div>
      </section>

      <div className="ws-main">
        <section className="preview-col" aria-label="实时预览">
          <div className="section-head">
            <h2 className="section-title">实时预览</h2>
            <span className="section-note">{TEMPLATES.find((t) => t.id === template)?.name}</span>
          </div>
          <div className="stage">
            <TemplateView key={template + (meta.christmas ? bg : '')} data={data} />
          </div>
          <p className="preview-note">预览就是 TA 打开的样子，可以直接上手玩</p>
        </section>

        <section className="form-col" aria-label="填写贺卡内容">
          <div className="form-head">
            <h2 className="form-title">写下这份心意</h2>
            <p className="form-sub">三步就好：选背景 → 写祝福 → 生成链接</p>
          </div>
          {meta.christmas && (
            <fieldset className="field">
              <legend>圣诞主题背景</legend>
              <div className="bg-grid">
                {BACKGROUNDS.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    className={`bg-option${bg === b.id ? ' bg-on' : ''}`}
                    aria-pressed={bg === b.id}
                    onClick={() => { setBg(b.id); setLink(''); }}
                  >
                    <BgThumb bg={b.id} />
                    <span>{b.name}</span>
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {template === 'polaroid' && (
            <fieldset className="field photo-upload-field">
              <legend>拍立得照片</legend>
              <div className="photo-upload-slots">{[0,1,2].map((i)=><div className="photo-upload-slot" key={i}><span>第 {i+1} 张</span><div className="photo-upload-row"><label className={`photo-upload-btn${photoBusy ? ' is-busy' : ''}`}>{photoBusy ? '处理中…' : photos[i] ? '更换' : '上传'}<input type="file" accept="image/jpeg,image/png,image/webp,image/heic" disabled={photoBusy || !supabaseEnabled} onChange={(e) => { void choosePhoto(i,e.target.files?.[0]); e.currentTarget.value = ''; }} /></label>{photos[i] && <button type="button" className="photo-remove-btn" onClick={() => { setPhotos((old)=>old.filter((_,n)=>n!==i)); setPhotoError(''); setLink(''); }}>移除</button>}</div></div>)}</div>
              <p className="photo-upload-note">{supabaseEnabled ? '每张自动压缩为 JPEG（最长边 1200px，约 300KB 内）' : '需配置 Supabase 后端才能上传照片'}</p>
              {photoError && <p className="photo-upload-error" role="alert">{photoError}</p>}
            </fieldset>
          )}
          {template === 'gift' && (
            <fieldset className="field wrap-field"><legend>包装纸</legend><div className="wrap-grid">{GIFT_WRAPS.map((w) => <button type="button" key={w.id} className={`wrap-option${wrap === w.id ? ' wrap-on' : ''}`} aria-pressed={wrap === w.id} onClick={() => { setWrap(w.id); setLink(''); }}><span style={{ background: w.base }} />{w.name}</button>)}</div></fieldset>
          )}
          {template === 'gift' && <fieldset className="field"><legend>礼盒形态</legend><div className="wrap-grid">{[['classic','经典方盒'],['round','圆盒'],['tall','长方盒'],['heart','心形盒']].map(([id,name])=><button type="button" key={id} className={`wrap-option${giftShape===id?' wrap-on':''}`} aria-pressed={giftShape===id} onClick={()=>{setGiftShape(id);setLink('')}}>{name}</button>)}</div></fieldset>}
          {template === 'candles' && <div className="field"><label htmlFor="f-age">数字蜡烛年龄（可选，1–99）</label><input id="f-age" type="number" min="1" max="99" value={age} onChange={(e)=>{setAge(e.target.value.replace(/[^0-9]/g,'').slice(0,2));setLink('')}} placeholder="例如 18" /></div>}

          <div className="field">
            <label htmlFor="f-to">送给谁 <span className="count">{to.length}/{LIMITS.to}</span></label>
            <input
              id="f-to" value={to} maxLength={LIMITS.to} placeholder="比如：小满"
              onChange={(e) => { setTo(e.target.value); setLink(''); }}
            />
          </div>

          <div className="field">
            <label htmlFor="f-msg">祝福语 <span className="count">{msg.length}/{LIMITS.msg}</span></label>
            <div className="relation-row" role="group" aria-label="按关系选祝福">
              {RELATIONS.map((r) => (
                <button
                  key={r} type="button"
                  className={`chip${relation === r ? ' chip-on' : ''}`}
                  aria-pressed={relation === r}
                  onClick={() => setRelation(r)}
                >
                  {r}
                </button>
              ))}
              <button type="button" className="shuffle-btn" onClick={shuffleBlessing}>
                换一句灵感祝福
              </button>
            </div>
            <textarea
              id="f-msg" ref={msgRef} value={msg} maxLength={LIMITS.msg} rows={4}
              placeholder="写下想对 TA 说的话"
              onChange={(e) => { setMsg(e.target.value); setLink(''); }}
            />
          </div>

          <div className="field-row">
            <div className="field">
              <label htmlFor="f-from">署名 <span className="count">{from.length}/{LIMITS.from}</span></label>
              <input
                id="f-from" value={from} maxLength={LIMITS.from} placeholder="比如：阿哲"
                onChange={(e) => { setFrom(e.target.value); setLink(''); }}
              />
            </div>
            <div className="field">
              <label htmlFor="f-date">落款日期（可选）</label>
              <input
                id="f-date" type="date" value={/^\d{4}-\d{2}-\d{2}$/.test(date) ? date : ''}
                onChange={(e) => { setDate(e.target.value); setLink(''); }}
              />
            </div>
          </div>

          <button type="button" className="generate-btn" onClick={generate}>
            生成贺卡链接
          </button>

          {link && (
            <div className="link-panel">
              <label htmlFor="f-link">你的贺卡链接（不过期）</label>
              <input id="f-link" readOnly value={link} onFocus={(e) => e.target.select()} />
              <div className="link-actions">
                <button
                  type="button" className="secondary-btn"
                  onClick={async () => showToast((await copyText(link)) ? '链接已复制' : '复制失败，请长按链接手动复制')}
                >
                  复制链接
                </button>
                <button type="button" className="secondary-btn secondary-strong" onClick={share}>
                  分享给 TA
                </button>
              </div>
              <p className="link-note">把链接发到微信，TA 点开就能亲手玩这张贺卡。</p>
            </div>
          )}

          <footer className="ws-footer">
            <p>心意贺卡 · 会动的节日贺卡 — 免费制作，链接不过期</p>
          </footer>
        </section>
      </div>

      {toast && <div className="toast" role="status">{toast}</div>}
    </main>
  );
}
