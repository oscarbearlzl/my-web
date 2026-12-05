# 修改日志

记录每次改动的**作用**与**位置**。新记录追加在最上方。

---

## 2026-11-22 · 按参考站（RainMorime 离线副本）重做视觉

用户提供了 `森雨 - RainMorime.html` + `森雨 - RainMorime_files/`。读取其 CSS 后得到真实设计令牌：底色 `#0d0d0d`、面板 `#1a1a1a`、灰色文字 `hsla(0,0%,78%,.8)`、薄荷绿 `#b2f2bb`、HUD 字体 `Dosis`、四角 2px 括角、极细横线。据此整体重做，不复制对方内容与品牌。

| 位置 | 作用 |
| --- | --- |
| `css/style.css`（整体重写） | 调色板从荧光绿改为近黑 + 浅灰 + 稀疏薄荷绿；标题改细字重 + 大字距；卡片/链接/空状态/页脚全部降低对比与发光。 |
| `css/style.css` `body::before` / `.scanlines` / `.vignette` | 参考站的 CRT 质感：中心极淡白光、1px 横向扫描线（每 4px）、边缘暗角。 |
| `css/style.css` `.hud-corner` / `.hud-side` / `.hud-ruler` | 四角 2px 薄荷绿括角（10px 内缩）、左右竖排小字、左右侧标尺刻度（76px / 118px 间隔）。 |
| `css/style.css` `.hud-label` / `.hud-sq` / `.ecg` | 顶部状态标签：薄荷绿小方块 + 等宽大写；右侧 `BIO-SIGNAL DETECTED` 加心电折线，`no-preference` 下播放描边动画，减少动效时保持完整线条。 |
| `css/style.css` `body.has-hud-cursor` | 细指针设备隐藏系统光标，交给四角 HUD 指针；触屏不受影响。 |
| `css/style.css` `#hex-bg` 相关 | 六边形网格线从绿色改为白色 4% 透明度；只有脉冲格子用薄荷绿，避免抢字。 |
| `css/style.css` `.blind` / `.scroll-progress` | 百叶窗改为 `#0b0b0b` 横向条 + 1px 白边；进度条改为 1px 薄荷绿。 |
| `index.html` `<head>` | `theme-color`、favicon 改为新底色/薄荷绿。 |
| `index.html` `.hud-frame` | 增加左右 `.hud-ruler` 标尺元素。 |
| `index.html` `.hero-top` | 换成 `STATUS MONITOR` 与 `BIO-SIGNAL DETECTED` + 内联 ECG SVG。 |
| `index.html` `.hero-foot` | 换成 `ID-BEAR-001` / `SCROLL TO EXPLORE` / `<span data-clock>` 实时时钟。 |
| `index.html` 关于我 | 引文加 `<br>`，避免「问题」被拆行。 |
| `js/ascii-animation.js` `COLORS` | BEAR 点阵从薄荷绿改为灰阶（最高 0.72 透明度），贴近参考站灰色大字；指针扰动时的字符变为薄荷绿，作为唯一强调色。 |
| `js/ascii-animation.js` 字号 `ch*1.12` | 字符块略微重叠，消掉点内部的横缝，让点更接近实心。 |
| `js/ascii-animation.js` 呼吸/坏点 | 呼吸幅度 0.18→0.10、坏点概率降低，保证远看仍是一个完整的 BEAR。 |
| `js/ascii-animation.js` 扫描带 / 括角 | 扫描光带改白色低透明度，指针括角改薄荷绿。 |
| `js/hexagons-matrix.js` | 网格线改白色、手机透明度 0.024；脉冲填充/字符/准星改薄荷绿并降低亮度。 |
| `js/magnetic-pointer.js` | 首次移动指针时给 `<body>` 加 `has-hud-cursor`，此时才隐藏系统光标，避免脚本未生效时没有光标。 |
| `js/main.js` | 新增 `[data-clock]` 本地时间显示，每秒刷新。 |
| `readme.md` | 补充参考站文件位置、实际取色表、HUD 元素清单、自定义指针说明。 |

### 验证

- 390×844（DPR 2）：`overflow=false`，点阵 359×130，时钟正常，`cursor:none`，HUD 指针 30px，无 console 异常。
- 1440×1000：首页、关于、项目、链接四屏截图核对；心电折线可见，标尺/括角/状态标签位置正常。
- 旧功能未回退：导航、百叶窗、磁吸、减少动效逻辑未改动（仅改颜色与样式）。

---

## 2026-11-22 · 收尾、验证与清理

