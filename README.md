# ReadCraft · 分级阅读工坊

> **基于确定性语言学可读性度量与 CEFR 词表的“改写—校验—修正”多步闭环 Agent 应用**

ReadCraft 面向英语/二语教学（TESOL/SLA）与外语学习者，解决通用大语言模型直接改写阅读材料时常见的**“看似变短、实则超纲、难度失控”**痛点。系统将确定性计算语言学工具（Flesch-Kincaid 可读性、CAF 句法复杂度、词形还原与 CEFR A1–C2 词频分布）嵌入多步 Agent 闭环，先量化诊断，再生成改写，若校验不达标则自动向模型回传精确违规项与超纲词列表进行定向精修。

---

## 核心功能亮点

1. **确定性英语语言学度量引擎（零幻觉计算）**
   - **可读性公式**：精确计算 Flesch-Kincaid 年级指数（FKGL）与 Flesch 阅读易度（FRE），内置英语静默 `-e` / 音节 `-le` 规则与异常词音节表。
   - **CAF 句法与词汇复杂度**：平均句长（MLS）、从句密度（Subordination Ratio）、被动语态占比、Guiraud 词根型例比（Root TTR）、实词密度（Lexical Density）。
   - **CEFR A1–C2 词汇分级与词形还原**：内嵌全字母表 A1–C2 词汇库及不规则/规则词形还原器（Lemmatizer），实时计算目标级词汇覆盖率与超纲词清单。

2. **五步闭环校验 Agent（可观测工具调用日志）**
   - `STEP 01 原文诊断` → `STEP 02 初次改写` → `STEP 03 确定性指标校验` → `STEP 04 定向偏差修正` → `STEP 05 配套教研包生成`。
   - 内置**可展开的工具调用终端日志**，直观展示第 1 轮违规项如何被回传给模型并驱动第 2 轮合规收敛。

3. **二语习得「输入强化（Input Enhancement）」交互阅读器**
   - 原文 vs. 分级版双栏对照，支持一键切换高亮：**超纲词（CEFR）**、**目标级 i+1 核心词**、**逻辑连接词（Discourse Markers）**、**从句与被动结构**。
   - **点词查义 + 持久化生词本**：点击任意单词弹出语言学卡片（词元、CEFR 等级、音节数、语境释义），一键收藏至浏览器 `localStorage` 生词本（支持复习计数与 CSV 导出）。

4. **可视化语言学看板与方法论批判提示**
   - 自定义 SVG **五维语言学特征雷达图**（阅读易度、短句友好度、目标词覆盖率、句法低负荷、核心信息保留）。
   - **CEFR A1–C2 分布对比柱状图**、**Agent 收敛轨迹卡**、**超纲词迁移审计**，并附带“指标效度批判提示”，呼应语言学研究“数字 ≠ 理解效度”的方法论原则。

5. **一键教研导出与学术诚信声明**
   - 支持导出**可打印课堂讲义（HTML/PDF）**、**Markdown 完整教案**、**JSON 实验数据与日志**，并自动生成规范的 **AI 辅助使用声明**。

---

## 运行模式说明

- **离线演示模式（默认，免 API Key）**：内置 3 套源自语言学/神经科学/气候评论的精选原文及 A2 / B1 / B2 三档经数学验证的闭环演示案例；同时支持粘贴**任意英文文章**点击「仅做文本难度诊断」免费获得实时语言学分析与高亮。
- **实时 API 模式**：点击右上角「API 配置」，可填入 **DeepSeek（课程推荐）**、**通义千问 DashScope**、**硅基流动 SiliconFlow**、**OpenAI** 或本地 **Ollama（`http://localhost:11434/v1`）** 对任意英文文本执行实时多步 Agent 改写闭环。API Key 仅保存在本地浏览器 `localStorage`，绝不上传至任何服务器。

---

## 本地运行与测试

```bash
# 1. 安装依赖
npm install

# 2. 运行语言学引擎与演示案例数学验证测试
npm run test:nlp

# 3. 启动本地开发服务器
npm run dev

# 4. 生产构建（输出至 dist/）
npm run build
```

---

## 一键部署到 GitHub Pages

本项目已配置 `.github/workflows/deploy.yml`：

1. 将本目录推送至你的 GitHub 仓库（默认分支 `main`）。
2. 在 GitHub 仓库进入 **Settings → Pages → Build and deployment → Source**，选择 **GitHub Actions**。
3. 每次推送 `main` 分支后自动构建并部署，获得永久可访问的在线网站网址：`https://<你的用户名>.github.io/<仓库名>/`。

---

## 项目目录结构

```text
readcraft/
├── .github/workflows/deploy.yml   # GitHub Pages 自动构建部署
├── scripts/verify-nlp.mjs         # 语言学引擎数学校验脚本
├── src/
│   ├── engine/
│   │   ├── cefrLexicon.js         # CEFR A1-C2 词表、词形还原器与基础释义库
│   │   ├── readability.js         # FKGL/FRE/CAF/CEFR 确定性计算与合规裁判
│   │   └── agentRunner.js         # 五步闭环 Agent（支持实时 API 与离线演示）
│   ├── data/demoCases.js          # 3 套精选原文与 A2/B1/B2 闭环验证语料
│   ├── utils/exportKit.js         # HTML 讲义 / Markdown 教案导出工具
│   ├── components/
│   │   ├── AgentPipeline.jsx      # 5 步闭环状态条与工具调用终端日志
│   │   ├── InteractiveReader.jsx  # 双栏阅读器、输入强化高亮与点词检查器
│   │   ├── MetricsCharts.jsx      # SVG 五维雷达图与 CEFR 分布对比图
│   │   ├── TeachingKit.jsx        # 交互式阅读测验、i+1 词卡与微练习
│   │   └── Modals.jsx             # API 配置弹窗与持久化生词本
│   ├── App.jsx
│   └── index.css
└── package.json
```
