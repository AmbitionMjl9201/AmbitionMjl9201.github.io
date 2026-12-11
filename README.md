# 吾之野望 · 4mb1t10nX

以凯尔希和莱茵生命的视觉风格为灵感，纯静态，零构建，托管在 GitHub Pages。

**在线访问**：<https://ambitionmjl9201.github.io/>

## 关于本站

记录游戏、文章、日记与日常的个人站点，移动优先、响应式，支持浅色 / 深色主题（跟随系统 + 手动切换，本地记忆）。

- 首页、关于、日记、文章、动态、游戏、友链
- 文章按年份分组（评测 / 攻略 / 考据 / 脑洞）
- 动态按年份分组（电脑 / 生活 / 模型 / Blender）
- 游戏馆：约 300 条通关记录的可视化 + 按年份 / 平台 / 全成就筛选
- 站内本地音乐播放器（无自动播放，跨页记忆进度）
- 旧站存档在 `classic/`，站内可切换
- 内容复制保护（前端拦截）+ 全局点击涟漪动效

## 技术栈

- 纯原生 HTML + CSS + JavaScript，无框架、无构建步骤
- 数据通过 JS 全局变量 / JSON 加载
- GitHub Pages 直接托管（`main` 分支根目录）

## 目录结构

```
├── index.html          首页
├── about.html          关于
├── diary.html          日记列表
├── article.html        文章列表
├── works.html          动态列表
├── work.html           动态详情
├── games.html          游戏馆
├── friends.html        友链
├── diary/              日记正文
├── articles/           文章正文
├── classic/            旧站存档
└── assets/
    ├── css/style.css   全站样式
    ├── js/             各页面逻辑
    ├── data/           数据文件
    └── favicon.svg
```

## 本地预览

无需构建，直接双击 `index.html` 即可预览（数据经 `<script>` 标签加载）。

如需更接近线上，可起一个静态服务器：

```bash
python -m http.server
# 然后打开 http://localhost:8000
```

## 添加 / 修改内容

| 内容 | 做法 |
| --- | --- |
| 文章 | 在 `articles/` 新建 HTML，并在 `assets/data/articles-data.js` 加一条 |
| 日记 | 在 `diary/` 新建 HTML |
| 动态 | 编辑 `assets/data/works-data.js` |
| 游戏 | 编辑 `assets/data/games-overrides.json`（手动覆盖）；批量数据在 `games.json` |
| 音乐 | mp3 放进独立仓库的 `music/`，在 `assets/data/music-data.js` 加一条（src 用 jsDelivr 外链） |

## 资源托管（图片 / 音乐）

图片、音乐等静态资源不在本站仓库，而在独立仓库 [`ambitionmjl9201-assets`](https://github.com/AmbitionMjl9201/ambitionmjl9201-assets)，通过 jsDelivr CDN 引用（`https://cdn.jsdelivr.net/gh/AmbitionMjl9201/ambitionmjl9201-assets@main/...`）。

目录与命名约定：

- `modeling/`：动态渲染图，命名 `日期-名字`（如 `2022-07-12-hammer.png`）
- `games/`：游戏封面，命名 `日期-平台-游戏名`（如 `2025-12-12-ns-metroid-dread.jpg`）
- `articles/<分类>/`：文章配图，命名 `英文游戏名+序号`（如 `probably-stolen01.png`）；分类为 guide / walkthrough / lore / idea / review / summary
- `music/`：背景音乐，命名 `歌名.mp3`（如 `Innocence.mp3`）

## 已知限制

纯静态站点没有后端，以下是妥协而非缺陷：

- **音乐播放器不是真正的全局播放器**：每次切换页面都会暂停。它只是用 `localStorage` 记录了「上次播到第几首、几分几秒」，切页后恢复到该位置、再手动点一下播放才能继续；不像单页应用那样音频元素常驻、无缝续播，且受浏览器「自动播放策略」限制，切页后无法自动出声。
- **没有后端能力**：评论、点赞、访问统计、留言、站内全文检索等需要服务端的功能缺失。
- **搜索 / 筛选是前端过滤**：按标题、简介、标签做简单匹配，不是数据库检索，也不支持分词、拼音。
- **内容手动维护**：无 CMS 后台，新增一篇内容通常要改两处（正文 HTML + 对应的数据文件）。
- **封面自动化有限**：游戏封面靠自动匹配 + 手动覆盖，个别会有空白或错配，需人工修正。
- **音乐托管在独立仓库**：mp3 占的是图片仓库体积，换歌仍需手动放文件、改 `music-data.js`。
- **复制保护是前端拦截**：只能挡住普通复制操作，其它手段可绕过，属于「防君子不防小人」。

## 部署

推送 `main` 分支即自动发布（GitHub Pages），无需构建。旧站通过站内按钮跳转 `classic/`。