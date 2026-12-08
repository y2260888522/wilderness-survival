<!-- 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-23 | 大模型：DeepSeek-V4.1-Flash -->
# AI 新闻列表 · Supabase 数据库说明

> 本文件记录 AI 新闻列表功能的全部数据库信息：项目地址、表结构、建表 SQL、RLS 策略、20 条模拟数据、常用查询与前端调用方式。仅凭本文件即可在新环境中完整重建。

## 一、项目连接信息

| 项目 | 值 |
| --- | --- |
| 服务商 | Supabase |
| 项目引用 project_ref | `rmyuxqmijhkozmgqzsbj` |
| API 地址 Project URL | `https://rmyuxqmijhkozmgqzsbj.supabase.co` |
| REST 地址 | `https://rmyuxqmijhkozmgqzsbj.supabase.co/rest/v1/yuan_ai_news` |
| MCP 地址 | `https://mcp.supabase.com/mcp?project_ref=rmyuxqmijhkozmgqzsbj&features=docs%2Caccount%2Cdatabase%2Cdebugging%2Cdevelopment%2Cfunctions%2Cbranching%2Cfeedback%2Cnotebooks` |
| 前端使用 key 类型 | publishable / anon（只读，公开） |
| publishable key | `sb_publishable_dsO4hA-GTAHWsqYqXIoF0g_8typ5xHd` |
| anon key（JWT） | `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJteXV4cW1pamhrb3ptZ3F6c2JqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU0MjgwNzMsImV4cCI6MjExMTAwNDA3M30.5W7hyfFjEw52flCA3T8TTZhXSfUywBrRzOfl6X8FIN4` |
| 表名 | `public.yuan_ai_news` |
| 数据行数 | 20 条 |

说明：`anon` / `publishable` key 只能读取（表开启了仅 SELECT 的 RLS 策略），写入与建表需通过 Supabase 控制台或 MCP 的 service_role 权限执行。

## 二、表结构

表：`public.yuan_ai_news`（AI 新闻列表）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| yuan_id | bigint | 主键，identity | 新闻主键 |
| yuan_title | varchar(160) | not null | 标题 |
| yuan_summary | varchar(400) | not null | 摘要 |
| yuan_content | text | not null | 正文，段落之间用空行分隔 |
| yuan_category | varchar(40) | not null | 分类：大模型/多模态/智能体/开源生态/硬件算力/行业应用/政策监管/学术前沿 |
| yuan_source | varchar(60) | not null | 来源媒体 |
| yuan_author | varchar(60) | 可空 | 作者 |
| yuan_cover_url | text | 可空 | 封面图地址 |
| yuan_tags | text[] | not null，默认 `{}` | 标签数组 |
| yuan_views | integer | not null，默认 0 | 阅读量 |
| yuan_is_featured | boolean | not null，默认 false | 是否头条 |
| yuan_published_at | timestamptz | not null，默认 now() | 发布时间 |
| yuan_created_at | timestamptz | not null，默认 now() | 入库时间 |

索引：

- `yuan_idx_ai_news_published`：`(yuan_published_at desc)`
- `yuan_idx_ai_news_category`：`(yuan_category)`

## 三、建表 SQL

```sql
create table if not exists public.yuan_ai_news (
  yuan_id bigint generated always as identity primary key,
  yuan_title varchar(160) not null,
  yuan_summary varchar(400) not null,
  yuan_content text not null,
  yuan_category varchar(40) not null,
  yuan_source varchar(60) not null,
  yuan_author varchar(60),
  yuan_cover_url text,
  yuan_tags text[] not null default '{}',
  yuan_views integer not null default 0,
  yuan_is_featured boolean not null default false,
  yuan_published_at timestamptz not null default now(),
  yuan_created_at timestamptz not null default now()
);

comment on table public.yuan_ai_news is 'AI 新闻列表';
comment on column public.yuan_ai_news.yuan_id is '新闻主键';
comment on column public.yuan_ai_news.yuan_title is '标题';
comment on column public.yuan_ai_news.yuan_summary is '摘要';
comment on column public.yuan_ai_news.yuan_content is '正文，段落之间用空行分隔';
comment on column public.yuan_ai_news.yuan_category is '分类：大模型/多模态/智能体/开源生态/硬件算力/行业应用/政策监管/学术前沿';
comment on column public.yuan_ai_news.yuan_source is '来源媒体';
comment on column public.yuan_ai_news.yuan_author is '作者';
comment on column public.yuan_ai_news.yuan_cover_url is '封面图地址';
comment on column public.yuan_ai_news.yuan_tags is '标签数组';
comment on column public.yuan_ai_news.yuan_views is '阅读量';
comment on column public.yuan_ai_news.yuan_is_featured is '是否头条';
comment on column public.yuan_ai_news.yuan_published_at is '发布时间';
comment on column public.yuan_ai_news.yuan_created_at is '入库时间';

create index if not exists yuan_idx_ai_news_published on public.yuan_ai_news (yuan_published_at desc);
create index if not exists yuan_idx_ai_news_category on public.yuan_ai_news (yuan_category);
```

