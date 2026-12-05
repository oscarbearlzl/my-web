# 熊仔良 · 个人介绍网站

纯静态、无构建、无外部依赖的个人介绍页。双击 `index.html` 即可打开；所有资源都是本地文件，不请求任何 CDN。

## 1. 页面结构（单页 + 锚点导航）

| 导航 | 锚点 | 内容 |
| --- | --- | --- |
| 熊仔良 / BEAR | `#home` | 居中的「BEAR」字符点阵、昵称、一句话简介 |
| 关于我 | `#about` | 游戏口味、团队、小东西、深度好文（46 篇，可折叠） |
| 我的项目 | `#projects` | 空状态：「NO DATA / 暂无项目，敬请期待」 |
| 相关链接 | `#links` | 洛谷 / Bilibili / GitHub / 邮箱 |

## 2. 内容来源

- 昵称：**熊仔良**
- 简介：冷知识：bear良是我的小号，但是我忘记密码了......
- 关于我正文来自 `U728158 about me - 洛谷.html`（洛谷 U728158 页面）：
  - 「前半段」：游戏口味、团队、小东西
  - 「深度好文」：按原文分类的 46 篇文章链接
  - 团队：136疯了(^-)d b(-^) → <https://www.luogu.com.cn/team/121037>
  - 小东西：<https://oscarbearlzl.lanzouv.com/b01bje6hlg>，密码 `bear`
- 相关链接：
  - 洛谷 <https://www.luogu.com.cn/user/1426318>（oscarbearlzl，UID 1426318）
  - Bilibili <https://space.bilibili.com/522900403>
  - GitHub <https://github.com/oscarbearlzl>
  - 邮箱 <oscarbearlzl@qq.com>
- 我的项目：用户要求留空，因此只显示空状态。

页面里其余英文小字（`// PERSONAL PAGE`、`ASCII / 001`、`SYS // PERSONAL_SITE`、`SCROLL TO EXPLORE`、`MODE / HUD · FONT / MICROSOFT YAHEI`、页脚 `STATIC SITE · NO TRACKING` 等）都是 HUD 装饰文案，不包含个人事实描述。

## 3. 视觉与字体

参考站已由用户保存在 `森雨 - RainMorime.html`（配套 `森雨 - RainMorime_files/`），按它的实际 CSS 取色：

| 角色 | 值 |
| --- | --- |
| 页面底色 | `#0d0d0d` |
| 面板底色 | `#121212` |
| 主文字 | `#e6e6e6` / `#b4b4b4` |
| 次要文字 | `#8a8a8a` / `#5a5a5a` |
| 薄荷绿强调 | `#b2f2bb`（只用于状态点、心电线、当前导航、链接 hover） |
| 描边 | `rgba(255,255,255,.06)` ~ `.24` |

- 正文字体：**微软雅黑**（`"Microsoft YaHei", "微软雅黑"`），中文标题用 `Microsoft YaHei Light` 的细字重 + 大字距。
- HUD 小字（状态、编号、时间、`DATA-Ø01` 等）用 `Consolas` 等宽，字号 8–10px、字距 0.2em 左右，对齐参考站的 `Dosis` 小标签气质。
- 首页点阵的 `█` 字符使用等宽字体绘制，属于图形，不参与正文。
- 背景为 `#0d0d0d` + 极淡的白色六边形网格 + 1px 横向扫描线 + 暗角；绿色只出现在随机数据脉冲上。
- HUD 元素：四角薄荷绿括角、左右标尺刻度、左右竖排小字、顶部 `STATUS MONITOR` / `BIO-SIGNAL DETECTED` + 心电折线、底部 `ID-BEAR-001` / `SCROLL TO EXPLORE` / 实时时钟。
- 自定义指针：细指针设备上隐藏系统光标，改用四角 HUD 指针；靠近导航/链接时自动吸附并放大。

## 4. 五个参考效果的落地

