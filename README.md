# Kinetic 3D Portfolio Kit (`v2.0` Flagship Edition)

**MotionSites / Awwwards / 60fps.design 风格 · 零 AI 味 · 全专业通用 3D 交互个人作品集复刻指南与 Agent Skill 套件**

👉 **在线实测 Demo（大三视觉传达与交互设计）**：https://smile-1224.github.io/kinetic-3d-portfolio/

本仓库整合了一套围绕 **直观、美观、炫酷、科技感、人性化设计** 五大维度的个人数字展厅构建体系，通过 **专业前置诊断 + 5 大跨学科赛道自适应 + 6 大多样化卡通形象定制**，服务于视觉设计、产品/金融商科、人文传媒、医学法律教育、工科硬科技以及大三/应届求职毕业生。

---

## v2.0 旗舰版核心亮点

- **活体多表情 3D 人物（Living Portrait）**：同形象 3 态透明抠图（`calm` / `wink` / `wow`）无缝交叉淡入淡出，支持鼠标追踪、悬停惊喜、点击快门闪光 + 拍立得相纸同步、3 档棚拍光效联动与 Web Audio 物理微声效。
- **4 形态 3D 空间作品展台**：支持 `🌀 3D 环形剧场` / `◈ 3D 景深扇廊` / `◫ 3D 斜向片廊`（悬停 60fps 物理抽离抬升）/ `⊞ 网格平铺` 一键切换，C 位支持 180° 翻转参数面与色值复制，展台环境光随作品主色实时联动。
- **全屏沉浸式三幕电影画报展厅**：Act I 全幅聚光灯 + 大字杂志 KPI + 多图分镜胶片切换；Act II Locomotive 左侧粘性档案 + 5 章节 Scroll-Spy 目录 + 右侧 Behance 全幅画板；Act III 底部巨幕下一作品无缝切换（严格单滚动条）。
- **macOS 底部高斯磁吸放大 Dock + 60fps 滚轮数字翻牌 + 灵动变形按钮**：桌面端 60fps 物理磁吸放大与提示气泡，所有指标/展台计数采用机械滚轮翻牌，复制类按钮原地弹性变形为翡翠绿 `✓ 已复制`。
- **交互实验室 + 创意彩蛋双卡区**：3 形态 3D 几何体（晶体棱镜/流体环结/建筑魔方）双帘调色台 + Verlet 物理 3D 甩动工牌 + **大牌海报字体试衣间 (Font In Logo)** + **霓虹手绘涂鸦板 (Interactive Doodle)**。
- **Top 3 门面作品 3D 影棚级渲染封面 + 多图分镜**：告别全站纯平面 SVG，首屏 C 位与核心代表作采用 `1280×800` 高定 3D 影棚实拍渲染图与 3 帧分镜组合。

---

## 目录一览

1. **[kinetic-3d-portfolio/](./kinetic-3d-portfolio/SKILL.md)**（及一键上传分享包 **[kinetic-3d-portfolio-skill.zip](./kinetic-3d-portfolio-skill.zip)**）  
   标准跨平台 Agent Skill（兼容 **Antigravity / Gemini / Claude Code / Codex / Cursor / LearnMotion**）：
   - `SKILL.md`：v2.0 旗舰 6 步工作流与全量避坑红线
   - `references/avatar-and-props-prompts.md`：6 种卡通角色风格、活体多表情配方、5 行业 20 件悬浮道具 & Top 3 3D 影棚封面 Prompt
   - `references/design-tokens-and-css.md`：`Kanit` + `Playfair Display` + `Syne` 字体、5 套行业配色、斜向 3D 片廊、全屏三幕展厅与 macOS Dock CSS 规范
   - `references/interactive-engines.md`：WebGL 流体、3D 多形态展台、活体表情、滚轮翻牌、macOS Dock、字体试衣间与霓虹涂鸦板引擎蓝图
   - `scripts/cutout_avatar_rgba.py`：纯黑棚拍渲染图一键去黑底透明 PNG 抠图脚本
   - `scripts/audit_portfolio.py`：PNG/JPG/SVG 资产完整性、`overflow-x: clip` 与隐私脱敏审计脚本
2. **[examples/junior-designer-demo/](./examples/junior-designer-demo/index.html)**  
   **大三视觉与交互设计全量旗舰实测 Demo**（在线预览：https://smile-1224.github.io/kinetic-3d-portfolio/），已通过 26 项视觉资源审计（0 错误、0 隐私泄露）。
3. **[MotionSites风格_3D科技感个人作品集_复刻提示词与Skill全套指南.docx](./MotionSites%E9%A3%8E%E6%A0%BC_3D%E7%A7%91%E6%8A%80%E6%84%9F%E4%B8%AA%E4%BA%BA%E4%BD%9C%E5%93%81%E9%9B%86_%E5%A4%8D%E5%88%BB%E6%8F%90%E7%A4%BA%E8%AF%8D%E4%B8%8ESkill%E5%85%A8%E5%A5%97%E6%8C%87%E5%8D%97.docx)**  
   配套 Word 教程指南文档。

---

## 快速安装与使用 Skill

1. **导入 Skill**：将 `kinetic-3d-portfolio/` 文件夹复制到：
   - **项目级（推荐团队复用）**：`<你的项目>/.agents/skills/kinetic-3d-portfolio/`
   - **全局通用**：`~/.gemini/config/skills/`（Antigravity/Gemini）或 `~/.claude/skills/`（Claude Code/Codex）或 `~/.cursor/skills/`（Cursor）
   - **在线 Vibe Coding 平台（如 LearnMotion）**：直接上传 `kinetic-3d-portfolio/SKILL.md` 与您的个人照片/3D 头像即可。
2. **在对话中输入**（示例）：
   > *“请使用 `kinetic-3d-portfolio` 技能为我搭建 v2.0 个人作品集。我是【视觉设计 / 金融分析 / 临床医学 / 软件工程】大三学生，想找【暑期实习 / 商业合作】。这是我的照片，帮我定制成【盲盒黏土 3D / 日系赛璐璐 / 轻奢商务风】活体多表情形象，并配备 4 形态 3D 展台、全屏三幕案例展厅、macOS 磁吸 Dock 与符合我专业的交互实验室。”*