## 四、RLS 行级安全策略

```sql
alter table public.yuan_ai_news enable row level security;

drop policy if exists yuan_ai_news_public_read on public.yuan_ai_news;
create policy yuan_ai_news_public_read on public.yuan_ai_news for select using (true);

grant select on public.yuan_ai_news to anon, authenticated;
```

策略说明：仅开放匿名读取，前端使用 anon / publishable key 只能执行 SELECT，无法插入、修改或删除数据。

## 五、20 条模拟数据

```sql
insert into public.yuan_ai_news
  (yuan_title, yuan_summary, yuan_content, yuan_category, yuan_source, yuan_author, yuan_tags, yuan_views, yuan_is_featured, yuan_published_at)
values
('DeepSeek 发布 V4.1-Flash：推理成本再降六成，上下文扩展到 100 万 token',
 '新版在保持数学与代码能力的前提下，把单位 token 推理成本压到上一代的 40%，并支持百万级上下文检索。',
 'DeepSeek 在 11 月 22 日的技术开放日上发布 V4.1-Flash。官方给出的对比数据显示，在同等数学与代码基准上，新版单 token 推理成本约为上一代 V4 的 40%，同时把可用上下文从 256K 扩展到 100 万 token。

价格下降主要来自三方面：稀疏专家路由的命中率优化、KV 缓存的分段复用，以及针对长文本的检索式注意力。团队同时开源了推理侧的调度插件，方便自建集群复用。

开发者反馈，新模型在处理整份招标文件、长代码仓库时不必再手工切片，但对超长输入的首次响应延迟仍有明显上升，官方建议配合摘要缓存使用。',
 '大模型', '机器之心', '李明远', '{"大模型","推理优化","长上下文"}', 18234, true, '2026-11-22 09:20:00+08'),
('OpenAI 推出 GPT-5.5 企业版，强调可控推理与审计日志',
 '企业版新增推理过程留痕、内容分级拦截和私有化部署选项，面向金融与医疗客户开放。',
 'OpenAI 面向企业客户推出 GPT-5.5 企业版，重点不再是单纯的分数提升，而是推理过程的可控性与可审计性。

新版提供推理链路留痕、敏感内容分级拦截以及私有化部署三种能力，管理员可以在控制台查看每一次工具调用的完整记录。金融与医疗行业客户还可以开启数据驻留选项，把推理流量限制在指定区域。

业内分析认为，这一版本标志着大模型竞争从能力比拼转向合规与运维体验的比拼，企业采购时的评估维度也会随之改变。',
 '大模型', '量子位', '王思远', '{"大模型","企业服务","合规"}', 15210, false, '2026-11-21 14:05:00+08'),
('阿里通义发布 AgentOS 2.0，支持多智能体协同调度',
 '新版本提供任务编排、工具注册与权限沙箱，多个智能体可按角色分工完成长链路任务。',
 '阿里通义实验室发布 AgentOS 2.0，把多智能体协作做成了平台能力。开发者只需声明角色、可用工具和交付标准，系统会自动完成任务拆解与调度。

新版本内置工具注册中心、权限沙箱和运行轨迹回放，长链路任务中途失败时可以从中断点恢复，而不是整条重跑。官方演示中，三个智能体协作完成了一份包含数据抓取、图表生成和文案润色的周报。

目前 AgentOS 2.0 已开放内测，个人开发者可免费试用基础调度能力。',
 '智能体', '36氪', '陈慕白', '{"智能体","工作流","阿里"}', 12876, false, '2026-11-20 10:30:00+08'),
('字节 Seedance 2.0 开放 API，15 秒 1080p 视频生成缩短到 8 秒',
 '新版本强化镜头连续性，支持首尾帧约束与局部重绘，按秒计费单价比上一代下调约 35%。',
 '字节跳动 Seedance 2.0 视频生成模型正式开放 API。官方数据显示，生成一条 15 秒 1080p 视频的平均耗时从上一代的 23 秒缩短到 8 秒。

新版本在镜头连续性上做了专门优化，同一段提示词多次生成时人物外观和场景光照更稳定，适合广告分镜和短视频素材批量生产。API 支持首帧、尾帧约束以及局部区域重绘。

价格方面，按秒计费的单价比上一代下调约 35%，但高分辨率与长时长组合仍有一定配额限制。',
 '多模态', '机器之心', '赵一鸣', '{"多模态","视频生成","API"}', 20043, true, '2026-11-19 16:12:00+08'),
('Meta 开源 Llama 5 系列 8B 与 70B 权重，采用宽松商用许可',
 '70B 版本在多项基准上接近上一代 405B 水平，8B 量化后可在手机端运行。',
 'Meta 发布 Llama 5 系列的 8B 与 70B 权重，并采用允许商用的宽松许可证，仅要求在产品中保留归属声明。

官方博客称，70B 版本在推理、代码与多语言基准上接近上一代 405B 的水平，显存需求却下降到单机双卡可部署。8B 版本则主打端侧与边缘设备，量化后可在手机上运行。

社区反应积极，多个推理框架在发布当天就完成了适配，但许可证中关于月活超过一定规模需单独授权的条款仍引发讨论。',
 '开源生态', 'InfoQ', '周子康', '{"开源","大模型","许可证"}', 16788, false, '2026-11-18 08:45:00+08'),
('英伟达 Rubin 架构 GPU 进入量产，单机柜算力提升至三倍',
 '新架构同步提升显存与互联带宽，液冷设计把能效比提高近一倍。',
 '英伟达宣布 Rubin 架构 GPU 进入量产阶段。相比上一代，单机柜的整机算力提升至约三倍，同时通过液冷方案把能效比提高近一倍。

新架构把显存带宽与互联带宽同步提升，重点面向万亿参数模型的训练与长上下文推理。官方给出的参考设计中，一个机柜即可承载过去需要三个机柜才能完成的推理负载。

供应链人士透露，首批产能已被云厂商预订，中小企业的采购窗口可能推迟到明年下半年。',
 '硬件算力', '钛媒体', '刘承宇', '{"算力","GPU","数据中心"}', 11025, false, '2026-11-17 11:20:00+08'),
('三甲医院上线 AI 辅助影像诊断，肺结节检出率提升 12%',
 '系统在医生阅片时同步标注可疑区域并给出随访建议，所有结果保留模型版本号。',
 '某三甲医院与科技公司联合上线的 AI 辅助影像诊断系统，在试运行的六个月里把肺结节的检出率提升了 12 个百分点。

系统并不替代医生出报告，而是在医生阅片时同步给出可疑区域标注和随访建议，所有结果都保留可追溯的模型版本号。医院方面表示，早期肺癌的漏诊主要发生在小结节，AI 在这一点上补位明显。

双方下一步计划把能力扩展到骨折与脑出血筛查，但仍需通过医疗器械审批流程。',
 '行业应用', '健康界', '林知夏', '{"医疗","影像诊断","落地"}', 9432, false, '2026-11-16 09:10:00+08'),
('欧盟 AI 法案第二阶段生效，通用模型需披露训练数据摘要',
 '具有系统性风险的模型还需完成对抗测试并建立事件上报机制，违规可能按营收比例罚款。',
 '欧盟 AI 法案第二阶段条款正式生效，通用目的模型提供方需要公开训练数据摘要、版权合规说明以及系统性风险评估报告。

对于被认定为具有系统性风险的模型，还需在投放市场前完成对抗测试并建立事件上报机制。未按要求披露的模型可能面临按全球营收比例计算的罚款。

多家欧洲企业表示合规成本上升明显，但也有观点认为，明确的数据披露要求反而降低了采购方的法律不确定性。',
 '政策监管', '界面新闻', '何雨桐', '{"监管","合规","欧盟"}', 8120, false, '2026-11-15 18:40:00+08'),
('NeurIPS 2026 最佳论文：稀疏注意力让千亿模型推理提速 4.7 倍',
 '作者提出按内容动态选择注意力头与位置，训练稳定且可迁移到已有模型。',
 'NeurIPS 2026 最佳论文授予一项稀疏注意力改进工作。作者提出按内容动态选择注意力头与位置的方案，在千亿参数模型上把推理速度提升 4.7 倍。

与传统固定稀疏模式不同，该方法的稀疏结构由输入内容决定，训练时通过对齐损失保持稳定，推理时只需微调即可迁移到已有模型。

论文同时开源了 CUDA 实现与评测脚本，作者称在长文本场景下几乎没有精度损失，后续将探索与 KV 缓存压缩方案的结合。',
 '学术前沿', '学术头条', '沈亦舟', '{"论文","注意力机制","推理加速"}', 7345, false, '2026-11-14 13:00:00+08'),
('Claude 编程智能体接入主流 IDE，可自主提交 PR 并跑通测试',
 '智能体先输出执行计划，再修改文件、运行测试，全部通过后提交 PR，写操作限制在沙箱内。',
 'Anthropic 的 Claude 编程智能体正式接入主流 IDE。开发者描述需求后，智能体可以读取仓库、修改多个文件、运行测试并在全部通过后提交 PR。

与早期补全工具不同，它会在动手前先输出执行计划，遇到失败会回看日志自行重试，超过预设成本上限则暂停等待确认。官方强调所有写操作都在容器沙箱内完成。

首批使用者反馈，处理依赖升级和测试补齐效果最好，涉及架构调整时仍需要人工把关。',
 '智能体', '少数派', '苏哲', '{"智能体","编程","IDE"}', 14002, false, '2026-11-13 20:15:00+08'),
('讯飞星火语音大模型支持 32 种方言实时转写',
 '嘈杂环境下准确率较上一代提升约 15%，并提供说话人分离与关键词高亮接口。',
 '科大讯飞发布星火语音大模型更新，支持 32 种方言的实时转写，覆盖粤语、闽南语、川渝方言等常见口音。

新版本在嘈杂环境下的识别鲁棒性提升明显，电话录音、会议现场等低信噪比场景的准确率较上一代提高约 15%。同时提供说话人分离与关键词高亮接口。

团队表示，方言识别的主要难点在于标注数据稀缺，此次通过跨方言迁移学习显著降低了标注成本。',
 '多模态', '量子位', '吴桐', '{"语音","方言","实时转写"}', 6688, false, '2026-11-12 15:35:00+08'),
('Hugging Face 上线许可证扫描器，自动标注商用风险',
 '扫描器识别权重许可证类型并汇总依赖库许可，可导出为合规清单。',
 'Hugging Face 上线模型许可证扫描器，可以自动识别仓库中模型权重的许可证类型，并标注商用、二次分发和再训练方面的潜在风险。

扫描结果会与模型卡、依赖库许可证一起汇总成报告，企业用户可导出为合规清单。对于许可证缺失或自相矛盾的仓库，系统会给出醒目提示。

平台表示，此举是为应对企业落地时日益增长的合规审查需求，后续还会加入训练数据来源的追溯标签。',
 '开源生态', 'InfoQ', '周子康', '{"开源","许可证","工具"}', 5210, false, '2026-11-11 10:05:00+08'),
('月之暗面 Kimi K3 发布，200 万字上下文进入实用阶段',
 '长文档按条款检索的准确率明显提升，成本约为分段调用方案的三分之一。',
 '月之暗面发布 Kimi K3，把上下文窗口扩展到 200 万字，并宣布在长文档检索任务上进入实用阶段。

官方测试显示，处理一份 300 页的合同并按条款检索时，K3 的答案准确率明显高于上一代，且成本只有分段调用方案的三分之一。模型同时支持文件级引用，便于核对出处。

团队提醒，超长上下文并不等于可以放弃检索增强，对结构化程度低的数据仍建议先做切分与索引。',
 '大模型', '36氪', '陈慕白', '{"大模型","长上下文","Kimi"}', 17320, false, '2026-11-10 19:00:00+08'),
('顺丰无人配送车接入大模型调度，末端时效提升 18%',
 '系统综合天气、路况与件量动态规划路径，异常件由模型给出处置建议后交人工确认。',
 '顺丰在部分城市试点把末端配送调度交给大模型。系统综合天气、路况、件量与收件人习惯，动态生成无人配送车的路径与停靠点。

试运行数据显示，末端平均送达时效提升 18%，无人车空驶里程下降约 12%。遇到异常件时，模型会生成处置建议并交由人工确认。

公司表示，下一步将把能力扩展到仓内分拣，但涉及大量实时约束，仍需与传统运筹优化算法结合使用。',
 '行业应用', '钛媒体', '刘承宇', '{"物流","无人配送","调度"}', 7904, false, '2026-11-09 09:50:00+08'),
('国产存算一体芯片流片成功，推理功耗降至五分之一',
 '在 7B 参数模型上可达每秒 120 token 生成速度，短期对标边缘推理市场。',
 '国内一支团队宣布存算一体 AI 芯片流片成功，在典型推理负载下功耗降至传统方案的约五分之一。

该芯片把计算单元与存储单元做在同一阵列内，减少数据搬运开销，适合矩阵乘加密集的推理任务。测试数据显示，在 7B 参数模型上可达到每秒 120 token 的生成速度。

团队坦言，存算一体在训练场景和大模型并行方面仍有局限，短期目标是对标边缘推理与端侧设备市场。',
 '硬件算力', '电子发烧友', '郑源', '{"芯片","存算一体","低功耗"}', 6058, false, '2026-11-08 14:25:00+08'),
('网信办发布生成式 AI 内容标识管理办法配套细则',
 '细则明确显式与隐式标识要求，平台需建立核验机制，设置六个月过渡期。',
 '国家网信办发布生成式 AI 内容标识管理办法的配套细则，明确了显式标识与隐式标识的具体要求。

细则要求服务提供者在生成内容的显著位置添加提示，同时在文件元数据中写入可追溯标识；对深度合成内容，还需在传播环节保持标识不被去除。

平台方需建立标识核验机制，未按要求执行的应用可能被要求整改或下架，细则自发布之日起设置六个月过渡期。',
 '政策监管', '界面新闻', '何雨桐', '{"监管","内容标识","国内"}', 8876, false, '2026-11-07 17:10:00+08'),
('DeepMind 提出世界模型 Dreamer 4，可零样本迁移到新环境',
 '智能体仅靠虚拟环境中的想象就能学到可迁移策略，显著降低真实环境试错成本。',
 'DeepMind 公布世界模型 Dreamer 4，让智能体仅通过在虚拟环境中想象就能学到可迁移的策略。

与前代相比，新模型在潜在空间的预测精度显著提高，训练完成后可以直接迁移到未见过的场景，零样本完成简单的导航与操作任务。

研究者指出，世界模型的意义在于降低真实环境试错成本，但目前仍依赖大量离线数据，如何保证想象与现实一致是下一步的关键问题。',
 '学术前沿', '机器之心', '赵一鸣', '{"世界模型","强化学习","论文"}', 6890, false, '2026-11-05 12:40:00+08'),
('开源自托管智能体框架 OpenHands 1.0 发布，默认本地沙箱执行',
 '提供任务队列、失败重试与人工接管入口，研发流程可完全跑在自己的服务器上。',
 '开源自托管智能体框架 OpenHands 1.0 正式发布，默认在本地容器沙箱中执行代码与工具调用。

新版本提供任务队列、失败重试和人工接管入口，开发者可以在自己的服务器上完整跑通一个自动化研发流程，不必把代码上传到第三方服务。

项目维护者表示，1.0 的重点是把运行时的安全边界做扎实，后续会补充多智能体协作与成本统计功能。',
 '智能体', 'InfoQ', '苏哲', '{"开源","智能体","沙箱"}', 5477, false, '2026-11-03 11:15:00+08'),
('Adobe Firefly 4 支持图层级编辑，可对局部区域重绘',
 '可只选中画面中的某个对象重绘，并支持跨图保持角色一致性，结果附带内容凭证。',
 'Adobe 发布 Firefly 4，新增图层级编辑能力，用户可以只选中画面中的某个对象进行重绘，而不影响其余区域。

新版本支持按参考图约束风格，并能在多张图中保持角色一致性，适合电商主图与品牌物料的批量调整。生成结果同时附带内容凭证信息。

设计社区反馈，局部重绘的边界融合质量较上一代提升明显，但对复杂光影场景仍需多次尝试。',
 '多模态', '设计癖', '罗清', '{"设计","图像编辑","Firefly"}', 4390, false, '2026-11-02 16:00:00+08'),
('AI 教学助手进入 3000 所中小学，教师备课时间平均缩短 40%',
 '助手承担课件初稿、习题分层与学情汇总，超七成教师会逐条核对事实性表述。',
 '一项覆盖 3000 所中小学的调研显示，接入 AI 教学助手后，教师平均备课时间缩短约 40%。

助手主要承担课件初稿生成、习题分层与学情汇总三类工作，教师在此基础上做二次修改。调研同时发现，教师对 AI 生成内容的核对意识明显增强，超过七成会逐条检查事实性表述。

专家提醒，工具提升的是效率而非教学质量，学校仍需建立内容审核与数据保护机制。',
 '行业应用', '中国教育报', '林知夏', '{"教育","教学助手","落地"}', 5120, false, '2026-10-30 08:30:00+08');
```

