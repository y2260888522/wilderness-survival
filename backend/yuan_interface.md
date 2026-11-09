# 接口文档（yuan_interface.md）

> 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash

> 本文件为追加式记录：每次创建或修改接口后，追加「接口路径 | HTTP 方法 | 请求参数 | 响应格式 | 修改时间」。

- 服务地址：`http://localhost:8325`
- 统一响应格式：`{ "code": 0, "msg": "提示信息", "data": {...} }`，`code=0` 成功，非 0 失败

---

## 2026-11-09 初始化（全量接口）

### 1. 健康检查

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/health` |
| HTTP 方法 | GET |
| 请求参数 | 无 |
| 修改时间 | 2026-11-09 |

响应示例：

```json
{ "code": 0, "msg": "success", "data": { "status": "ok" } }
```

### 2. 站点统计

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/stats` |
| HTTP 方法 | GET |
| 请求参数 | 无 |
| 修改时间 | 2026-11-09 |

响应示例：

```json
{
  "code": 0,
  "msg": "success",
  "data": {
    "yuan_categories": 8,
    "yuan_articles": 10,
    "yuan_skills": 8,
    "yuan_gear": 8,
    "yuan_quiz": 10,
    "yuan_tips": 8,
    "yuan_readers": 12110
  }
}
```

### 3. 分类列表

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/categories` |
| HTTP 方法 | GET |
| 请求参数 | 无 |
| 修改时间 | 2026-11-09 |

响应示例：

```json
{
  "code": 0,
  "msg": "success",
  "data": [
    { "yuan_id": 1, "yuan_name": "水源获取", "yuan_slug": "water", "yuan_icon": "water", "yuan_description": "寻找、收集与净化野外饮用水……" }
  ]
}
```

### 4. 文章列表（分页 / 分类 / 关键词 / 精选）

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/articles` |
| HTTP 方法 | GET |
| 请求参数 | `page`（页码，默认 1）、`pageSize`（每页条数，默认 10，最大 50）、`categoryId`（分类 id，可选）、`keyword`（标题/摘要关键词，可选）、`featured`（传 1 只返回精选） |
| 修改时间 | 2026-11-09 |

请求示例：

```
GET /api/articles?page=1&pageSize=6&categoryId=1&keyword=水&featured=1
```

响应示例：

```json
{
  "code": 0,
  "msg": "success",
  "data": {
    "list": [
      {
        "yuan_id": 1,
        "yuan_title": "野外如何找到安全饮用水：从寻源到消毒",
        "yuan_summary": "缺水比饥饿更快致命……",
        "yuan_cover_image": "https://example.com/cover.jpg",
        "yuan_author": "林野",
        "yuan_read_count": 2180,
        "yuan_is_featured": 1,
        "yuan_published_at": "2026-10-08T01:30:00.000Z",
        "yuan_category_name": "水源获取",
        "yuan_category_slug": "water"
      }
    ],
    "total": 10,
    "page": 1,
    "pageSize": 6
  }
}
```

### 5. 文章详情（含延伸阅读，阅读量自动 +1）

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/articles/:id` |
| HTTP 方法 | GET |
| 请求参数 | 路径参数 `id`（文章 id）；示例 `/api/articles/1` |
| 修改时间 | 2026-11-09 |

响应示例：

```json
{
  "code": 0,
  "msg": "success",
  "data": {
    "yuan_id": 1,
    "yuan_title": "野外如何找到安全饮用水：从寻源到消毒",
    "yuan_content": "<p>在荒野中……</p>",
    "yuan_author": "林野",
    "yuan_read_count": 2181,
    "yuan_published_at": "2026-10-08T01:30:00.000Z",
    "yuan_category_name": "水源获取",
    "yuan_category_slug": "water",
    "yuan_related": [
      { "yuan_id": 9, "yuan_title": "失温与中暑的现场急救：先降温还是先复温", "yuan_summary": "……", "yuan_cover_image": "https://example.com/cover.jpg", "yuan_read_count": 690, "yuan_published_at": "2026-10-24T07:20:00.000Z" }
    ]
  }
}
```

失败示例（404）：

```json
{ "code": 404, "msg": "文章不存在", "data": null }
```

### 6. 求生技能列表

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/skills` |
| HTTP 方法 | GET |
| 请求参数 | `difficulty`（入门 / 进阶 / 高阶，可选）、`categoryId`（分类 id，可选） |
| 修改时间 | 2026-11-09 |

请求示例：

```
GET /api/skills?difficulty=高阶
```

响应示例：

