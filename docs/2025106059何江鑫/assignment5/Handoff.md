# 交接说明 · Handoff

> 本文件说明项目在哪里、怎么跑、怎么改、怎么上线，供他人接手或日后回顾时快速上手。

## 一、项目位置

- 本地仓库：`D:\娱乐\spiral-of-silence\repo`
- 站点目录：`docs/2025106059何江鑫/assignment5/`
- GitHub 仓库：`hhhjjx/hhhjjx.github.io`
- 线上地址：https://hhhjjx.github.io/2025106059何江鑫/assignment5/

## 二、⚠️ 最重要的部署规则

该仓库的 GitHub Pages 部署源是 **main 分支的 `/docs` 目录**，不是仓库根目录。

- **必须改 `docs/` 下的文件**，推送后线上才会更新；
- 改仓库根目录下的同名文件**不会生效**（此前踩过坑：改动推上去但线上一直是旧版）；
- 提交并推送后，等待 1–2 分钟让 Pages 重新构建，再用浏览器 `Ctrl+F5` 强刷验证。

推送命令（在非交互环境用内置 Git）：
```bash
git add -A
git commit -m "更新说明"
git push origin organize-assignments:main
```

## 三、内容更新指引

| 想改什么 | 改哪里 |
|---|---|
| 姓名 / 学号 / 邮箱 / 简介 | `info.md`（数据源）→ 同步到 `index.html` |
| 技能表述 | `Skills.md` → 同步到 `index.html` 技能区块 |
| 新增 / 删除作品 | `index01.html` 卡片、`index02~05.html` 详情、各页上下篇导航，以及 `Readme.md` 目录结构 |
| 配色 / 字体 / 间距 | `css/style.css` 顶部的 CSS 变量（色板、字体、字阶集中定义） |
| 交互行为 | `js/main.js`（导航 / 入场 / 筛选 / 复制 / 星星彩蛋） |
| 首页动态渲染 | `js/ambient.js`（视差、星屑、墨鸟） |
| 流萤 / 墨涟漪 / 小墨灵 | `js/spirit.js`（首页、`index01`、`index08` 引入） |
| 小猫接星星 | `js/game.js` + `index.html` 的 `#game` 区块（独立页 `index06.html`） |
| 3D 环形画廊 | `js/gallery3d.js` + `index.html` 的 `#gallery3d` 区块（独立页 `index07.html`） |
| 3D 圣诞礼物树 | `js/xmas3d.js` + `index.html` 的 `#xmas` 区块与 `#xmasModal`（独立页 `index08.html` 复用同一脚本） |
| 灵趣元素样式 | `css/style.css` 末尾「纸上灵趣」一节 |

## 四、文档索引

| 文档 | 作用 | 对应评分 |
|---|---|---|
| `Readme.md` | 说明书：项目简介、目录、运行、部署 | 说明书（5 分） |
| `Plan.md` | 项目计划：阶段、排期、依赖关系 | 项目计划（5 分） |
| `Design.md` | 设计规范：色板、字体、组件、动效、响应式 | 设计规范（5 分） |
| `Brief.md` | 任务书：问题、目标、用户 | 其它 |
| `PRD.md` | 产品需求：功能清单、任务流程 | 其它 |
| `Skills.md` | 技能清单 | 其它 |
| `Agent.md` | 人机协作行为准则 | 其它 |
| `info.md` | 简历信息数据源 | 数据 |
| `讲稿.md` | 汇报展示讲稿（8 步流程 + 时间分配 + Q&A） | 汇报展示（20 分） |

## 五、已知事项

- 首页 Hero 右侧为拍立得小猫照片（`assets/cat.jpg`）+ 手写批注 + 朱砂「喵」角标；如需更换照片，替换该文件或改 `index.html` 的 `.polaroid` 区块即可。
- 邮箱已替换为真实地址 `2662795539@qq.com`，联系区同时展示明文并支持一键复制。
- 3D 圣诞礼物树已内嵌在首页 `#xmas`（Hero 正下方），`index08.html` 保留为可独立访问的完整版；两处共用 `js/xmas3d.js` 与同一套 DOM id。各页导航的「圣诞树」均指向 `index.html#xmas`。
- 性能约定：`xmas3d.js` 只在接近视口时初始化、进入视口才逐帧渲染，`gallery3d.js` 同样只在视口内渲染 —— 改这两个脚本时不要退回无条件 `requestAnimationFrame` 循环，否则首页同时跑两个 WebGL 场景会变卡。
- 灵趣层（流萤 / 墨涟漪 / 小墨灵）挂在 `main` 之下的 `z-index:0` 固定画布，内容层为 `z-index:1`；新增全屏浮层时注意层级不要低于 2。
- 测试基线：桌面 1280×900 与 390px 窄屏下全部页面零 JS 错误、无横向溢出；首页需验证圣诞树可拖拽旋转 / 俯仰、点击礼物盒弹出弹窗、滚出视口后渲染休眠。改动后应重新跑一遍。
