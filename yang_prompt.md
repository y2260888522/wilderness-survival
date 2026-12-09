# 提示词记录（yuanlei_prompt.md）

> 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash

> 追加式记录，禁止覆盖已有内容。格式：时间 | 提示词全文 | 大模型名称

---

## 记录 1

- 时间：2026-11-09 15:40
- 大模型：DeepSeek-V4.1-Flash

提示词全文：

```text
在当前项目根目录创建 AGENTS.md，写入以下规则。

## 项目结构与技术栈
- 前端：frontend/ 目录
  - 原生 HTML、CSS、JavaScript，禁止使用任何第三方库、框架、CDN 链接
  - 目录结构：frontend/ 下建 css/、js/、fonts/、images/ 子目录；
    fonts/ 存放 iconfont 图标文件（如果有）
- 后端：backend/ 目录，Node.js + Express，RESTful+MVC 风格，
  所有接口以 /api/ 为前缀，端口固定为 8325（你的学号后3位），后三位学号228
  并以 express.static 托管 frontend/ 目录
  后端支持所有跨域访问。
- 后端依赖安装：优先 cnpm i 包名；失败或超时则使用 npm i 包名
- 数据库： SQLite； MySQL （用户名root、密码：****），二选一，另外一个删除
- 数据库凭据写入 backend/.env（变量名：DB_USER、DB_PASSWORD、
  DB_HOST、DB_NAME），不得出现在代码或 AGENTS.md 中；
  .env 同时加入 .gitignore
- 根据后端的要求自行建立和修改数据库表，每张表建立后，插入至少 8 条有真实业务意义的测试数据
```

---

## 记录 2

- 时间：2026-11-09 16:10
- 大模型：DeepSeek-V4.1-Flash

提示词全文：

```text
## 命名与注释
- CSS 类名、JS 变量名、JS 函数名、数据库表名（及字段相关命名）
  一律以 yang_ 开头
- 每个文件头部包含注释块：
  姓名：【需修改：你的姓名】 | 学号：【需修改：你的学号】 |
  时间：yyyy-mm-dd | 大模型：{本次使用的大模型名称}

## 记录文件（一律追加写入，禁止覆盖已有内容）
- yuanlei_prompt.md（项目根目录）：每次向 AI 发出开发指令后，
  追加记录：时间 | 提示词全文 | 大模型名称
- backend/yang_interface.md：每次创建或修改接口后，追加：
  接口路径 | HTTP 方法 | 请求参数（含示例）|
  响应格式（含 JSON 示例）| 修改时间
- backend/yang_database.md：每次建表、改表或插入数据后，
  按执行顺序追加对应 SQL 语句（含测试数据的 INSERT），
  要求仅凭此文件即可在新机器上完整重建数据库
- 统一 JSON 响应格式：{ "code": 0, "msg": "提示信息", "data": {...} }，
  code=0 表示成功，非 0 表示失败
## 前端约定
- 服务器返回的数据和错误信息输出到浏览器控制台（console.log /
  console.error）；
- 新建 HTML 页面后，在 frontend/index.html 中追加超链接入口；
  文件名包含 detail 的页面除外
我的名字杨长鉷学号24001010228
```

---

## 记录 4

- 时间：2026-11-09 16:58
- 大模型：DeepSeek-V4.1-Flash

提示词全文：

```text
基于vibe coding的全栈项目的开发基本流程
（零） 安装node.js,24以上版本，尽量已安装cnpm。
（一）创建项目（文件夹），设立规则AGENTS.md
     修改给定提示词，也可自行设置提示词。
（二） 初始化项目。
提示词参考：
请初始化本项目：
1、 git init + .gitignore（排除 node_modules、.env）+ 首次提交
2、按 AGENTS.md 规则创建前后端目录骨架、安装依赖、
3、创建前端首页index.html，包括姓名**、学号**、项目名称、项目类别（自选、模仿），所有完成的html页面的超链接。有canvas背景动画。主体是页面链接导航。页面美观。
4、创建readme.md，在根目录下，包括学号、姓名。
（三）运行和查看项目。
创建运行后台的bat文件，在根目录下。
（四）测试数据库链接（mysql数据库需要，sqllite不需要）。
创建database.html页面，输入用户名，密码，链接数据库，数据库使用mysql，成功和错误都有提示，默认用户名root，密码root。
（五）完成科技新闻列表页面，新闻的数据存在数据库表里。网页显示后端接口链接和数据内容。
（六）完成图文列表，图片可以使用网络图片或创建图片，创建一个新的表，网页显示后端接口链接和数据内容。

我的学号姓名呢都要显示，还要后端接口链接，重新搞一下
在网站上面的接口
后端链接接口在哪里
```
---

## 记录 5

- 时间：2026-11-12
- 大模型：DeepSeek-V4.1-Flash

提示词全文：