```json
{
  "code": 0,
  "msg": "success",
  "data": [
    {
      "yuan_id": 1,
      "yuan_name": "弓钻取火",
      "yuan_difficulty": "高阶",
      "yuan_environment": "干燥林地，避风处",
      "yuan_duration": "40 至 60 分钟",
      "yuan_steps": "1. 准备干燥的引火绒……\n2. 用有弹性的硬木做弓……",
      "yuan_caution": "摩擦会大量耗水耗力……",
      "yuan_category_name": "野外取火",
      "yuan_category_slug": "fire",
      "yuan_category_icon": "fire"
    }
  ]
}
```

### 7. 装备清单

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/gear` |
| HTTP 方法 | GET |
| 请求参数 | `category`（装备类别，可选；示例 `刀具`） |
| 修改时间 | 2026-11-09 |

响应示例：

```json
{
  "code": 0,
  "msg": "success",
  "data": {
    "list": [
      {
        "yuan_id": 1,
        "yuan_name": "求生直刀",
        "yuan_category": "刀具",
        "yuan_purpose": "切割绳索、劈柴、削制引火物，是全场景基础工具",
        "yuan_weight": "280g",
        "yuan_price": "398.00",
        "yuan_rating": "4.8",
        "yuan_image": "https://example.com/knife.jpg"
      }
    ],
    "categories": ["刀具", "火源", "饮水", "医疗", "保暖", "照明", "求救", "食物"]
  }
}
```

### 8. 自测题库

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/quiz` |
| HTTP 方法 | GET |
| 请求参数 | `category`（题目分类，可选） |
| 修改时间 | 2026-11-09 |

响应示例：

```json
{
  "code": 0,
  "msg": "success",
  "data": {
    "list": [
      {
        "yuan_id": 1,
        "yuan_category": "水源获取",
        "yuan_question": "野外取到清澈的溪水后，最可靠的消毒方式是？",
        "yuan_option_a": "直接饮用",
        "yuan_option_b": "静置沉淀两小时",
        "yuan_option_c": "煮沸一分钟以上",
        "yuan_option_d": "用布过滤",
        "yuan_answer": "C",
        "yuan_explanation": "煮沸能杀灭绝大多数细菌、病毒与寄生虫……"
      }
    ],
    "categories": ["水源获取", "野外取火", "庇护所搭建", "方向辨识", "野外急救", "食物获取", "天气判断", "求救信号"]
  }
}
```

### 9. 生存贴士

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/tips` |
| HTTP 方法 | GET |
| 请求参数 | 无 |
| 修改时间 | 2026-11-09 |

响应示例：

```json
{
  "code": 0,
  "msg": "success",
  "data": [
    {
      "yuan_id": 1,
      "yuan_title": "三三制原则",
      "yuan_content": "迷路后先停下，保证三小时内的保暖、饮水与庇护，再决定下一步行动。",
      "yuan_scene": "迷路",
      "yuan_level": "必知"
    }
  ]
}
```

### 通用错误

```json
{ "code": 404, "msg": "接口或资源不存在", "data": null }
{ "code": 500, "msg": "服务器内部错误", "data": null }
```

---

## 2026-11-09 新增：数据库连接测试接口

### 10. 数据库连接测试

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/db/test` |
| HTTP 方法 | POST |
| 请求参数 | JSON Body：`user`（数据库用户名，必填）、`password`（数据库密码，可为空字符串） |
| 修改时间 | 2026-11-09 |

请求示例：

```json
POST /api/db/test
Content-Type: application/json

{ "user": "root", "password": "root" }
```

成功响应示例：

```json
{
  "code": 0,
  "msg": "数据库连接成功",
  "data": {
    "yuan_user": "root",
    "yuan_host": "127.0.0.1",
    "yuan_database": "wilderness_survival",
    "yuan_version": "8.0.46",
    "yuan_table_count": 6,
    "yuan_tables": ["yuan_articles", "yuan_categories", "yuan_gear", "yuan_quiz_questions", "yuan_skills", "yuan_tips"]
  }
}
```

失败响应示例（密码错误）：

```json
{
  "code": 500,
  "msg": "数据库连接失败：ER_ACCESS_DENIED_ERROR Access denied for user 'root'@'localhost' (using password: YES)",
  "data": null
}
```

参数缺失响应示例：

```json
{ "code": 400, "msg": "请输入数据库用户名", "data": null }
```

说明：接口使用请求中传入的用户名与密码在 `DB_HOST` / `DB_NAME` 指向的 MySQL 实例上发起真实连接，成功后返回数据库版本、库名与表清单；连接失败时返回 MySQL 原生错误码与原因，并同步输出到服务端控制台。