封面图按分类统一写入：

```sql
update public.yuan_ai_news set yuan_cover_url = 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=futuristic%20AI%20data%20center%20with%20glowing%20neural%20network%20visualization%2C%20blue%20tones%2C%20cinematic&image_size=landscape_4_3' where yuan_category = '大模型';
update public.yuan_ai_news set yuan_cover_url = 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=abstract%20multimodal%20AI%20concept%2C%20image%20text%20and%20sound%20waves%20merging%2C%20violet%20gradient&image_size=landscape_4_3' where yuan_category = '多模态';
update public.yuan_ai_news set yuan_cover_url = 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=autonomous%20AI%20agents%20as%20robotic%20assistants%20collaborating%20in%20a%20modern%20office%2C%20clean%20tech%20style&image_size=landscape_4_3' where yuan_category = '智能体';
update public.yuan_ai_news set yuan_cover_url = 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=open%20source%20code%20on%20laptop%20screen%20in%20dark%20room%2C%20developer%20workspace%2C%20warm%20lamp%20light&image_size=landscape_4_3' where yuan_category = '开源生态';
update public.yuan_ai_news set yuan_cover_url = 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=macro%20shot%20of%20advanced%20AI%20GPU%20chip%20on%20circuit%20board%2C%20cyan%20glow%2C%20high%20detail&image_size=landscape_4_3' where yuan_category = '硬件算力';
update public.yuan_ai_news set yuan_cover_url = 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=doctor%20reviewing%20AI%20assisted%20medical%20imaging%20on%20clinical%20monitor%2C%20hospital%2C%20professional%20photo&image_size=landscape_4_3' where yuan_category = '行业应用';
update public.yuan_ai_news set yuan_cover_url = 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=official%20policy%20documents%20and%20digital%20regulation%20concept%2C%20gavel%20near%20laptop%2C%20neutral%20lighting&image_size=landscape_4_3' where yuan_category = '政策监管';
update public.yuan_ai_news set yuan_cover_url = 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=research%20paper%20with%20mathematical%20formulas%20hologram%2C%20science%20laboratory%2C%20blue%20and%20white&image_size=landscape_4_3' where yuan_category = '学术前沿';
```

