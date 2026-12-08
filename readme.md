<!-- 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash -->

# 荒野求生科普站（Wilderness Survival）

- 姓名：杨长鉷
- 学号：24001010228
- 项目名称：荒野求生科普站
- 项目类别：自选
- 技术栈：原生 HTML / CSS / JavaScript + Node.js（Express）+ MySQL
- 服务地址：http://localhost:8325

## 项目简介

面向户外新手的荒野求生科普网站，围绕水源、取火、庇护所、方向辨识、野外急救、食物与天气判断等主题，提供可执行、可复习的科普内容，并附带装备清单、求生技能步骤与情景自测题。

## 快速开始

1. 安装 Node.js（24 及以上版本），建议同时安装 cnpm。
2. 进入 `backend/` 安装依赖：`cnpm i`（失败可用 `npm i`）。
3. 在 `backend/.env` 中配置数据库连接（`DB_USER`、`DB_PASSWORD`、`DB_HOST`、`DB_NAME`）。
4. 双击项目根目录的 `start.bat` 启动服务，浏览器访问 http://localhost:8325 。

也可以在 `backend/` 目录执行 `npm start` 启动。

## 目录结构

```
sjxm/
├── AGENTS.md            # 项目开发规则
├── readme.md            # 项目说明
├── start.bat            # 一键启动后端服务
├── yuanlei_prompt.md    # 提示词记录（追加式）
├── frontend/            # 前端静态页面（原生 HTML/CSS/JS）
│   ├── css/  js/  images/ 字体与图标均为本地资源
│   ├── index.html       # 首页（Canvas 背景动画 + 分组页面导航）
│   ├── knowledge.html   # 科普文章列表（数据表 yuan_articles）
│   ├── detail.html      # 文章详情（URL 传参 id）
│   ├── skills.html      # 求生技能
│   ├── gear.html        # 图文装备列表（数据表 yuan_gear）
│   ├── quiz.html        # 求生自测
│   ├── ai.html          # AI 求生问答
│   ├── kb.html          # RAG 知识库
│   ├── review.html      # 评论情感分析
│   ├── vision.html      # 图像识别
│   ├── speech.html      # 语音识别
│   ├── news.html        # AI 新闻（Supabase）
│   ├── supabase-chat.html # Supabase Edge Function 聊天
│   ├── resume.html      # 个人简历（Canvas 粒子背景）
│   ├── admin.html       # 后台管理（仪表盘 + 三实体增删改查）
│   ├── login.html  register.html
│   └── database.html    # 数据库连接测试
└── backend/             # 后端服务（Express + MVC）
    ├── app.js  routes/  controllers/  models/  config/  utils/
    ├── sql/             # 建表与初始数据脚本
    ├── scripts/         # 数据库初始化脚本
    ├── yuan_interface.md  # 接口记录（追加式）
    └── yuan_database.md   # 数据库脚本记录（追加式）
```

## 页面入口

| 页面 | 说明 |
| --- | --- |
| index.html | 首页，展示项目信息与分组页面导航 |
| knowledge.html | 科普文章列表，数据来自 `yuan_articles` 表 |
| detail.html | 文章详情，通过 URL 参数 `id` 调用详情接口 |
| skills.html | 求生技能步骤 |
| gear.html | 图文装备清单，数据来自 `yuan_gear` 表 |
| quiz.html | 求生情景自测 |
| ai.html | AI 求生问答，调用 `POST /api/ai/chat` 接入 SiliconFlow 大模型 |
| kb.html | RAG 知识库管理：上传 doc/docx/pdf/txt、解析切分、向量化入库与知识库问答 |
| review.html | 户外装备评论情感分析：上传 Excel，大模型分类好评/中评/差评，饼状图与精选评论展示 |
| vision.html | 图像识别：上传户外照片，识别场景、装备与风险 |
| speech.html | 语音识别：录音或上传音频，转写为文字 |
| news.html | AI 新闻列表，数据来自 Supabase `public.yuan_ai_news` |
| supabase-chat.html | Supabase AI 聊天，经 Edge Function `yuan-ai-chat` 调用大模型并保存对话 |
| resume.html | 个人简历展示页，Canvas 粒子背景 + 打印样式 |
| profile.html | 个人中心：账号信息、收藏文章（本地存储）、账号设置，未登录跳转登录页 |
| admin.html | 后台管理：文章/技能/用户三个实体的增删改查、搜索分页与仪表盘 |
| login.html | 登录页，表单校验，token 保持登录状态 |
| register.html | 注册页，密码使用 bcrypt 加密存储 |
| database.html | MySQL 连接测试，默认用户名 / 密码均为 root |

## 后台管理

- 地址：`admin.html`，需先登录（测试账号 `admin` / `admin123`）。
- 未登录访问 `admin.html` 会自动跳转登录页，登录后回到后台；所有 `/api/admin/*` 接口在未携带有效 token 时返回 401。
- 管理实体：文章（`yuan_articles`）、技能（`yuan_skills`）、用户（`yuan_users`），每个实体均支持列表、搜索、分页、新增、编辑、删除。
- 仪表盘：文章/技能/用户/分类/装备/累计阅读统计卡片，以及各分类文章数、技能难度分布、阅读量 Top5 三张 ECharts 图表，数据全部来自 `GET /api/admin/overview`。
- ECharts 已下载到 `frontend/js/vendor/echarts.min.js`，无任何 CDN 引用。

## 评论分析模拟数据

根目录 `review_data/` 下提供 3 个户外装备主题的 Excel 模拟文件，每个 20 条评论，可直接在 review.html 上传：

- `户外装备评论数据1-登山徒步.xlsx`
- `户外装备评论数据2-露营装备.xlsx`
- `户外装备评论数据3-求生工具.xlsx`

表格列为：序号、评论内容、用户昵称、评分；后端自动识别「评论内容」列。

## RAG 知识库说明

- 示例知识库文件放在根目录 `knowledge_base/`：`荒野求生核心知识手册.docx`、`野外急救与求救手册.docx`，可直接在 kb.html 上传。
- 上传后由后端解析文本、按约 520 字切分，并调用 `BAAI/bge-m3` 生成 1024 维向量写入 `yuan_kb_chunks`。
- 提问时先对问题向量化，与片段做余弦相似度取 Top-4，再拼装进提示词交给大模型，页面同步展示引用来源。
- 向量化接口不可用时会自动降级为关键词（二字词重合度）检索。

## 说明

本站内容仅用于科普与课程实践，不替代专业培训。