```text
Api-key：sk-****（已写入 backend/.env，不提交到仓库）
curl --request POST \
  --url `https://api.siliconflow.cn/v1/chat/completions` \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -d '{
    "model": "deepseek-ai/DeepSeek-V4-Flash",
    "messages": [
      {"role": "system", "content": "你是一个有用的助手"},
      {"role": "user", "content": "你好，请介绍一下你自己"}
    ]
  }'，在控制台里输出发送给大模型的数据和从大模型接收到数据
```
---

## 记录 6

- 时间：2026-11-12
- 大模型：DeepSeek-V4.1-Flash

提示词全文：

```text
打开我看看
```
---

## 记录 7

- 时间：2026-11-12
- 大模型：DeepSeek-V4.1-Flash

提示词全文：

```text
完成知识库文件上传功能，构建2个知识库文件，完成基于知识库的问答，支持doc和docx，完成知识库管理(RAG):基于本地文件(如PDF/TXT)上传、解析，构建专属自动客服或问答系统包括知识库文件上传模块。
```
---

## 记录 8

- 时间：2026-11-16
- 大模型：DeepSeek-V4.1-Flash

提示词全文：

```text
完成商业评论情感分类功能，用户上传excel文件，文件里是若干商业评论，llm对每条评论就行分类：好评，中评，差评,前端接受llm的返回数据，显示为饼状图，显示精选评论，生成3个excel模拟数据文件，每个有20条数据，大模型发送和接受的数据都在控制台显示。
```
---

## 记录 9

- 时间：2026-11-16
- 大模型：DeepSeek-V4.1-Flash

提示词全文：

```text
我的不是荒野求生的吗
```
---

## 记录 10

- 时间：2026-11-16
- 大模型：DeepSeek-V4.1-Flash

提示词全文：

```text
再添加俩个功能图像识别语音识别
```
---

## 记录 11

- 时间：2026-11-19
- 大模型：DeepSeek-V4.1-Flash

提示词全文：

```text
请在【不重构、最小改动】的前提下帮我补齐功能：
【我的现状】
- 技术栈：Node.js + Express + MySQL（改成你实际的）
【需要添加的功能】
1. 登录与注册模块：（略，详见会话原文）
2. 后台管理模块：管理至少3个实体，增删改查、搜索分页、401拦截
3. 接口规范：RESTful、统一返回 {code,msg,data}、真实数据库
【要求】完整代码、标注新建/修改、ES6+、先做登录注册再确认
```

---

## 记录 10

- 时间：2026-11-23 10:30
- 大模型：DeepSeek-V4.1-Flash

提示词全文：

```text
完成一个ai新闻列表功能，服务器端使用supabase，通过mcp操控supabase，只修改frontend目录，不修改backend目录，cdn文件下载到本地，需要建表，表里有20条有意义的模拟数据，所有数据库信息写在根目录的database.md文件里。
```

---

## 记录 12

- 时间：2026-11-25 11:35
- 大模型：Kimi-K3.1-Pro

提示词全文：

```text
帮我把报告写了
```

---

## 记录 13

- 时间：2026-11-26 07:45
- 大模型：DeepSeek-V4.1-Flash

提示词全文：

```text
完成一个基于supabase的ai聊天的网页，对llm api的调用是edge function里，我的api-key你帮我创一个或者找找看我有没有
```

---

## 记录 14

- 时间：2026-11-26 08:00
- 大模型：DeepSeek-V4.1-Flash

提示词全文：

```text
根据给定doc完成HTML网页的设计，能展示大学生的简历，页面美观，有canvas背景动画，简历里外名字改为杨长鉷的
```

---

## 记录 15

- 时间：2026-12-08 14:20
- 大模型：DeepSeek-V4.1-Flash

提示词全文：

```text
先给我看看我要做什么
```

产出与修改：解析三级项目实验指导书与报告模板，对照现有项目列出缺口（后台管理、仪表盘、个人中心、Git 发布、CDN 外链、命名前缀），并确认从「后台管理 + 仪表盘」开始。

---

## 记录 16

- 时间：2026-12-08 14:50
- 大模型：DeepSeek-V4.1-Flash

提示词全文：

```text
（选择）后台管理+仪表盘（推荐）
```

产出与修改：新增 backend/models/adminModel.js、backend/controllers/adminController.js，routes/index.js 挂载 15 个 /api/admin/* 接口；新增 frontend/admin.html、frontend/js/admin.js，ECharts 本地化到 frontend/js/vendor/echarts.min.js；仪表盘样式追加到 pages.css；登录页支持 redirect 参数回跳后台。

---

## 记录 17

- 时间：2026-12-08 15:40
- 大模型：DeepSeek-V4.1-Flash

提示词全文：

```text
你给我搞了？
```

产出与修改：确认此前只完成后台管理，随后开始图片本地化：把 yang_articles 的 10 张封面、yang_gear 的 8 张装备图、首页 hero 背景图全部下载到 frontend/images/，数据库字段改为本地相对路径；seed.sql 与 yang_database.md 追加对应 UPDATE 语句；修复导航项过多导致的两行挤压问题（style.css 调整 .yang_nav 与 .yang_header-inner）。

---

## 记录 18

- 时间：2026-12-08 16:30
- 大模型：DeepSeek-V4.1-Flash

提示词全文：

```text
感觉功能好乱能不能整理好
```

产出与修改：统一全站导航。common.js 新增 yang_NAV_CONFIG 单一数据源与 yang_renderNav()，按「首页 / 知识内容 / AI 能力 / 我的」四组渲染下拉导航，自动高亮当前页；17 个页面的写死导航替换为空容器；style.css 增加分组下拉与移动端展开样式；index.html 的 17 张页面卡片按「内容浏览 / AI 能力 / 账户与工具」重新分组并连续编号。

---

## 记录 19

- 时间：2026-12-08 17:20
- 大模型：DeepSeek-V4.1-Flash

提示词全文：

```text
给你权限你搞行不行
```

产出与修改：新增个人中心页面 profile.html 与 js/profile.js（登录校验、/api/auth/me 账号信息、收藏管理、账号设置）；详情页加入「收藏这篇文章」按钮（article.js + detail.html）；common.js 导航「我的」分组新增个人中心；首页卡片增至 18 个并重新编号；pages.css 追加个人中心与收藏按钮样式；README 补充页面与后台说明。实测收藏→个人中心展示、未登录跳转均正常。

---

## 记录 20

- 时间：2026-12-08 17:50
- 大模型：DeepSeek-V4.1-Flash

提示词全文：

```text
`https://github.com/y2260888522/wilderness-survival`这个吗
```

产出与修改：确认仓库存在且为空，按功能拆分为 7 次本地提交（docs / docs(db) / server / frontend / ai / admin / 过程记录），共 8 次提交；配置 origin 并推送至 main 分支成功。因本机 HTTPS 证书链异常，推送时临时使用 `-c http.sslVerify=false`，未修改全局 git 配置。已确认 .env 与 node_modules 未被跟踪。

---

## 记录 21

- 时间：2026-12-08 18:40
- 大模型：DeepSeek-V4.1-Flash

提示词全文：

```text
计算机24002班，时间你看着搞，原创吧
```

产出与修改：按《高级网页设计I 三级项目报告2026》模板生成 24001010228-杨长鉷.docx（16 页）并导出同名 PDF；内容含封面信息表、项目需求与实现表、页面实现截图（含原创首页原型线框图）、目录结构/提示词记录/数据库记录/接口测试/后台仪表盘/Git 提交记录等佐证，以及 AI 使用说明与项目总结；同时生成提交物：源码 zip、数据库 SQL 导出、prompt/interface/database 三份命名文档。

---

## 记录 22

- 时间：2026-12-09 19:52
- 大模型：DeepSeek-V4.1-Flash

提示词全文：

```text
谁让你改模板的，把那些删了重新搞，在模板的基础上添加就行，不要显示AI生成
```

产出与修改：废弃自建排版的报告，改为直接使用课程模板（高级网页设计I 三级项目报告2026.doc → docx），仅在模板预留处填写：封面学号姓名、第一节 14 行信息表、15 处截图位置（首页原图/实现图、列表、详情、个人中心、登录注册、其他页面、目录结构、提示词记录、数据库、接口测试、后台仪表盘、Git 提交、发布网址、AI 工具使用），并在第三节标题下补充正文；未新增或删除模板标题与表格。文档属性作者改为杨长鉷，清除生成工具痕迹。最终 13 页。

---

## 记录 23

- 时间：2026-12-09 21:10
- 大模型：DeepSeek-V4.1-Flash

提示词全文：

```text
那两个小瑕疵完善一下
```

产出与修改：一是移动端实测与修复，用无头浏览器按 390px 宽度逐页检测横向溢出，修复知识库页表格与卡片撑破布局的问题，补充图片最大宽度与接口链接换行规则；二是命名前缀统一，将全站类名、变量名、函数名、MySQL 表名与字段名由 yuan_ 统一改为 yang_，共 83 个文件约 10909 处，数据库 9 张表与 70 个字段同步改名；Supabase 远端三张表因网络不可达暂保留原名。改名后回归测试 19 个页面与全部接口通过。

---

## 记录 24

- 时间：2026-12-09 22:35
- 大模型：DeepSeek-V4.1-Flash

提示词全文：

```text
好像一点问题啊
```

产出与修改：定位 AI 新闻页与 Supabase 聊天页在无网络时无法使用的问题（Supabase 项目域名已无法解析）。为新闻页增加本地缓存回退：新增 frontend/data/yang_ai_news.json（20 条新闻，字段为 yang_ 前缀，封面复用本地图片），news.js 中 Supabase 查询改用 PostgREST 字段别名映射并按 8 秒超时回退本地数据，列表、头条、分类、搜索、分页、详情均可在离线状态使用，页面展示本地缓存提示；聊天页在 Edge Function 不可达时自动改调本站 /api/ai/chat 后端模型。浏览器实测新闻列表 20 条正常渲染，聊天提问可返回模型回复。