| 参考仓库 | 原效果 | 本站落地 | 文件 |
| --- | --- | --- | --- |
| `015-ascii-animation` | 把 GIF 逐帧转成 ASCII 文本并轮播 | 首页「BEAR」字符点阵：5×7 点阵字形，每个点亮成 3×2 个 `█` 字符块；带呼吸、扫描光带、指针溶解、入场从左到右擦除 | `js/ascii-animation.js` |
| `012-hexagons-matrix` | SVG 六边形逐个描边、再向中心收缩的加载动画 | 全站固定背景：canvas 六边形网格；指针靠近时高亮、扫过一条光带、随机格子脉冲并闪出 `0/1/<>` 字符 | `js/hexagons-matrix.js` |
| `018-magnetic-pointer` | 跟随指针的四角 HUD 括角，靠近目标时放大并吸附 | 同样保留四角 HUD 指针，吸附到导航 / 链接 / 按钮（`data-magnetic`）；同时让这些元素产生轻微磁吸位移 | `js/magnetic-pointer.js`、`.hud-cursor` |
| `020-window-blinds` | 横向百叶窗式图片条，随滚动展开 | 点击导航切换板块时，全屏横向百叶窗依次翻转遮住页面 → 滚动 → 反向打开 | `js/window-blinds.js`、`.blinds` |
| `006-jump-animation` | 加载遮罩盖住页面后跳转 | 板块内容进入视口时，带回弹地向上「跳」入，逐项错开 | `js/jump-animation.js`、`.reveal` |

原仓库使用了 GSAP / Lenis / gifuct-js 等依赖；本站为了「双击即开、零依赖」，全部用原生 JS + Canvas + Web Animations API 重写。参考源码保留在 `_refs/` 内，方便对照。

## 5. 文件结构

```
index.html                 页面结构（导航、四个板块、页脚、noscript 回退）
css/style.css              全部样式（HUD、配色、响应式、动效、无障碍）
js/main.js                 导航、百叶窗调度、滚动进度、折叠面板、当前板块高亮
js/ascii-animation.js      BEAR 字符点阵
js/hexagons-matrix.js      六边形矩阵背景
js/magnetic-pointer.js     HUD 指针 + 元素磁吸
js/window-blinds.js        横向百叶窗转场
js/jump-animation.js       滚动进场动画
readme.md                  本文件
log.md                     修改日志（作用 + 位置）
_refs/                     5 个参考仓库（仅作对照，页面不引用）
森雨 - RainMorime.html     参考站离线副本（仅作对照）
森雨 - RainMorime_files/   参考站离线资源（仅作对照）
```

## 6. 运行与部署

- 本地：双击 `index.html`；或 `python -m http.server 8000` 后访问 `http://localhost:8000/`。
- 部署：把 `index.html`、`css/`、`js/` 上传到任意静态托管即可；不需要 Node、不需要构建。`_refs/` 可以不上传。

## 7. 细节与验收

- 导航四个板块可互相切换，切换时播放百叶窗；浏览器前进/后退正常（`pushState` + `popstate`）。
- 当前板块在导航中高亮（`aria-current="page"`）。
- 首页右下角时钟为本地时间，每秒刷新。
- 细指针设备上使用四角 HUD 指针，系统光标隐藏；触屏设备保留系统光标。
- 尊重 `prefers-reduced-motion`：关闭 HUD 指针、点阵动画、百叶窗与进场动画，直接定位。
- 键盘可访问：跳转链接、`:focus-visible`、折叠面板原生 `<details>`。
- 移动端（390px）无横向溢出，导航、卡片、点阵均可用。
- 没有 JS 时：内容全部可见（`<noscript>` 里覆盖 `.reveal`），首页显示 ASCII 备用字样。
- 空状态、占位文案都集中在一处，后续替换项目时只改 `#projects` 区块。

## 8. 待补充

- 「我的项目」列表（用户暂未提供项目，需要时把 `.empty-state` 换成项目卡片即可）。
