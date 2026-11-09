# AGENTS.md

> 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash

本文件是本项目的开发规则与约定，所有参与者（含 AI 助手）必须遵守。

## 项目结构与技术栈

### 前端：`frontend/`

- 技术栈：原生 HTML、CSS、JavaScript。
- 严格禁止使用任何第三方库、框架、CDN 链接。
- 目录结构：

```
frontend/
├── css/        # 样式文件
├── js/         # 脚本文件
├── fonts/      # iconfont 图标文件（如果有）
└── images/     # 图片资源
```

- `fonts/` 用于存放 iconfont 图标文件（如果有）。

### 后端：`backend/`

- 技术栈：Node.js + Express。
- 架构风格：RESTful + MVC。
- 所有接口统一以 `/api/` 为前缀。
- 端口固定为 `8325`（学号后三位为 `228`）。
- 使用 `express.static` 托管 `frontend/` 目录。
- 后端需支持所有跨域访问（CORS）。

### 后端依赖安装

- 优先使用 `cnpm i 包名` 安装依赖。
- 若失败或超时，改用 `npm i 包名`。

### 数据库

- 二选一：`SQLite` 或 `MySQL`（用户名 `root`，密码见 `backend/.env`），未被选中的方案需删除。
- 数据库凭据统一写入 `backend/.env`，变量名为：
  - `DB_USER`
  - `DB_PASSWORD`
  - `DB_HOST`
  - `DB_NAME`
- 凭据不得出现在代码或本文件（AGENTS.md）中。
- `.env` 必须加入 `.gitignore`。
- 根据后端需求自行建立和修改数据库表；每张表建立后，须插入至少 8 条有真实业务意义的测试数据。

## 命名与注释

- CSS 类名、JS 变量名、JS 函数名、数据库表名（及字段相关命名）一律以 `yuan_` 开头。
- 每个文件头部包含注释块，格式：

```
姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash
```

## 记录文件（一律追加写入，禁止覆盖已有内容）

- `yuanlei_prompt.md`（项目根目录）：每次向 AI 发出开发指令后，追加记录：时间 | 提示词全文 | 大模型名称。
- `backend/yuan_interface.md`：每次创建或修改接口后，追加：接口路径 | HTTP 方法 | 请求参数（含示例）| 响应格式（含 JSON 示例）| 修改时间。
- `backend/yuan_database.md`：每次建表、改表或插入数据后，按执行顺序追加对应 SQL 语句（含测试数据的 INSERT），要求仅凭此文件即可在新机器上完整重建数据库。

## 统一 JSON 响应格式

```json
{ "code": 0, "msg": "提示信息", "data": {} }
```

`code=0` 表示成功，非 `0` 表示失败。

## 前端约定

- 服务器返回的数据和错误信息必须输出到浏览器控制台（`console.log` / `console.error`）。
- 新建 HTML 页面后，须在 `frontend/index.html` 中追加超链接入口；文件名包含 `detail` 的页面除外。

