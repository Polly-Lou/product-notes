# Product Notes · polly

个人产品手记与 AI 知识网站。纯 HTML、CSS 和 JavaScript，不需要 npm 依赖。

- 网页预览：https://polly-lou.github.io/product-notes/
- GitHub 仓库：https://github.com/Polly-Lou/product-notes

## 本地查看

在项目目录运行：

```bash
python3 -m http.server 8765
```

打开 `http://127.0.0.1:8765/`。

## 文件与发布

- `index.html`：首页及开屏、字母交互。
- `sections/`：分类目录。
- `notes/`、`grokbot-guide/`：文章。
- `ai-pm-assets/`：样式、交互与素材。
- `site.json`：发布入口、动态加载的素材与搜索收录开关。
- `scripts/site.py`：检查站内链接，并构建 `dist/`。

构建只包含当前页面及其引用的文件。截图、旧方案、原始导入资料和未上架文章保留在本地，不上传。素材说明及许可保留在源码中，网页不展示来源附注。

```bash
python3 scripts/site.py check
python3 scripts/site.py build
python3 -m http.server 8766 --directory dist
```

推送 `main` 后，GitHub Actions 会重新构建并发布到 GitHub Pages。仓库已启用 Settings → Pages → GitHub Actions。

当前 GitHub 套餐不支持从私有仓库发布 Pages，作者已选择将源码仓库公开并使用 GitHub Pages。源码和网页均可公开访问，暂时不主动分享网站。构建会添加 `noindex` 与 `robots.txt`，暂不申请搜索收录；这不会给网页添加密码或访问限制。

后续改动检查后提交并推送：

```bash
python3 scripts/site.py check
git add <本次修改的文件>
git commit -m "描述本次修改"
git push origin main
```

内容和现有交互要求见 [AI产品知识库说明.md](AI产品知识库说明.md)。