## 六、常用查询

按发布时间倒序分页：

```sql
select * from public.yuan_ai_news
order by yuan_published_at desc
limit 6 offset 0;
```

按分类筛选：

```sql
select * from public.yuan_ai_news
where yuan_category = '大模型'
order by yuan_published_at desc;
```

关键词搜索（标题 / 摘要 / 来源）：

```sql
select * from public.yuan_ai_news
where yuan_title ilike '%模型%'
   or yuan_summary ilike '%模型%'
   or yuan_source ilike '%模型%'
order by yuan_published_at desc;
```

头条：

```sql
select * from public.yuan_ai_news
where yuan_is_featured = true
order by yuan_published_at desc
limit 2;
```

## 七、前端调用方式

- 页面：`frontend/news.html`
- 脚本：`frontend/js/news.js`
- SDK：`frontend/js/vendor/supabase.js`（supabase-js v2.45.4 UMD，已下载到本地，无任何 CDN 依赖）
- 后端：不经过 `backend/`，前端直接用 supabase-js 访问 Supabase REST 接口

初始化：

```js
const yuan_client = window.supabase.createClient(
  'https://rmyuxqmijhkozmgqzsbj.supabase.co',
  'sb_publishable_dsO4hA-GTAHWsqYqXIoF0g_8typ5xHd'
);
```

