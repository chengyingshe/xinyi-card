# 心意贺卡 · 会动的节日贺卡

免费制作会动的节日电子贺卡：选模板 → 写祝福 → 生成链接发给 TA，点开就能亲手玩。无需登录、无水印。

在线体验：https://card.maxime-she.site

## 玩法（11 款）

- **圣诞**：挂礼物拆礼物（亲手装饰圣诞树再拆礼物）、雪球摇一摇、火漆信封、拆礼物、点亮星星；5 款均支持 6 种圣诞主题背景切换
- **元旦 / 跨年**：烟花许愿（点放烟花集许愿星）、烟花刮刮乐、时光扭蛋、拍立得长信
- **生日**：吹蜡烛、3D 翻卡

每款都有兜底玩法（不摇手机、不划也能玩通），触摸与鼠标双支持，支持 `prefers-reduced-motion`。

## 一键部署（Fork 后）

前端部署在 Vercel，后端用 Supabase 存卡生成短链接。两种方式：

### 方式一：零配置（最快）

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fchengyingshe%2Fxinyi-card&env=VITE_SUPABASE_URL,VITE_SUPABASE_ANON_KEY&envDescription=Optional%3A%20Supabase%20project%20URL%20and%20anon%20key%20for%20short%20links.%20Leave%20empty%20to%20use%20hash%20links.)

点按钮或 Fork 本仓库后在 Vercel 导入即可。环境变量可留空：此时分享链接走 URL hash 编码（`#c=...`），功能完整、链接不过期。

### 方式二：接 Supabase 短链接（推荐）

1. 在 [Supabase](https://supabase.com) 新建一个免费项目。
2. 打开项目 SQL Editor，执行 [`supabase/migrations/20261215000000_cards.sql`](supabase/migrations/20261215000000_cards.sql)（建 `cards` 表 + RLS：匿名只能插入和按 id 读取）。
3. 在 Supabase 项目 Settings → API 复制 Project URL 与 anon public key。
4. 点上面的 Deploy 按钮部署到 Vercel，填入两个环境变量（也可 Fork 后在 Vercel 项目 Settings → Environment Variables 添加，再重新部署）：

   | 变量 | 值 |
   |---|---|
   | `VITE_SUPABASE_URL` | `https://<your-project-ref>.supabase.co` |
   | `VITE_SUPABASE_ANON_KEY` | anon public key |

配好后生成的分享链接变成短链接（`#s=<8位id>`）；Supabase 写入失败时自动回退 hash 长链接，旧链接永远能开。

> anon key 本就是给浏览器用的公开 key，安全性靠 RLS 策略保证；不要把 service_role key 放进前端环境变量。

## 本地开发

```bash
npm install
cp .env.example .env.local   # 可选：填 Supabase 配置测短链接；不填走 hash 链接
npm run dev
npm run build                # 输出 dist
```

技术栈：Vite + React + TypeScript，纯静态前端 + Supabase（PostgREST）。`vercel.json` 已配 SPA rewrite。

## License

[MIT](LICENSE)