| 位置 | 作用 |
| --- | --- |
| `index.html` `<head>` | 加 `color-scheme: dark`、内联 SVG favicon（菱形，无外部请求）。 |
| `index.html` `<head>` | 加 `<noscript>` 样式：无 JS 时 `.reveal` 全部可见、隐藏 canvas 与百叶窗、显示 ASCII 备用字样。 |
| `index.html` `<body>` 开头 | 加「跳到主要内容」链接，聚焦时出现在左上角。 |
| `index.html` `<main>` | 加 `tabindex="-1"`，让跳转链接能把焦点落到主内容。 |
| `index.html` 关于我侧栏 | **删除**之前自拟的 `ROLE / OIer · 整活选手` 徽章，避免编造个人信息；只保留原文有的 `STATUS / 平时不在线`。 |
| `css/style.css` `.skip-link` | 跳转链接的样式。 |
| `css/style.css` `@media (max-width: 960px)` | 侧栏改为单列纵向排列（删掉 ROLE 后原两列布局会留空半格）。 |
| `css/style.css` 减少动效媒体查询 | 补 `animation-delay: 0s` / `transition-delay: 0s`，避免开了减少动效后首屏还要等延迟。 |
| `js/main.js` `setActive()` | 同步 `aria-current="page"`，便于读屏识别当前板块。 |
| `js/main.js` 导航点击 | 保留 Ctrl / Cmd / Shift / Alt / 中键的默认行为（可新标签打开）。 |
| `js/main.js` `commit()` | `pushState` 包 try/catch；`file://` 下若被拒绝则退回 `location.hash`，避免整段交互报错。 |
| `js/hexagons-matrix.js` `drawBase()` | 窄屏（<700px）把网格线透明度从 0.065 降到 0.045，避免手机背景太抢字。 |
| `js/hexagons-matrix.js` 数据字符 | 字号 11→10、透明度 0.5→0.34，减少漂浮字母的干扰。 |
| `js/ascii-animation.js` `COLORS` | 点阵高亮色从偏白调回薄荷绿，降低刺眼感。 |

### 验证记录（无头 Chrome + CDP）

- 控制台与 `Runtime.exceptionThrown`：**0 错误**。
- 1440×900：导航点击「关于我」→ 百叶窗遮罩（`blinds is-on`、`busy=true`）→ 遮罩期间滚动 → 打开 → 落在 `#about`，滚动位置 837，导航高亮正确。
- 指针移到导航项：磁吸 `translate3d(3.12px, 1.7px, 0)`，HUD 括角吸附为 75×57。
- 移动端 390×844（DPR 2）：`overflow=false`，点阵 367×133，简介完整，无横向滚动。
- `prefers-reduced-motion: reduce`：13 个入场元素全部 `is-in`，HUD 指针不创建，百叶窗不播放。
- 已删除测试产物：`_shot_*.png`、`_crop*.png`、`_small.png`、`_measure*`、`_cdp*.js`、`_dump.txt`、`_about_*.txt`、`_chrome*` 临时配置目录、`js/_measure.js`。

---

## 2026-11-22 · 首页点阵返工（重点）

| 位置 | 作用 |
| --- | --- |
| `js/ascii-animation.js`（整体重写） | 第一版把 `BEAR` 当普通文字画到离屏 canvas 再采样，手机上只剩 7 行字符，四个字母糊成四条竖条。 |
| 同上 `GLYPHS` / `buildDots()` | 改成真正的 **5×7 点阵字形**：B/E/A/R 各 5×7 位图，每个「点」渲染成 3×2 个 `█` 字符块。 |
| 同上 `COLS=91`、`ROWS=22` | 网格固定 91×22，字符宽度随屏幕自动算，点阵宽高比锁死，不再被拉伸。 |
| 同上 `drawDots()` | 每个点有呼吸亮度、随机坏点、扫描光带；指针靠近时字符溶解成 `01<>[]{}/\\|+*#%$&`；入场按列擦除。 |
| 同上 点块坐标 `(d.x + 0.66 + xx*0.84)` | 3 列字符轻微重叠，消掉点块内部的竖缝，让点看起来是实心方块。 |
| `css/style.css` `#ascii-bear` | 回退 `aspect-ratio` 改为 2.76 / 1，与 91×22 网格一致，避免 JS 加载前跳版。 |

结果：桌面与 390px 手机都能直接读出 BEAR；每颗「点」由 6 个字符组成，放大可见字符块。

---

## 2026-11-22 · 五个参考效果的接入

用户在第二次消息提供了 5 个仓库；机器当时无法访问 GitHub，用户手动克隆到 `_refs/` 后，按源码逐个对照重写。

