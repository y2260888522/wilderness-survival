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
│   ├── css/  js/  fonts/  images/
│   ├── index.html       # 首页（Canvas 背景动画 + 页面导航）
│   ├── knowledge.html   # 科技/科普文章列表（数据表 yuan_articles）
│   ├── detail.html      # 文章详情
│   ├── skills.html      # 求生技能
│   ├── gear.html        # 图文装备列表（数据表 yuan_gear）
│   ├── quiz.html        # 求生自测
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
| index.html | 首页，展示项目信息与全站导航 |
| knowledge.html | 科普文章列表，数据来自 `yuan_articles` 表 |
| skills.html | 求生技能步骤 |
| gear.html | 图文装备清单，数据来自 `yuan_gear` 表 |
| quiz.html | 求生情景自测 |
| database.html | MySQL 连接测试，默认用户名 / 密码均为 root |

## 说明

本站内容仅用于科普与课程实践，不替代专业培训。