查询示例：

```js
// 分页列表
const { data, count, error } = await yuan_client
  .from('yuan_ai_news')
  .select('*', { count: 'exact' })
  .order('yuan_published_at', { ascending: false })
  .range(0, 5);

// 分类筛选
yuan_client.from('yuan_ai_news').select('*').eq('yuan_category', '大模型');

// 关键词搜索
yuan_client.from('yuan_ai_news').select('*')
  .or('yuan_title.ilike.%推理%,yuan_summary.ilike.%推理%');

// 详情
yuan_client.from('yuan_ai_news').select('*').eq('yuan_id', 1).single();
```

REST 直连示例（curl）：

```bash
curl "https://rmyuxqmijhkozmgqzsbj.supabase.co/rest/v1/yuan_ai_news?select=*&order=yuan_published_at.desc&limit=6" \
  -H "apikey: <publishable_key>" \
  -H "Authorization: Bearer <publishable_key>"
```

---

## 三、Supabase AI 聊天（Edge Function）

> 2026-11-26 追加。聊天功能不再经过 Node 后端：浏览器直接请求 Supabase Edge Function `yuan-ai-chat`，由函数读取配置、调用 SiliconFlow，并把对话写入 `public.yuan_ai_chat_messages`。

### 1. Edge Function 信息