| 位置 | 作用 |
| --- | --- |
| `js/ascii-animation.js` | 对应 `_refs/015-ascii-animation`：原版是 GIF→三级 ASCII 轮播；这里改为 BEAR 点阵（见上一节）。 |
| `js/hexagons-matrix.js` | 对应 `_refs/012-hexagons-matrix`：原版是 SVG 六边形描边后向中心收缩的加载动画；这里改为常驻 canvas 背景：六边形网格 + 指针 175px 范围高亮 + 下扫光带 + 随机数据脉冲（1.6–3s 生命期）。 |
| `js/magnetic-pointer.js` | 对应 `_refs/018-magnetic-pointer`：保留原版「四角 HUD 指针 + 吸附目标 + 尺寸变化」的核心；新增对 `[data-magnetic]` 元素的轻微位移（最大 18px），以及链接卡片跟随指针的 `--mx/--my` 柔光。 |
| `js/window-blinds.js` | 对应 `_refs/020-window-blinds`：原版是横向图片条随滚动展开；这里改为 9 条横向百叶窗，点击导航时 `rotateX(90°→0°)` 依次合上，滚动后反向打开，用 Web Animations API 实现，无 GSAP。 |
| `js/jump-animation.js` | 对应 `_refs/006-jump-animation`：原版是加载遮罩后跳页；这里改为 IntersectionObserver 驱动的板块进场，`cubic-bezier(.18,1.45,.32,1)` 回弹上跳，同父级依次延迟 70ms。 |
| `css/style.css` `.blinds/.blind` | 百叶窗的 3D 透视、横向条、边框与阴影。 |
| `css/style.css` `.hud-cursor` | 四角括角的固定定位、尺寸过渡。 |

原仓库的 GSAP / Lenis / gifuct-js 依赖全部去掉，保证零依赖。

---

## 2026-11-22 · 设计与交互迭代

| 位置 | 作用 |
| --- | --- |
| `js/ascii-animation.js` 初版 | 先做的是「字体遮罩 + 字符密度」方案；桌面可用，但移动端无法辨认，已整体替换。 |
| `js/main.js` `go()` / `WindowBlinds.transitionTo()` | 百叶窗播放期间禁止重复点击；遮罩完全合上后才滚动，避免看到跳变。 |
| `js/main.js` 首屏 hash | 带 `#about` 等 hash 打开时，加载后按顶栏高度校正滚动位置。 |
| `js/main.js` 折叠面板 | 「深度好文」同时只展开一个分类。 |
| `js/main.js` 滚动进度 | 顶部 2px 渐变进度条；滚动超过 8px 给顶栏加 `.is-scrolled`。 |
| `js/magnetic-pointer.js` 指针实现 | 先写的是元素磁吸；后来补上原版的四角 HUD 指针，二者并存。 |
| `css/style.css` `.plain-list` | 宽屏两列、手机一列；条目用 `▸`。 |
| `css/style.css` `.read-list` | 宽屏两列、手机一列，链接下划线用 `background-size` 动画。 |
| `css/style.css` `.empty-state` | 「NO DATA」描边大字 + 网格 + 闪烁光标，作为项目空状态。 |
| `css/style.css` `.link-card` | 2×2 卡片；hover 时边框、箭头、指针柔光变化。 |

---

## 2026-11-22 · 基础页面

| 位置 | 作用 |
| --- | --- |
| `readme.md` | 新建。把对话中确认的需求整理成需求文档（结构、内容、特效对应、验收）。后续又按实际实现补写「五个参考效果的落地」「运行与部署」等。 |
| `log.md` | 新建。本修改日志。 |
| `index.html` | 新建。固定顶栏（熊仔良 / BEAR + 关于我 / 我的项目 / 相关链接）、首页 hero、三个板块、页脚；所有外链 `target="_blank"` + `rel="noopener noreferrer"`。 |
| `css/style.css` | 新建。深色 HUD 设计系统（颜色变量、扫描线、暗角、四角框、顶栏、hero、关于、项目、链接、页脚、响应式、减少动效）。 |
| `js/window-blinds.js` | 新建。创建 9 条百叶窗 DOM；`window.WindowBlinds.transitionTo(callback)` 对外接口；减少动效时直接执行回调。 |
| `js/main.js` | 新建。导航点击、hash 跳转、`popstate`、当前板块观察器、进度条、折叠面板。 |
| `js/jump-animation.js` | 新建。`.reveal` 的进场观察器；无 IO 或减少动效时直接显示。 |
| `js/hexagons-matrix.js` | 新建。六边形网格背景；`build()` 生成网格并缓存到离屏 canvas，每帧只画动态格子。 |
| `js/magnetic-pointer.js` | 新建。HUD 指针 + 元素磁吸 + 链接卡片柔光。 |
| `js/ascii-animation.js` | 新建（后重写）。首页 BEAR 点阵。 |

### 初始化时的环境备注

- 工作目录原本**不存在** `readme.md`；按用户指示，依据对话内容代写。
- 当时机器无法直连 GitHub / raimmorime.com，参考仓库由用户克隆到 `_refs/`。
- 参考站点无法访问，HUD 风格按「深色、荧光绿、细线框、扫描线」的方向实现。
