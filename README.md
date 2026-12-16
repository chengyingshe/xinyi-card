# 心意贺卡

会动的节日电子贺卡，免费推流版。Vite + React + TypeScript 静态站，可选 Supabase 后端（短链接 + 匿名统计），部署在 Vercel 免费层。

## 玩法

- 11 款互动模板：圣诞·挂礼物拆礼物 / 雪球摇一摇 / 火漆信封 / 拆礼物 / 点亮星星，元旦·烟花许愿 / 烟花刮刮乐，跨年·时光扭蛋 / 拍立得长信，生日·吹蜡烛 / 3D 翻卡
- 圣诞款支持 6 种主题背景切换，背景编码进分享链接
- 每款都有开场引导、进度反馈、完成祝福卡、重新玩一次，支持触摸 + 鼠标 + 键盘兜底，`prefers-reduced-motion` 降级

## 分享链接（两种格式，向后兼容）

- **URL hash（默认，零后端）**：卡片数据 base64url 编码进 `#c=...`，链接不过期；坏链接回工作台并提示。
- **短链接（可选，需 Supabase）**：`/c/短码`，卡片 payload 存进 Supabase `cards` 表。未配置 Supabase 时自动回退 hash 长链接。
- 两种格式可同时使用，旧 hash 链接永远可开。

## 一键部署（Fork 后）

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fchengyingshe%2Fxinyi-card&env=VITE_SUPABASE_URL,VITE_SUPABASE_ANON_KEY&envDescription=Optional%3A%20Supabase%20URL%20and%20anon%20key%20for%20short%20links.%20Leave%20empty%20for%20hash%20links.)

Fork 本仓库后点按钮或在 Vercel 导入即可，环境变量可留空（hash 长链接模式，功能完整）；要短链接按下面步骤接自己的 Supabase 后填入。

## Supabase（可选）

不配置时应用为纯静态 hash 模式，功能完整；配置后启用短链接与「已送出 N 张」统计。

1. 在 [supabase.com](https://supabase.com) 建免费项目，SQL Editor 运行 `supabase/schema.sql`（建 `cards` / `events` 表 + RLS）。
2. Project Settings → API 复制 Project URL 与 anon public key。
3. 本地：复制 `.env.example` 为 `.env.local` 填入两个值；Vercel：在 Project Settings → Environment Variables 配 `VITE_SUPABASE_URL`、`VITE_SUPABASE_ANON_KEY`。
4. 重新构建 / 部署即生效。anon key 为公开只读凭证，配合 RLS 仅允许匿名插入/读取，无更新/删除权限。

## 本地与构建

- 本地：`npm install && npm run dev`
- 构建：`npm run build`（输出 `dist`）
- 部署约定：`vercel.json` SPA rewrite（`/c/短码` 与 hash 链接均回 `index.html`）；Supabase 客户端用原生 fetch 调 PostgREST，不引入 `@supabase/supabase-js`，包体增量约 2KB。
- Vercel：项目已连接 GitHub（`chengyingshe/xinyi-card`），push `main` 自动部署到生产域名；`VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` 以 Config 类型配置在 Vercel 项目环境变量（Production + Preview）。
- 拍立得照片：选中「拍立得长信」后可上传照片；前端压缩为 JPEG（最长边 1200px、目标小于 300KB）并存入 Supabase Storage `card-photos` 公共桶，照片 URL 随 hash/短链接 payload 传递。未配置 Supabase 时上传控件会提示并禁用；旧链接没有照片时继续显示原场景图。
- 拆礼物 3D：选中「拆礼物」可选择 5 款程序化包装纸；支持 WebGL 懒加载 Three.js、拖拽旋转与点按拆开，WebGL 不可用或 reduced-motion 时自动回退 CSS 礼盒。包装 `wrap` 会随 hash/短链接保存，旧链接默认经典红金。
- 无状态设计：贺卡不保存历史、不保留登录状态、不加登录；生成只产生分享链接。短链接分享本身与拍立得照片 Storage 仍保留，因为它们是收卡所需。
- 匿名访问统计：工作台打开记 `page_view`、收卡页打开记 `card_open`、生成链接记 `generate`；工作台页脚只展示真实聚合访问量，未配置 Supabase 时静默跳过。
## License

[MIT](LICENSE)
