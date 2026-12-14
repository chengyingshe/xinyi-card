# 心意贺卡

会动的节日电子贺卡，免费推流版。Vite + React + TypeScript 静态站，零后端。

- 6 款互动模板：圣诞·挂礼物拆礼物 / 拆礼物 / 点亮星星，元旦·烟花刮刮乐，跨年·拍立得长信，生日·3D 翻卡
- 圣诞 3 款支持 6 种主题背景切换，背景编码进分享链接
- 分享链接：卡片数据 base64url 编码进 URL hash（`#c=...`），链接不过期；坏链接回工作台并提示
- 本地：`npm install && npm run dev`；构建：`npm run build`（输出 dist）
- 部署约定：vercel.json SPA rewrite；不带 package-lock.json；单文件 <128KB