| 项目 | 值 |
| --- | --- |
| 函数名 | `yuan-ai-chat` |
| 调用地址 | `https://rmyuxqmijhkozmgqzsbj.supabase.co/functions/v1/yuan-ai-chat` |
| 请求方式 | `POST` 发送消息；`GET ?sessionId=xxx` 读取历史 |
| 鉴权 | `verify_jwt = true`，前端携带 anon key 的 Bearer Token |
| 运行环境变量 | `SUPABASE_URL`、`SUPABASE_SERVICE_ROLE_KEY`（由 Supabase 自动注入） |
| 聊天模型 | `deepseek-ai/DeepSeek-V4-Flash`，temperature 0.3，超时 90 秒 |
| 数据库访问 | 使用 service_role，绕过 RLS 读写配置表与消息表 |

### 2. 建表 SQL（配置表）

```sql
create table if not exists public.yuan_ai_config (
  yuan_key text primary key,
  yuan_value text not null,
  yuan_note text,
  yuan_created_at timestamptz not null default now()
);

comment on table public.yuan_ai_config is 'AI 聊天配置：大模型接口地址、模型名与密钥，仅 Edge Function 的 service_role 可读';

alter table public.yuan_ai_config enable row level security;
revoke all on public.yuan_ai_config from anon, authenticated;

insert into public.yuan_ai_config (yuan_key, yuan_value, yuan_note) values
  ('siliconflow_api_key', '<SILICONFLOW_API_KEY，与 backend/.env 一致>', 'SiliconFlow 密钥，仅 service_role 可读'),
  ('siliconflow_api_url', 'https://api.siliconflow.cn/v1/chat/completions', '聊天补全接口地址'),
  ('siliconflow_model', 'deepseek-ai/DeepSeek-V4-Flash', '默认聊天模型')
on conflict (yuan_key) do update set yuan_value = excluded.yuan_value, yuan_note = excluded.yuan_note;
```

