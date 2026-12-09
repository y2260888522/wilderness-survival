# 接口文档（yang_interface.md）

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
    "yang_categories": 8,
    "yang_articles": 10,
    "yang_skills": 8,
    "yang_gear": 8,
    "yang_quiz": 10,
    "yang_tips": 8,
    "yang_readers": 12110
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
    { "yang_id": 1, "yang_name": "水源获取", "yang_slug": "water", "yang_icon": "water", "yang_description": "寻找、收集与净化野外饮用水……" }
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
        "yang_id": 1,
        "yang_title": "野外如何找到安全饮用水：从寻源到消毒",
        "yang_summary": "缺水比饥饿更快致命……",
        "yang_cover_image": "https://example.com/cover.jpg",
        "yang_author": "林野",
        "yang_read_count": 2180,
        "yang_is_featured": 1,
        "yang_published_at": "2026-10-08T01:30:00.000Z",
        "yang_category_name": "水源获取",
        "yang_category_slug": "water"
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
    "yang_id": 1,
    "yang_title": "野外如何找到安全饮用水：从寻源到消毒",
    "yang_content": "<p>在荒野中……</p>",
    "yang_author": "林野",
    "yang_read_count": 2181,
    "yang_published_at": "2026-10-08T01:30:00.000Z",
    "yang_category_name": "水源获取",
    "yang_category_slug": "water",
    "yang_related": [
      { "yang_id": 9, "yang_title": "失温与中暑的现场急救：先降温还是先复温", "yang_summary": "……", "yang_cover_image": "https://example.com/cover.jpg", "yang_read_count": 690, "yang_published_at": "2026-10-24T07:20:00.000Z" }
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
      "yang_id": 1,
      "yang_name": "弓钻取火",
      "yang_difficulty": "高阶",
      "yang_environment": "干燥林地，避风处",
      "yang_duration": "40 至 60 分钟",
      "yang_steps": "1. 准备干燥的引火绒……\n2. 用有弹性的硬木做弓……",
      "yang_caution": "摩擦会大量耗水耗力……",
      "yang_category_name": "野外取火",
      "yang_category_slug": "fire",
      "yang_category_icon": "fire"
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
        "yang_id": 1,
        "yang_name": "求生直刀",
        "yang_category": "刀具",
        "yang_purpose": "切割绳索、劈柴、削制引火物，是全场景基础工具",
        "yang_weight": "280g",
        "yang_price": "398.00",
        "yang_rating": "4.8",
        "yang_image": "https://example.com/knife.jpg"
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
        "yang_id": 1,
        "yang_category": "水源获取",
        "yang_question": "野外取到清澈的溪水后，最可靠的消毒方式是？",
        "yang_option_a": "直接饮用",
        "yang_option_b": "静置沉淀两小时",
        "yang_option_c": "煮沸一分钟以上",
        "yang_option_d": "用布过滤",
        "yang_answer": "C",
        "yang_explanation": "煮沸能杀灭绝大多数细菌、病毒与寄生虫……"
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
      "yang_id": 1,
      "yang_title": "三三制原则",
      "yang_content": "迷路后先停下，保证三小时内的保暖、饮水与庇护，再决定下一步行动。",
      "yang_scene": "迷路",
      "yang_level": "必知"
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
    "yang_user": "root",
    "yang_host": "127.0.0.1",
    "yang_database": "wilderness_survival",
    "yang_version": "8.0.46",
    "yang_table_count": 6,
    "yang_tables": ["yang_articles", "yang_categories", "yang_gear", "yang_quiz_questions", "yang_skills", "yang_tips"]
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
---

## 2026-11-12 新增：大模型对话接口（SiliconFlow）

### 11. 大模型对话

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/ai/chat` |
| HTTP 方法 | POST |
| 请求参数 | JSON Body（二选一）：<br>`prompt`（字符串，自动补 system 提示词）<br>`messages`（数组，格式 `[{ "role": "system|user|assistant", "content": "..." }]`）<br>可选 `model`（默认取 `SILICONFLOW_MODEL`） |
| 修改时间 | 2026-11-12 |

请求示例：

```json
POST /api/ai/chat
Content-Type: application/json

{
  "model": "deepseek-ai/DeepSeek-V4-Flash",
  "messages": [
    { "role": "system", "content": "你是一个有用的助手" },
    { "role": "user", "content": "你好，请介绍一下你自己" }
  ]
}
```

响应示例：

```json
{
  "code": 0,
  "msg": "success",
  "data": {
    "yang_model": "deepseek-ai/DeepSeek-V4-Flash",
    "yang_reply": "你好呀！很高兴认识你！我是你的智能助手……",
    "yang_usage": {
      "prompt_tokens": 13,
      "completion_tokens": 91,
      "total_tokens": 104
    }
  }
}
```

失败响应示例：

```json
{ "code": 400, "msg": "请输入 prompt（字符串）或 messages（数组）", "data": null }
{ "code": 502, "msg": "大模型接口返回错误：……", "data": null }
{ "code": 500, "msg": "未配置 SILICONFLOW_API_KEY，请在 backend/.env 中填写", "data": null }
```

说明：后端使用 `fetch` 调用 `https://api.siliconflow.cn/v1/chat/completions`，API Key 与模型名读取 `backend/.env` 中的 `SILICONFLOW_API_KEY`、`SILICONFLOW_MODEL`，不写入代码。服务端控制台会分别打印 `[大模型] 发送给大模型的数据：` 与 `[大模型] 从大模型接收到的数据：` 的完整 JSON。
---

## 2026-11-12 新增：RAG 知识库接口

### 12. 知识库文件列表

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/kb/files` |
| HTTP 方法 | GET |
| 请求参数 | 无 |
| 修改时间 | 2026-11-12 |

响应示例：

```json
{
  "code": 0,
  "msg": "success",
  "data": {
    "list": [
      {
        "yang_id": 1,
        "yang_name": "荒野求生核心知识手册.docx",
        "yang_file_type": "docx",
        "yang_size": 3587,
        "yang_char_count": 1308,
        "yang_chunk_count": 3,
        "yang_status": "parsed",
        "yang_parser": "word-extractor",
        "yang_created_at": "2026-11-12T09:30:00.000Z"
      }
    ],
    "total": 1
  }
}
```

### 13. 知识库文件上传与解析

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/kb/upload` |
| HTTP 方法 | POST |
| 请求参数 | `multipart/form-data`，字段名 `file`；支持 `.doc`、`.docx`、`.pdf`、`.txt`，单个文件不超过 10MB |
| 修改时间 | 2026-11-12 |

请求示例（curl）：

```bash
curl -X POST -F "file=@knowledge_base/荒野求生核心知识手册.docx" http://localhost:8325/api/kb/upload
```

成功响应示例：

```json
{
  "code": 0,
  "msg": "上传并解析成功",
  "data": {
    "yang_id": 1,
    "yang_name": "荒野求生核心知识手册.docx",
    "yang_file_type": "docx",
    "yang_size": 3587,
    "yang_char_count": 1308,
    "yang_chunk_count": 3,
    "yang_embedded_count": 3,
    "yang_parser": "word-extractor"
  }
}
```

失败响应示例：

```json
{ "code": 400, "msg": "仅支持 doc、docx、pdf、txt 格式的文件", "data": null }
{ "code": 400, "msg": "文件不能超过 10MB", "data": null }
{ "code": 400, "msg": "文件中没有解析出可用文本，请检查文件内容", "data": null }
{ "code": 500, "msg": "文件解析失败：……", "data": null }
```

说明：doc/docx 使用 `word-extractor` 解析，pdf 使用 `pdf-parse`，txt 直接按 UTF-8 读取；文本按约 520 字切分（重叠 80 字），调用 `BAAI/bge-m3` 生成 1024 维向量；向量化失败时仍保存文本，检索自动降级为关键词模式。

### 14. 知识库文件删除

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/kb/files/:id` |
| HTTP 方法 | DELETE |
| 请求参数 | 路径参数 `id`：文件 ID，例如 `/api/kb/files/2` |
| 修改时间 | 2026-11-12 |

响应示例：

```json
{ "code": 0, "msg": "文件已删除", "data": { "yang_id": 2, "yang_name": "野外急救与求救手册.docx" } }
```

失败响应示例：

```json
{ "code": 400, "msg": "文件 id 不合法", "data": null }
{ "code": 404, "msg": "知识库文件不存在", "data": null }
```

### 15. 基于知识库的问答（RAG）

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/kb/ask` |
| HTTP 方法 | POST |
| 请求参数 | JSON Body：`question`（必填，≤500 字）、`topK`（可选，默认 4，最大 8） |
| 修改时间 | 2026-11-12 |

请求示例：

```json
POST /api/kb/ask
Content-Type: application/json

{ "question": "在潮湿环境里没有打火机怎么生火？", "topK": 4 }
```

响应示例（节选）：

```json
{
  "code": 0,
  "msg": "success",
  "data": {
    "yang_answer": "根据知识库资料…… [资料1]",
    "yang_sources": [
      {
        "index": 1,
        "file_id": 1,
        "file_name": "荒野求生核心知识手册.docx",
        "chunk_index": 1,
        "score": 0.6378,
        "content": "……"
      }
    ],
    "yang_mode": "embedding",
    "yang_model": "deepseek-ai/DeepSeek-V4-Flash",
    "yang_usage": { "prompt_tokens": 1793, "completion_tokens": 260, "total_tokens": 2053 }
  }
}
```

失败响应示例：

```json
{ "code": 400, "msg": "请输入问题", "data": null }
{ "code": 400, "msg": "知识库为空，请先上传知识库文件", "data": null }
{ "code": 502, "msg": "知识库问答失败：……", "data": null }
```

说明：`yang_mode` 为 `embedding` 表示向量检索，`keyword` 表示降级的关键词检索；服务端会打印检索命中片段、发送给大模型的完整提示词与模型返回内容。
---

## 2026-11-16 新增：商业评论情感分类接口

### 16. 商业评论情感分析

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/review/analyze` |
| HTTP 方法 | POST |
| 请求参数 | `multipart/form-data`，字段名 `file`；支持 `.xlsx`、`.xls`，单个文件不超过 10MB，最多处理 100 条评论；表格需包含「评论内容」（或评价/内容/意见）列 |
| 修改时间 | 2026-11-16 |

请求示例（curl）：

```bash
curl -X POST -F "file=@review_data/商业评论数据1-智能手表.xlsx" http://localhost:8325/api/review/analyze
```

成功响应示例（节选）：

```json
{
  "code": 0,
  "msg": "评论分析完成",
  "data": {
    "yang_file_name": "商业评论数据1-智能手表.xlsx",
    "yang_sheet_name": "评论数据",
    "yang_total": 20,
    "yang_counts": { "好评": 8, "中评": 6, "差评": 6 },
    "yang_results": [
      {
        "index": 1,
        "content": "手表外观很有质感，续航能撑五天，运动记录也准，非常满意。",
        "sentiment": "好评",
        "reason": "认可外观、续航和运动记录"
      }
    ],
    "yang_highlights": [
      { "index": 1, "tag": "好评", "content": "……", "reason": "……" }
    ],
    "yang_model": "deepseek-ai/DeepSeek-V4-Flash",
    "yang_usage": { "prompt_tokens": 1234, "completion_tokens": 560, "total_tokens": 1794 }
  }
}
```

失败响应示例：

```json
{ "code": 400, "msg": "请选择要上传的 Excel 文件（表单字段名 file）", "data": null }
{ "code": 400, "msg": "仅支持 xlsx、xls 格式的 Excel 文件", "data": null }
{ "code": 400, "msg": "未在 Excel 中识别到评论内容，请确认存在“评论内容”列", "data": null }
{ "code": 500, "msg": "评论分析失败：……", "data": null }
```

说明：
- 后端读取第一个工作表，自动识别表头中的评论列，逐条编号后一次性发送给大模型，要求模型严格返回 JSON。
- 分类结果统一归一化为「好评 / 中评 / 差评」；模型漏返的条目按「中评」兜底处理。
- 精选评论由后端从三类中各取前 2 条汇总；上传的临时 Excel 在分析结束后自动删除。
- 服务端控制台打印 `[评论分析] 发送给大模型的数据：` 与 `[评论分析] 从大模型接收到的数据：` 的完整内容。
---

## 2026-11-16 新增：图像识别与语音识别接口

### 17. 图像识别

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/vision/analyze` |
| HTTP 方法 | POST |
| 请求参数 | `multipart/form-data`，字段名 `image`；支持 jpg/jpeg/png/webp，不超过 5MB；模型 `Qwen/Qwen3-VL-30B-A3B-Instruct` |
| 修改时间 | 2026-11-16 |

请求示例：

```bash
curl -X POST -F "image=@photo.png" http://localhost:8325/api/vision/analyze
```

响应示例：

```json
{
  "code": 0,
  "msg": "图像识别完成",
  "data": {
    "yang_file_name": "photo.png",
    "yang_scene": "山地户外露营场景",
    "yang_tags": ["帐篷", "山", "太阳"],
    "yang_risks": ["高温中暑", "紫外线伤害"],
    "yang_advice": "注意防晒，携带充足饮水，避免正午长时间暴露在阳光下。",
    "yang_reply": "{\"scene\":\"……\"}",
    "yang_model": "Qwen/Qwen3-VL-30B-A3B-Instruct",
    "yang_usage": { "total_tokens": 320 }
  }
}
```

失败响应示例：

```json
{ "code": 400, "msg": "仅支持 jpg、jpeg、png、webp 格式的图片", "data": null }
{ "code": 400, "msg": "图片不能超过 5MB", "data": null }
{ "code": 502, "msg": "图像识别失败：……", "data": null }
```

说明：图片转 Base64 Data URL 后与提示词一起发送给多模态模型，要求模型返回 JSON；控制台打印 `[图像识别] 发送给大模型的数据：`（隐藏完整 Base64）与 `[图像识别] 从大模型接收到的数据：`；临时图片在识别结束后删除。

### 18. 语音识别

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/audio/transcribe` |
| HTTP 方法 | POST |
| 请求参数 | `multipart/form-data`，字段名 `audio`；支持 wav/mp3/m4a/webm/ogg/flac，不超过 10MB；模型 `FunAudioLLM/SenseVoiceSmall` |
| 修改时间 | 2026-11-16 |

请求示例：

```bash
curl -X POST -F "audio=@speech.wav" http://localhost:8325/api/audio/transcribe
```

响应示例：

```json
{
  "code": 0,
  "msg": "语音识别完成",
  "data": {
    "yang_file_name": "speech.wav",
    "yang_text": "今天天气很好，我们准备去山里徒步，请记得带上饮用水和急救包。",
    "yang_language": "Chinese",
    "yang_seconds": 8,
    "yang_model": "FunAudioLLM/SenseVoiceSmall"
  }
}
```

失败响应示例：

```json
{ "code": 400, "msg": "仅支持 wav、mp3、m4a、webm、ogg、flac 格式的音频", "data": null }
{ "code": 400, "msg": "音频不能超过 10MB", "data": null }
{ "code": 502, "msg": "语音识别失败：……", "data": null }
```

说明：后端把音频以 multipart 转发到 SiliconFlow `/v1/audio/transcriptions`；控制台打印 `[语音识别] 发送给大模型的数据：`（模型、文件名、大小）与 `[语音识别] 从大模型接收到的数据：`；临时音频在识别结束后删除。
---

## 2026-11-19 新增：登录与注册接口

### 19. 用户注册

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/auth/register` |
| HTTP 方法 | POST |
| 请求参数 | JSON Body：`username`（4-20 位字母/数字/下划线）、`password`（6-20 位且含字母和数字）、`confirmPassword`（可选，需与 password 一致）、`nickname`（可选，2-20 字） |
| 修改时间 | 2026-11-19 |

请求示例：

```json
POST /api/auth/register
Content-Type: application/json

{ "username": "testuser_02", "password": "abc12345", "confirmPassword": "abc12345", "nickname": "浏览器测试" }
```

成功响应示例：

```json
{
  "code": 0,
  "msg": "注册成功",
  "data": {
    "token": "eyJpZCI6MTA...（HMAC-SHA256 签名，7 天有效）",
    "user": { "yang_id": 10, "yang_username": "testuser_02", "yang_nickname": "浏览器测试", "yang_role": "user", "yang_created_at": "2026-11-19T08:00:00.000Z" }
  }
}
```

失败响应示例：

```json
{ "code": 400, "msg": "用户名需为 4-20 位字母、数字或下划线", "data": null }
{ "code": 400, "msg": "密码需为 6-20 位，且同时包含字母和数字", "data": null }
{ "code": 400, "msg": "两次输入的密码不一致", "data": null }
{ "code": 409, "msg": "该用户名已被注册", "data": null }
```

说明：密码使用 `bcryptjs` 以 cost=10 生成哈希后写入 `yang_users.yang_password`，数据库中不保存明文。

### 20. 用户登录

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/auth/login` |
| HTTP 方法 | POST |
| 请求参数 | JSON Body：`username`、`password` |
| 修改时间 | 2026-11-19 |

请求示例：

```json
{ "username": "admin", "password": "admin123" }
```

成功响应示例：

```json
{
  "code": 0,
  "msg": "登录成功",
  "data": {
    "token": "eyJpZCI6MS...",
    "user": { "yang_id": 1, "yang_username": "admin", "yang_nickname": "管理员", "yang_role": "admin", "yang_created_at": "2026-11-19T07:44:54.000Z" }
  }
}
```

失败响应示例：

```json
{ "code": 400, "msg": "请输入用户名", "data": null }
{ "code": 401, "msg": "账号或密码错误", "data": null }
```

### 21. 获取当前登录用户

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/auth/me` |
| HTTP 方法 | GET |
| 请求参数 | 请求头 `Authorization: Bearer <token>` |
| 修改时间 | 2026-11-19 |

成功响应示例：

```json
{ "code": 0, "msg": "success", "data": { "user": { "yang_id": 1, "yang_username": "admin", "yang_nickname": "管理员", "yang_role": "admin" } } }
```

未登录响应示例：

```json
{ "code": 401, "msg": "未登录或登录已过期，请先登录", "data": null }
```

说明：token 由 `backend/utils/token.js` 使用 Node 内置 crypto 的 HMAC-SHA256 生成（`JWT_SECRET` 存于 `backend/.env`），有效期 7 天；`backend/middlewares/auth.js` 的 `yang_requireAuth` 负责校验，后续后台管理接口全部挂载该中间件。
---

## 后台管理接口（2026-12-08 新增）

> 全部接口均挂载 `yang_requireAuth` 中间件，未登录或 token 失效统一返回 `{ "code": 401, "msg": "未登录或登录已过期，请先登录", "data": null }`。管理实体为文章、技能、用户三个。

### 1. 仪表盘统计

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/admin/overview` |
| HTTP 方法 | GET |
| 请求参数 | 请求头 `Authorization: Bearer <token>` |
| 修改时间 | 2026-12-08 |

响应示例（节选）：

```json
{
  "code": 0,
  "msg": "success",
  "data": {
    "totals": { "yang_articles": 10, "yang_skills": 8, "yang_users": 12, "yang_categories": 8, "yang_gear": 8, "yang_reads": 12110 },
    "categories": [{ "yang_name": "庇护所搭建", "yang_count": 2 }],
    "difficulties": [{ "yang_name": "进阶", "yang_count": 4 }],
    "topArticles": [{ "yang_title": "野外如何找到安全饮用水：从寻源到消毒", "yang_read_count": 2180 }]
  }
}
```

### 2. 分类下拉列表

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/admin/categories` |
| HTTP 方法 | GET |
| 请求参数 | 无 |
| 修改时间 | 2026-12-08 |

```json
{ "code": 0, "msg": "success", "data": { "list": [{ "yang_id": 1, "yang_name": "水源获取" }] } }
```

### 3. 文章管理

| 项目 | 内容 |
| --- | --- |
| 列表 | `GET /api/admin/articles?page=1&pageSize=8&keyword=水&categoryId=1` |
| 详情 | `GET /api/admin/articles/10` |
| 新增 | `POST /api/admin/articles` |
| 修改 | `PUT /api/admin/articles/10` |
| 删除 | `DELETE /api/admin/articles/10` |
| 修改时间 | 2026-12-08 |

新增/修改请求体示例：

```json
{
  "categoryId": 1,
  "title": "野外取水三原则",
  "summary": "摘要文字，最多 300 字",
  "content": "<p>正文 HTML</p>",
  "coverImage": "images/placeholder.svg",
  "author": "杨长鉷",
  "readCount": 0,
  "isFeatured": true,
  "publishedAt": "2026-12-08T10:00"
}
```

列表响应示例：

```json
{
  "code": 0,
  "msg": "success",
  "data": {
    "list": [{ "yang_id": 10, "yang_category_id": 3, "yang_title": "营地选址的六个原则", "yang_category_name": "庇护所搭建", "yang_author": "陈岩", "yang_read_count": 640, "yang_is_featured": 0, "yang_published_at": "2026-10-26T00:40:00.000Z" }],
    "total": 10,
    "page": 1,
    "pageSize": 8
  }
}
```

校验失败示例：

```json
{ "code": 400, "msg": "标题至少 2 个字", "data": null }
```

### 4. 技能管理

| 项目 | 内容 |
| --- | --- |
| 列表 | `GET /api/admin/skills?page=1&pageSize=8&keyword=镜&difficulty=进阶` |
| 新增 | `POST /api/admin/skills` |
| 修改 | `PUT /api/admin/skills/8` |
| 删除 | `DELETE /api/admin/skills/8` |
| 修改时间 | 2026-12-08 |

请求体示例：

```json
{
  "categoryId": 8,
  "name": "信号镜求救",
  "difficulty": "进阶",
  "environment": "开阔山地，日照条件好",
  "duration": "10 分钟",
  "steps": "第一步……\n第二步……",
  "caution": "不要直视反射光，避免伤眼"
}
```

说明：`difficulty` 仅允许 `入门`、`进阶`、`高阶`。

### 5. 用户管理

| 项目 | 内容 |
| --- | --- |
| 列表 | `GET /api/admin/users?page=1&pageSize=8&keyword=test&role=user` |
| 新增 | `POST /api/admin/users` |
| 修改 | `PUT /api/admin/users/12` |
| 删除 | `DELETE /api/admin/users/12` |
| 修改时间 | 2026-12-08 |

新增请求体示例：

```json
{ "username": "yang001", "password": "abc12345", "nickname": "杨长鉷", "role": "user" }
```

修改请求体示例（密码留空表示不修改）：

```json
{ "nickname": "杨长鉷", "role": "admin", "password": "" }
```

说明：密码使用 bcrypt 加密后入库；`yang_role` 仅允许 `admin`、`user`；删除当前登录账号返回 `{ "code": 400, "msg": "不能删除当前登录的账号", "data": null }`。

### 6. 实测记录（2026-12-08）

- 未登录访问 `/api/admin/articles` 与 `/api/admin/skills`：HTTP 401。
- 新增文章 → 列表出现新记录 → 修改标题 → 删除，四步均返回 `code=0`。
- 按关键词搜索“后台测试”命中 1 条；分页第 1 页 8 条、共 10 条。
- 提交缺标题/摘要的请求：HTTP 400。
- 删除当前登录账号：HTTP 400，提示不能删除当前登录账号。
