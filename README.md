# Stephen Lau 的个人主页

开源项目和博客共用一个静态站。站点使用 HTML、CSS 和少量 JavaScript，可以直接由 GitHub Pages 托管。

## 本地预览

直接用浏览器打开 `index.html`，或在项目目录运行以下命令，然后访问 <http://127.0.0.1:8000>。

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

## 内容维护

- `index.html` 是首页，包含项目展板和博客入口。首屏布局和 WebGL 网格参考 [Duoasa Design](https://github.com/Duoasa/Duoasa-Design)。项目截图保存在 `assets/`。
- `blog/index.html` 是旧博客归档。6 篇旧文保存在原来的 `2017/…/index.html` 路径，正文和标题锚点来自旧站发布的 HTML。原 Markdown 保存在 `blog/source/`。
- `tags/`、`about/`、`portfolio/` 和 `feed.xml` 保留旧入口。恢复的图片已存入 `assets/archive/`，暂时无法取得的图片集中列在各篇文章底部。
- 旧站的文章导航和 RSS 曾生成格式错误的 URL。迁移版使用实际的文章路径，RSS 使用完整生产域名。

## GitHub Pages

[GitHub Pages](https://etet2007.github.io/) 从 `master` 分支根目录发布。修改后可在本地预览，确认首页、文章、RSS 及项目站点链接，再推送至 GitHub。

根目录的 `sw.js` 用于注销原站已安装的 Service Worker，并清理它的专用缓存。