说明：配置表开启 RLS 且未创建任何策略，并撤销 `anon`、`authenticated` 权限，因此浏览器无法读取密钥；生产环境建议改用 `supabase secrets set SILICONFLOW_API_KEY=...` 与 `Deno.env.get()`。

### 3. 建表 SQL（消息表）

```sql
create table if not exists public.yuan_ai_chat_messages (
  yuan_id bigint generated by default as identity primary key,
  yuan_session_id text not null,
  yuan_role text not null check (yuan_role in ('system','user','assistant')),
  yuan_content text not null,
  yuan_model text,
  yuan_tokens integer,
  yuan_created_at timestamptz not null default now()
);

comment on table public.yuan_ai_chat_messages is 'AI 聊天消息记录，按会话分组，仅 Edge Function 读写';
create index if not exists yuan_ai_chat_messages_session_idx
  on public.yuan_ai_chat_messages (yuan_session_id, yuan_id);

alter table public.yuan_ai_chat_messages enable row level security;
revoke all on public.yuan_ai_chat_messages from anon, authenticated;
```

### 4. 测试数据（8 条，会话 demo-2026-11）

```sql
insert into public.yuan_ai_chat_messages (yuan_session_id, yuan_role, yuan_content, yuan_model, yuan_tokens) values
  ('demo-2026-11', 'user', '在野外找不到干净水源时，应该优先去哪里找水？', null, null),
  ('demo-2026-11', 'assistant', '优先选择流动水：山涧、溪流上游比静水池塘更安全；取水点要避开动物尸体、粪便和农田下游。取到水后仍需过滤并煮沸。', 'deepseek-ai/DeepSeek-V4-Flash', 186),
  ('demo-2026-11', 'user', '没有打火机，潮湿环境下怎么生火？', null, null),
  ('demo-2026-11', 'assistant', '先找干燥的引火物：桦树皮、松针、棉花蘸凡士林；把树皮纤维搓成蓬松火绒，用打火石从侧面打出火星，先引燃火绒再加细枝。', 'deepseek-ai/DeepSeek-V4-Flash', 214),
  ('demo-2026-11', 'user', '只有一个外套，低温夜里如何保温？', null, null),
  ('demo-2026-11', 'assistant', '先隔离地面再包裹身体：用树枝、落叶铺出隔热层，把外套当睡袋，重点保暖颈部、腋下和腹股沟，保持衣物干燥并少量多次补充温热糖水。', 'deepseek-ai/DeepSeek-V4-Flash', 198),
  ('demo-2026-11', 'user', '迷路后应该继续走还是原地等待？', null, null),
  ('demo-2026-11', 'assistant', '立即停止前进，执行“三三制”：三小时内保证保暖、饮水和庇护，再决定行动；同时用三次重复的哨声、火光或闪光发出求救信号。', 'deepseek-ai/DeepSeek-V4-Flash', 205);
```

### 5. 前端调用示例

```javascript
const yuan_base = 'https://rmyuxqmijhkozmgqzsbj.supabase.co/functions/v1/yuan-ai-chat';
const yuan_headers = {
  'Content-Type': 'application/json',
  apikey: '<anon key>',
  Authorization: 'Bearer <anon key>'
};

// 发送消息
await fetch(yuan_base, {
  method: 'POST',
  headers: yuan_headers,
  body: JSON.stringify({
    sessionId: 'yuan-xxx',
    messages: [
      { role: 'system', content: '你是荒野求生科普网站的助手…' },
      { role: 'user', content: '在野外迷路时，第一步应该做什么？' }
    ]
  })
});

// 读取历史
await fetch(`${yuan_base}?sessionId=yuan-xxx`, { headers: yuan_headers });
```

### 6. 实测记录（2026-11-26）

- `GET ?sessionId=demo-2026-11` 返回 8 条测试消息，HTTP 200。
- `POST` 提问“在野外迷路时最应该先做什么”，返回 `code=0`，模型 `deepseek-ai/DeepSeek-V4-Flash`，`total_tokens=311`。
- 页面实测提问一次返回 322 tokens、耗时 6.1 秒，刷新后成功加载 2 条历史，数据库新增 2 条记录。
