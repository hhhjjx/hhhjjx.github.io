# 个人简历与作品集网站 · README

## 项目简介

新媒体交互设计课程期末大作业（assignment5）。一个静态个人网站，包含个人简历与作品集两部分，用于集中展示作者信息与本课程四次作业成果。

- **作者**：何江鑫
- **学号**：2025106059
- **技术栈**：原生 HTML / CSS / JavaScript（无框架、无构建、无外部依赖）
- **视觉风格**：暖色纸感 / 手作
- **在线地址**：https://hhhjjx.github.io/2025106059何江鑫/assignment5/

## 目录结构

```
assignment5/
├── index.html          # 首页 · 个人简历
├── index01.html        # 作品集总览（分类筛选）
├── index02.html        # 作品1 · 《活着》一分钟解读
├── index03.html        # 作品2 · 我的个人灵感库
├── index04.html        # 作品3 · 谁定义了真相？
├── index05.html        # 作品4 · 沉默的螺旋
├── css/style.css       # 全站样式与响应式
├── js/main.js          # 全站交互脚本
├── Readme.md           # 说明书（本文件）
├── Brief.md            # 任务书
├── PRD.md              # 产品需求文档
├── Plan.md             # 项目计划
├── Design.md           # 设计规范
├── Skills.md           # 技能清单
├── Agent.md            # Agent 行为准则
├── Handoff.md          # 交接说明
├── info.md             # 简历信息数据源
├── 如何换照片.md       # 照片自助替换说明
└── 讲稿.md             # 汇报展示讲稿
```

## 文档索引

| 文档 | 作用 | 对应评分项 |
|---|---|---|
| Readme.md | 说明书 | 项目文档 · 说明书（5 分） |
| Plan.md | 项目计划 | 项目文档 · 项目计划（5 分） |
| Design.md | 设计规范 | 项目文档 · 设计规范（5 分） |
| Brief.md / PRD.md / Skills.md / Agent.md / Handoff.md | 任务书、需求、技能、协作准则、交接说明 | 项目文档 · 其它 |
| info.md | 简历信息数据源 | 数据 |
| 讲稿.md | 汇报讲稿 | 汇报展示（20 分） |

## 本地运行

无需安装任何依赖。两种查看方式：

1. 直接双击 `index.html` 用浏览器打开；
2. 或在本目录启动静态服务器：

```bash
python -m http.server 8000
```

然后访问 `http://localhost:8000/`。

## 交互功能

- 响应式布局：桌面 / 平板 / 手机三档，390px 窄屏无横向溢出
- 作品分类筛选：视频 / 交互设计 / 视觉设计，带实时结果计数
- 滚动入场动效、导航滚动高亮、顶部滚动进度条
- 课程实践时间线：点击条目展开详情与在线链接
- 星星手作装饰：可点击/键盘触发的点亮彩蛋动效
- 邮箱一键复制（含失败兜底）
- 移动端汉堡菜单
- 键盘可达、支持 `prefers-reduced-motion` 无障碍偏好
- 照片位自助替换：覆盖 `assets/photo.jpg` 即可，无需改代码

## 部署说明

本项目位于 GitHub Pages 仓库 `hhhjjx/hhhjjx.github.io`。该仓库 Pages 部署源为 **main 分支的 `/docs` 目录**，因此本站文件需放在 `docs/2025106059何江鑫/assignment5/` 下才会生效；修改仓库根目录不会更新线上站点。
