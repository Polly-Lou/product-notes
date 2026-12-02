# polly 的 AI 产品手记

页眉、页脚、开屏署名和浏览器标题统一使用「polly 的 AI 产品手记」，暂不显示 Logo。开屏与首页的互动字样仍是 Product Notes。

网站保持本地 HTML，打开 `index.html` 或通过本地预览服务访问即可。默认淡黄色浅色主题；手动切换后会记住选择。

网站源码位于 `https://github.com/Polly-Lou/product-notes`，预览入口为 `https://polly-lou.github.io/product-notes/`。由于当前套餐不支持私有仓库的 Pages，用户已明确选择公开仓库，暂时不主动分享网站。源码与网页均可公开访问，网页暂不申请搜索收录。使用 `site.json` 与 `scripts/site.py` 检查并构建当前正式网站；推送 `main` 后自动发布，过程文件留在本地。

首页是统一的分类入口：知识与思考、资源收藏及关于我在同一页展示。导航里的知识与思考、资源收藏直接定位首页对应区域，不再经过一级聚合目录页。分类点击进入自己的目录页，再点击文章进入完整正文。

| 分类 | 目录页 | 当前内容 |
| --- | --- | --- |
| AI 知识 | `sections/fundamentals.html` | Agent Harness 指南、Token 计费规则与降本方案（含按币种整理的价格快照） |
| AI 产品拆解 | `sections/cases.html` | Grok Bot 机制拆解：资源归属、Agent 分工、Bot 记忆、上下文与协作 |
| 产品感悟 | `sections/reflections.html` | 策略思考、AI 策略 PM 实习感悟 |
| Skills 推荐 | `sections/skills.html` | 待添加 |
| 学习书签 | `sections/links.html` | Oil Book、Zero2Agent |
| 关于我 | `sections/about.html` | 经历与能力待填写 |

首次进入或刷新首页会播放 Product Notes 入场动效与 Mina 头像，无跳过按钮。返回首页、站内返回和浏览器后退不播放开屏；返回后再次刷新首页仍会播放。分类页只在顶部提供返回首页入口；文章页只在顶部提供返回目录入口。

开屏结束后，首页第一部分是可交互的 Product Notes 字样：鼠标经过时，附近字母以弹簧动效变成开屏里的 3D 图标，移开后还原。手机触碰字母也可触发，竖向滑动不受阻。首屏下缘露出分类入口，并提供“向下探索”链接；下方依次是知识与思考、资源收藏和关于我。减少动态效果时保留静态文字，字样滚出屏幕或动画稳定后停止逐帧计算。

首页不显示文章列表或正文，不使用目录弹窗，也不展示或加载 3D 书。文章页面不展示来源附注、原帖链接、参考资料区或引用编号；学习书签中的站点链接作为收藏内容保留。

全站底色、字标、页眉和控件共用 `ai-pm-assets/site-theme.css`、`wordmark.css`；主题切换和文章目录跟随由 `site-controls.js` 处理。分类页在页眉返回首页，文章页在同一位置返回所属分类。文章共用 `article.css`：宽屏侧栏目录、窄屏顶部目录、编号章节、重点框；专题样式只管表格、图解和回放。首页卡片和动画继续使用 `home.css`、`home.js`、`type-intro.*`、`type-lens.*`。

增加文章时，在相应目录页添加一条 `a.entry`，链接指向独立的文章 HTML，并更新目录页与首页卡片的数量。Skills 与个人经历只填写真实使用和经历，不用占位文案冒充经验。

旧的 `sections/knowledge.html`、`sections/resources.html` 保留为兼容跳转，自动回到首页相应区域。PRD 文章及旧版 3D 书文件保留作历史素材，当前首页不引用。素材许可证保留在资产目录，页面不展示来源标注。

Harness 文章位于 `notes/harness.html`，专题样式位于 `ai-pm-assets/harness-guide.css`。通用图解与三种教学回放均保留在本地文件中；OLA 专属实现、案例和对照项已移除，不依赖原先 8174 端口的服务。
