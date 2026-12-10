# 数据库构建记录（yang_database.md）

> 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash

> 本文件按执行顺序记录建库、建表与测试数据 SQL，仅凭本文件即可在新机器上完整重建数据库。

- 数据库：MySQL 8.0 / 库名由 backend/.env 中的 DB_NAME 指定（当前为 wilderness_survival）

## 一、创建数据库（执行顺序 1）

```sql
DROP DATABASE IF EXISTS `wilderness_survival`;
CREATE DATABASE `wilderness_survival` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `wilderness_survival`;
```

## 二、建表 SQL（执行顺序 2）

```sql
/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
SET NAMES utf8mb4;

DROP TABLE IF EXISTS yang_quiz_questions;
DROP TABLE IF EXISTS yang_tips;
DROP TABLE IF EXISTS yang_gear;
DROP TABLE IF EXISTS yang_skills;
DROP TABLE IF EXISTS yang_articles;
DROP TABLE IF EXISTS yang_categories;

CREATE TABLE yang_categories (
  yang_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '分类主键',
  yang_name VARCHAR(40) NOT NULL COMMENT '分类名称',
  yang_slug VARCHAR(40) NOT NULL COMMENT '英文标识',
  yang_icon VARCHAR(30) NOT NULL COMMENT '图标标识',
  yang_description VARCHAR(160) NOT NULL COMMENT '分类简介',
  yang_sort_order INT NOT NULL DEFAULT 0 COMMENT '排序值',
  PRIMARY KEY (yang_id),
  UNIQUE KEY yang_uk_slug (yang_slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='科普知识分类';

CREATE TABLE yang_articles (
  yang_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '文章主键',
  yang_category_id INT UNSIGNED NOT NULL COMMENT '所属分类',
  yang_title VARCHAR(120) NOT NULL COMMENT '标题',
  yang_summary VARCHAR(300) NOT NULL COMMENT '摘要',
  yang_content MEDIUMTEXT NOT NULL COMMENT '正文（HTML）',
  yang_cover_image VARCHAR(500) NOT NULL COMMENT '封面图',
  yang_author VARCHAR(40) NOT NULL COMMENT '作者',
  yang_read_count INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '阅读量',
  yang_is_featured TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否精选',
  yang_published_at DATETIME NOT NULL COMMENT '发布时间',
  yang_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  yang_updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (yang_id),
  KEY yang_idx_category (yang_category_id),
  KEY yang_idx_featured (yang_is_featured),
  CONSTRAINT yang_fk_article_category FOREIGN KEY (yang_category_id) REFERENCES yang_categories (yang_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='科普文章';

CREATE TABLE yang_skills (
  yang_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '技能主键',
  yang_category_id INT UNSIGNED NOT NULL COMMENT '所属分类',
  yang_name VARCHAR(80) NOT NULL COMMENT '技能名称',
  yang_difficulty VARCHAR(20) NOT NULL COMMENT '难度：入门/进阶/高阶',
  yang_environment VARCHAR(80) NOT NULL COMMENT '适用环境',
  yang_duration VARCHAR(40) NOT NULL COMMENT '预计耗时',
  yang_steps TEXT NOT NULL COMMENT '操作步骤，每行一步',
  yang_caution VARCHAR(300) NOT NULL COMMENT '安全提示',
  PRIMARY KEY (yang_id),
  KEY yang_idx_skill_category (yang_category_id),
  CONSTRAINT yang_fk_skill_category FOREIGN KEY (yang_category_id) REFERENCES yang_categories (yang_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='实用求生技能';

CREATE TABLE yang_gear (
  yang_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '装备主键',
  yang_name VARCHAR(80) NOT NULL COMMENT '装备名称',
  yang_category VARCHAR(40) NOT NULL COMMENT '装备类别',
  yang_purpose VARCHAR(200) NOT NULL COMMENT '核心用途',
  yang_weight VARCHAR(30) NOT NULL COMMENT '重量',
  yang_price DECIMAL(10,2) NOT NULL COMMENT '参考价格',
  yang_rating DECIMAL(2,1) NOT NULL DEFAULT 0 COMMENT '评分（满分5分）',
  yang_image VARCHAR(500) NOT NULL COMMENT '图片',
  PRIMARY KEY (yang_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='求生装备清单';

CREATE TABLE yang_quiz_questions (
  yang_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '题目主键',
  yang_category VARCHAR(40) NOT NULL COMMENT '题目分类',
  yang_question VARCHAR(300) NOT NULL COMMENT '题干',
  yang_option_a VARCHAR(160) NOT NULL,
  yang_option_b VARCHAR(160) NOT NULL,
  yang_option_c VARCHAR(160) NOT NULL,
  yang_option_d VARCHAR(160) NOT NULL,
  yang_answer CHAR(1) NOT NULL COMMENT '正确选项 A/B/C/D',
  yang_explanation VARCHAR(300) NOT NULL COMMENT '答案解析',
  PRIMARY KEY (yang_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='求生知识自测题';

CREATE TABLE yang_tips (
  yang_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '贴士主键',
  yang_title VARCHAR(80) NOT NULL COMMENT '标题',
  yang_content VARCHAR(300) NOT NULL COMMENT '内容',
  yang_scene VARCHAR(40) NOT NULL COMMENT '适用场景',
  yang_level VARCHAR(20) NOT NULL COMMENT '重要程度：必知/建议/进阶',
  PRIMARY KEY (yang_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='野外生存小贴士';
```

## 三、测试数据 INSERT（执行顺序 3）

```sql
/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
SET NAMES utf8mb4;

INSERT INTO yang_categories (yang_id, yang_name, yang_slug, yang_icon, yang_description, yang_sort_order) VALUES
(1, '水源获取', 'water', 'water', '寻找、收集与净化野外饮用水，避免脱水与水源性疾病。', 1),
(2, '野外取火', 'fire', 'fire', '掌握多种生火方式，用火取暖、净水、烹饪与求救。', 2),
(3, '庇护所搭建', 'shelter', 'shelter', '在风雨与低温中搭建可靠庇护所，保存核心体温。', 3),
(4, '方向辨识', 'navigation', 'navigation', '没有 GPS 和指南针时，利用太阳、星象与地形判断方向。', 4),
(5, '野外急救', 'firstaid', 'firstaid', '处理扭伤、骨折、失温、中暑等常见野外伤情。', 5),
(6, '食物获取', 'food', 'food', '辨识可食用植物与安全获取野外食物，避免误食中毒。', 6),
(7, '天气判断', 'weather', 'weather', '读懂云、风与水位变化，提前规避暴雨与山洪。', 7),
(8, '求救信号', 'signal', 'signal', '使用声、光、烟与地面标记发出标准化求救信号。', 8);

INSERT INTO yang_articles (yang_id, yang_category_id, yang_title, yang_summary, yang_content, yang_cover_image, yang_author, yang_read_count, yang_is_featured, yang_published_at) VALUES
(1, 1, '野外如何找到安全饮用水：从寻源到消毒',
'缺水比饥饿更快致命。本文梳理寻源顺序、取水禁忌与三种可靠的水质处理方法，帮你在荒野喝到安全的水。',
'<p>在荒野中，缺水比饥饿更快致命。高温环境下，成年人每天至少需要 2 至 3 升水；一旦出现口渴、尿色加深、头晕或注意力涣散，说明脱水已经开始。</p><h3>寻找水源的优先级</h3><ul><li>流动的地表水：山涧、溪流，尽量取上游位置。</li><li>泉水与渗水：岩壁苔藓处常有渗水，可挖小坑汇集。</li><li>雨水：用防雨布、大树叶或容器收集。</li><li>植物取水：清晨收集露水，谨慎取用含水量高的藤本植物汁液。</li></ul><h3>这些水不要直接饮用</h3><p>看似清澈的溪水也可能携带动物粪便带来的细菌与寄生虫。所有野外水源都应处理后再饮用：煮沸 1 分钟以上、使用滤水器过滤、或按说明投加净水片。其中煮沸是最可靠的消毒方式。</p><h3>简易三级过滤</h3><p>用塑料瓶、细沙、木炭碎、碎石与布片可制作三级过滤器，它能去除泥沙与部分杂质，但不能杀灭微生物，过滤后的水仍需煮沸或消毒。</p><p>最后提醒：死水、发绿的水、有异味的水、营地下游的水，一律不取。</p>',
'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=clear%20mountain%20stream%20in%20dense%20forest%2C%20sunlight%20through%20trees%2C%20realistic%20photo&image_size=landscape_16_9',
'林野', 2180, 1, '2026-10-08 09:30:00'),
(2, 2, '无工具生火：五种可靠的点火方式',
'打火石、凸透镜、电池与弓钻，五种不依赖打火机的生火方法，附潮湿环境的取柴技巧。',
'<p>火能提供热量、净水、驱赶野兽和发出求救信号，是荒野生存中优先级最高的技能之一。生火前先想清楚三件事：引火物、柴火、挡风。</p><h3>五种点火方式</h3><ul><li>打火石：刮下镁粉后向火绒打出火花。</li><li>凸透镜：用放大镜或相机镜头聚焦阳光，持续对准同一点。</li><li>电池加钢丝棉：9V 电池正负极同时接触钢丝棉，瞬间引燃。</li><li>弓钻取火：弓、钻杆、火板与接火物配合，靠摩擦生热。</li><li>火犁法：在干燥软木槽内反复推拉硬木棒，产生黑色木屑引燃。</li></ul><h3>潮湿环境取柴</h3><p>优先寻找枯死后仍挂在树上的细枝、松脂、桦树皮，它们往往比地面枯枝更干燥。把湿柴劈开，内部的芯材通常仍是干的。</p><h3>安全用火</h3><p>清理火场周围 2 米内的枯叶与树枝，备好一桶水或沙土。离开营地前必须彻底熄灭，用手背靠近感受是否仍有热量。</p>',
'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=campfire%20with%20bright%20sparks%20in%20forest%20clearing%20at%20dusk%2C%20realistic&image_size=landscape_16_9',
'陈岩', 1960, 1, '2026-10-10 14:00:00'),
(3, 3, '三小时搭建应急庇护所：选址比造型更重要',
'从落叶堆到 A 形棚，三种零工具庇护所的做法，以及六个不能扎营的位置。',
'<p>庇护所的核心作用不是舒适，而是挡风、隔湿、保温。人体在湿冷环境中失温的速度远快于想象，因此入夜前必须完成搭建。</p><h3>三种应急庇护所</h3><ul><li>落叶堆：收集干燥落叶堆成 40 厘米以上厚度，钻入后外层再覆盖一层，保温效果出色。</li><li>单坡棚：找一根横木架在两点之间，用树枝斜靠形成骨架，再铺满树叶与针叶。</li><li>A 形棚：两侧枝条对靠形成人字形，底部垫干草隔湿，入口朝背风方向。</li></ul><h3>不能扎营的六个位置</h3><ul><li>枯树与松动岩石下方，防止落枝落石。</li><li>河谷底部与洪水线以下，夜间暴雨可能涨水。</li><li>山脊与风口，风大且易遭雷击。</li><li>动物饮水点与兽径上。</li><li>蚁巢、蜂巢附近。</li><li>陡坡与松土边缘，防止滑坡。</li></ul><p>先保证隔湿层足够厚，再考虑外观。身体与地面之间至少要有 10 厘米以上的干燥垫层。</p>',
'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=emergency%20shelter%20built%20from%20branches%20and%20leaves%20in%20forest%2C%20realistic%20photo&image_size=landscape_16_9',
'周朔', 1520, 1, '2026-10-12 08:20:00'),
(4, 4, '没有指南针如何辨别方向：太阳、影子与星象',
'影子定向、手表时针法、北极星定位，三种方法互相校验，阴天也有替代方案。',
'<p>失去方向感时，最危险的不是迷路本身，而是慌乱中做出错误决定。停下、补水、冷静判断，比盲目行走更重要。</p><h3>影子定向法</h3><p>在平地插一根直棍，标出影子顶端为点 A；等待 20 分钟左右标出新的影子顶端为点 B。北半球中纬度地区，A 到 B 的大致方向为东，两点中点与棍底的连线指向北。</p><h3>手表时针法</h3><p>北半球将时针对准太阳，时针与 12 点刻度的角平分线指向南方。使用北京时间时，需要按当地经度做时差修正，误差会随纬度降低而增大。</p><h3>夜间看北极星</h3><p>找到北斗七星，沿勺口两颗星连线方向延伸约五倍距离，即可定位北极星，它几乎指向正北。</p><h3>阴天的替代判断</h3><ul><li>观察树冠：向阳面枝叶更密。</li><li>观察苔藓：树干背阴面苔藓更厚。</li><li>观察风向与云层移动：结合已知地形做推断。</li></ul><p>无论用哪种方法，都建议同时记录行进轨迹并沿途做标记。</p>',
'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=hiker%20using%20sun%20and%20shadow%20to%20find%20direction%20in%20grassland%2C%20realistic&image_size=landscape_16_9',
'山径', 1340, 0, '2026-10-15 10:10:00'),
(5, 5, '野外扭伤与骨折：固定比复位更重要',
'扭伤后的 RICE 原则、骨折夹板固定要点，以及绝对不能做的几个动作。',
'<p>野外踝关节扭伤最常见，处理不当会加重出血与肿胀。记住一个原则：现场急救只做固定与减痛，不做强行复位。</p><h3>扭伤：RICE 原则</h3><ul><li>Rest：立即停止负重，就地休息。</li><li>Ice：用溪水浸湿毛巾或用冰袋冷敷 15 至 20 分钟。</li><li>Compression：弹性绷带适度加压，注意远端脚趾颜色。</li><li>Elevation：抬高患肢高于心脏水平，减轻肿胀。</li></ul><h3>骨折：夹板固定</h3><p>用树枝、登山杖或卷起的睡垫做夹板，长度需跨越受伤部位上下两个关节。先用软布垫好骨突处，再用三角巾或鞋带分段绑扎，绑扎后能插入一根手指为宜。</p><h3>不要做的事</h3><ul><li>不要试图把变形的肢体扳回原位。</li><li>不要用绳子直接勒紧皮肤。</li><li>不要给疑似脊柱损伤者随意搬动或扶坐。</li></ul><p>固定后尽快下撤就医，途中每 15 分钟检查一次末梢血液循环。</p>',
'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=first%20aid%20bandage%20wrapped%20around%20ankle%20in%20wilderness%2C%20close%20up%20realistic&image_size=landscape_16_9',
'何川', 1180, 0, '2026-10-16 16:40:00'),
(6, 6, '可食用野菜与有毒植物辨识：只吃百分之百认得的',
'常见可食用野菜清单、三类高危有毒植物，以及饥饿状态下的理性决策。',
'<p>野外觅食的第一原则是：只吃百分之百认得的植物。任何模棱两可的尝试都可能付出生命代价，饥饿状态下更需要克制。</p><h3>相对安全的常见野菜</h3><ul><li>蒲公英：叶片羽状深裂，折断有白色乳汁，嫩叶可焯水后食用。</li><li>马齿苋：肉质茎叶，叶片椭圆肥厚，常见于向阳草地。</li><li>荠菜：羽状裂叶，贴地生长，开白色小花。</li><li>蕨菜：卷曲幼芽，必须充分焯水后再食用。</li></ul><h3>三类高危有毒植物</h3><ul><li>伞形科毒芹：常生于水边，茎上有紫色斑点，气味刺鼻。</li><li>曼陀罗：花呈喇叭状，果实带刺，全株有毒。</li><li>苍耳：幼苗似普通野草，误食可致严重中毒。</li></ul><h3>理性决策</h3><p>不认识的菌类一律不采。颜色异常鲜艳、有乳白汁液、气味刺鼻或折断后迅速变色的植物，都应视为有毒。野外食物只是补充，不是主要依靠。</p>',
'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=edible%20wild%20plants%20and%20red%20berries%20in%20forest%20undergrowth%2C%20realistic&image_size=landscape_16_9',
'林野', 980, 0, '2026-10-18 09:00:00'),
(7, 7, '暴雨与山洪前的信号：这些征兆必须立刻撤离',
'云型、风向、水色与上游声响，教你提前 30 分钟识别山洪风险。',
'<p>山区天气变化极快，晴天可能在半小时内转为暴雨。山洪的致死率远高于普通降雨，关键在于提前识别并撤离。</p><h3>天气征兆</h3><ul><li>云底迅速变暗、云体向上翻涌，出现乳房状云。</li><li>风向突变，山谷中出现持续的冷风。</li><li>气压下降，人感到闷热、耳鸣或旧伤发胀。</li><li>远处传来闷雷，闪电间隔越来越短。</li></ul><h3>山洪征兆</h3><ul><li>上游传来类似火车的轰鸣声。</li><li>原本清澈的水突然变浑，漂浮物增多。</li><li>水位在几分钟内明显上涨。</li><li>河谷两侧出现新的水流痕迹。</li></ul><h3>正确撤离</h3><p>立即向两侧高处转移，不要沿着河谷向下游跑。远离河床、沟口和狭窄峡谷，也不要躲在孤立大树或金属结构下。等雨停后至少一小时再考虑返回。</p>',
'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=dark%20storm%20clouds%20over%20mountain%20valley%2C%20dramatic%20weather%20photo&image_size=landscape_16_9',
'周朔', 860, 0, '2026-10-20 17:30:00'),
(8, 8, '用镜子、哨子和烟雾发出求救信号',
'SOS 的节奏、信号镜的用法、三堆烟的布置，以及让救援更快发现你的细节。',
'<p>求救信号的关键不是声音大，而是规律、重复、醒目。国际通用的 SOS 节奏是：三短、三长、三短。</p><h3>声音信号</h3><p>用哨子吹出三短三长三短，每组之间停顿约一分钟。没有哨子时，可用木棍敲击树干，节奏保持一致。</p><h3>光线信号</h3><p>信号镜是最有效的日间工具：一手举镜，另一只手指向目标，调整镜面让光斑落在手指方向。飞机经过时缓慢扫动光斑，不要频繁乱晃。夜间可用头灯或火光，同样遵循三短三长三短的节奏。</p><h3>烟雾与地面标记</h3><ul><li>白天用白烟：在火堆上覆盖新鲜枝叶。</li><li>夜间用明火：保持火焰稳定可见。</li><li>开阔地摆出大三角形或 X 形标记，尺寸至少 3 米。</li><li>在雪地或沙地踩出 SOS 字样，并用树枝加深轮廓。</li></ul><p>信号应布置在救援飞机可能经过的开阔地带，同时保证自身安全与保暖。</p>',
'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=person%20holding%20signal%20mirror%20reflecting%20sunlight%20on%20mountain%2C%20realistic&image_size=landscape_16_9',
'应急科普组', 760, 0, '2026-10-22 11:00:00'),
(9, 5, '失温与中暑的现场急救：先降温还是先复温',
'失温与中暑的识别分级、现场处理步骤，以及常见的致命错误。',
'<p>失温与中暑是野外最凶险的两类环境急症，识别越早，救治成功率越高。两者处理方向相反，切勿混淆。</p><h3>失温的识别与处理</h3><p>轻度失温表现为持续发抖、手脚麻木、言语含糊；重度失温会出现停止发抖、意识模糊，这是危险信号。</p><ul><li>立即脱离风雨，更换干燥衣物。</li><li>用睡垫、保温毯包裹，重点保护躯干。</li><li>给予温热含糖饮品，意识不清者不要喂食。</li><li>缓慢复温，不要用力搓揉四肢，不要饮酒。</li></ul><h3>中暑的识别与处理</h3><p>热射病表现为皮肤干热、体温升高、意识障碍，属于致命急症。</p><ul><li>迅速转移到阴凉通风处。</li><li>解开衣物，用湿毛巾、冷水持续降温。</li><li>意识清醒者少量多次补充含盐饮品。</li><li>出现昏迷、抽搐时立即呼叫救援，不要强行喂水。</li></ul><p>预防永远优于救治：合理补水、控制行进节奏、及时增减衣物。</p>',
'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=emergency%20thermal%20blanket%20in%20snowy%20wilderness%2C%20realistic%20photo&image_size=landscape_16_9',
'何川', 690, 0, '2026-10-24 15:20:00'),
(10, 3, '营地选址的六个原则：离水近，但要离水远',
'营地选址的六个判断标准，兼顾取水、防风、防虫与紧急撤离。',
'<p>营地位置决定了整晚的安全与睡眠质量。好的营地应该同时满足取水方便、背风、平坦、可撤离四个条件。</p><h3>六个原则</h3><ul><li>离水源 50 米以上：取水方便，又避免污染水源与蚊虫聚集。</li><li>背风：利用岩石、树丛挡风，帐篷开口朝下风方向。</li><li>平坦：坡度小于 10 度，避开松土与碎石坡。</li><li>上方无枯树：防止夜间落枝。</li><li>远离兽径与蚁巢：减少动物干扰。</li><li>留好撤离路线：暴雨或涨水时能迅速向高处转移。</li></ul><h3>搭建顺序</h3><p>先清理地面尖石与树枝，再铺隔湿层，最后搭建帐篷或庇护所。帐篷外留出至少 30 厘米的排水沟，防止积水渗入。</p><h3>常见错误</h3><p>把帐篷扎在河滩上、山谷最低处或孤树下，都是夜间风险最高的选择。入睡前再检查一次锚点与天气变化。</p>',
'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=tent%20campsite%20by%20a%20lake%20at%20sunset%2C%20mountains%2C%20realistic&image_size=landscape_16_9',
'陈岩', 640, 0, '2026-10-26 08:40:00');

INSERT INTO yang_skills (yang_id, yang_category_id, yang_name, yang_difficulty, yang_environment, yang_duration, yang_steps, yang_caution) VALUES
(1, 2, '弓钻取火', '高阶', '干燥林地，避风处', '40 至 60 分钟',
'1. 准备干燥的引火绒与接火物，铺在避风处。
2. 用有弹性的硬木做弓，藤条或鞋带做弓弦。
3. 钻杆选用较软的干木，顶端削尖。
4. 在火板上刻小坑并开导火槽，下方垫树皮接火种。
5. 快速来回拉弓，保持稳定压力直到冒烟。
6. 将暗红火种倒入引火绒，轻轻吹气引燃。',
'摩擦会大量耗水耗力，每 10 分钟休息补水；火种未成前不要停下，也不要在禁火区练习。'),
(2, 1, '简易滤水器制作', '进阶', '有塑料瓶与沙石的营地', '20 分钟',
'1. 取一个干净塑料瓶，剪去底部。
2. 瓶口塞入干净布片或棉花做滤芯。
3. 从下往上依次铺入细沙、木炭碎、粗沙、碎石。
4. 缓慢倒入原水，用容器接过滤后的水。
5. 过滤水必须煮沸或投加净水片后饮用。
6. 使用后更换布片，防止细菌滋生。',
'过滤只能去除泥沙与部分杂质，不能替代消毒；木炭需来自完全烧透的冷炭，避免化学残留。'),
(3, 4, '单结与称人结', '入门', '通用', '10 分钟',
'1. 单结：绳头绕主绳一圈后从圈内穿出拉紧。
2. 单结只用于临时防脱，不能承重。
3. 称人结：绳头绕主绳形成一个圈。
4. 绳头从主绳下方穿回圈内。
5. 绕过主绳后再穿回自己的小圈。
6. 拉紧四个受力点，绳尾保留 10 厘米以上。',
'称人结受力后可能松脱，救援场景须加打一个防脱结；受潮或磨损的绳索禁止用于承重。'),
(4, 5, '三角巾包扎', '进阶', '野外急救', '15 分钟',
'1. 用干净纱布覆盖伤口并轻压止血。
2. 将三角巾展开，一角朝向伤口外侧。
3. 三角巾绕过患处两周，覆盖敷料。
4. 在肢体外侧打平结，避开伤口与骨突。
5. 松紧以能插入一根手指为宜。
6. 每 15 分钟检查末梢颜色与温度。',
'大量出血时先持续直接压迫 10 分钟以上；疑似骨折或异物插入的伤口不要随意移动敷料。'),
(5, 3, '应急庇护所搭建', '进阶', '森林、灌木地带', '60 至 90 分钟',
'1. 选择背风、平坦、上方无枯树的位置。
2. 先铺 10 厘米以上干燥树枝与落叶隔湿。
3. 架设一根横木，固定在两个稳固支点之间。
4. 斜靠密集树枝形成骨架。
5. 由下往上层层铺盖针叶与落叶，厚度 30 厘米以上。
6. 入口朝下风方向，入睡前检查稳固性。',
'不要砍伐活树；搭建时戴手套防止划伤；暴雨或涨水时立即转移到更高处。'),
(6, 4, '太阳与影子定向法', '入门', '晴天开阔地', '30 分钟',
'1. 在平地插一根 1 米直棍，标出影子顶端为点 A。
2. 等待 15 至 30 分钟，标出新的影子顶端为点 B。
3. 北半球中纬度地区，A 到 B 的连线大致指向东。
4. 取 A、B 中点，与棍底连线指向北。
5. 面朝北站立，右手为东、左手为西。
6. 阴天时结合树冠、苔藓与风向辅助判断。',
'该方法在赤道附近与高纬度地区误差较大，只能作为参考，务必结合地图与地形校验。'),
(7, 8, '天然驱虫烟雾', '入门', '营地周边，通风处', '15 分钟',
'1. 收集半干的艾草、松针与湿树叶。
2. 在上风处挖浅坑并用石块围边。
3. 放少量引火物，先燃起小火。
4. 逐步加入湿植物，压出浓白烟。
5. 将帐篷布置在烟雾的上风一侧。
6. 睡前彻底熄灭余火，避免引燃营地。',
'烟雾浓度过高会刺激呼吸道，哮喘者慎用；必须遵守营地禁火规定，离开前彻底灭火。'),
(8, 8, '信号镜求救', '进阶', '开阔山地，日照条件好', '10 分钟',
'1. 选择镜面平整、反光强的金属片或镜片。
2. 一只手举镜，另一只手指向飞机或救援者。
3. 调整镜面角度，让光斑落在手指方向。
4. 保持光斑在目标附近缓慢扫动。
5. 无镜片时可用手机屏幕、锡箔或水面反光。
6. 配合哨声与鲜艳衣物提高被发现概率。',
'不要直视反射光以免灼伤眼睛；光斑扫动频率控制在每分钟 3 至 4 次，避免误导救援人员。');

INSERT INTO yang_gear (yang_id, yang_name, yang_category, yang_purpose, yang_weight, yang_price, yang_rating, yang_image) VALUES
(1, '求生直刀', '刀具', '切割绳索、劈柴、削制引火物，是全场景基础工具', '280g', 398.00, 4.8,
'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=survival%20knife%20with%20black%20handle%20on%20wooden%20table%2C%20product%20photo&image_size=landscape_4_3'),
(2, '镁棒打火石', '火源', '潮湿环境下可靠点火，可反复使用上千次', '30g', 45.00, 4.7,
'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=ferro%20cerium%20fire%20starter%20rod%20and%20striker%2C%20product%20photo&image_size=landscape_4_3'),
(3, '便携净水器', '饮水', '过滤细菌与原虫，单支可处理数百升水', '85g', 268.00, 4.6,
'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=portable%20water%20filter%20bottle%2C%20outdoor%20gear%20product%20photo&image_size=landscape_4_3'),
(4, '户外急救包', '医疗', '止血、包扎、固定与常用药品一包收纳', '420g', 128.00, 4.5,
'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=compact%20first%20aid%20kit%20open%20with%20bandages%2C%20product%20photo&image_size=landscape_4_3'),
(5, '聚酯保温毯', '保暖', '反射体温、防风防雨，也可作为求救反光面', '60g', 25.00, 4.3,
'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=folded%20silver%20emergency%20thermal%20blanket%2C%20product%20photo&image_size=landscape_4_3'),
(6, '充电头灯', '照明', '夜间行动、搭建庇护所与检修装备', '90g', 159.00, 4.6,
'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=rechargeable%20headlamp%20on%20stone%2C%20product%20photo&image_size=landscape_4_3'),
(7, '高频求生哨', '求救', '在体力耗尽时仍能发出远距离求救声', '20g', 19.00, 4.4,
'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=orange%20survival%20whistle%20with%20lanyard%2C%20product%20photo&image_size=landscape_4_3'),
(8, '压缩能量棒', '食物', '高热量应急补给，轻便耐储存', '240g', 59.00, 4.2,
'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=energy%20bars%20and%20nuts%20on%20hiking%20map%2C%20product%20photo&image_size=landscape_4_3');

INSERT INTO yang_quiz_questions (yang_id, yang_category, yang_question, yang_option_a, yang_option_b, yang_option_c, yang_option_d, yang_answer, yang_explanation) VALUES
(1, '水源获取', '野外取到清澈的溪水后，最可靠的消毒方式是？', '直接饮用', '静置沉淀两小时', '煮沸一分钟以上', '用布过滤', 'C', '煮沸能杀灭绝大多数细菌、病毒与寄生虫，是最可靠的消毒方式；布过滤只能去除泥沙。'),
(2, '野外取火', '下列哪种材料最适合做引火绒？', '新鲜松针', '干燥的桦树皮', '湿苔藓', '粗大的湿树枝', 'B', '干燥桦树皮含油脂、易点燃，是优质的天然引火物。'),
(3, '庇护所搭建', '营地选址时，离水源的正确距离是？', '紧贴水边', '50 米以上', '越远越好，至少 2 公里', '不限距离', 'B', '离水源 50 米以上既能方便取水，又能减少蚊虫与污染水源的风险。'),
(4, '方向辨识', '北半球晴天使用影子定向法，先标记的影子顶端大致指向？', '东', '南', '西', '北', 'C', '北半球中纬度地区，早晨影子指向西，随后影子顶端移动的方向为东，因此第一点偏西。'),
(5, '野外急救', '踝关节扭伤现场处理时，下列做法正确的是？', '立即热敷并用力揉搓', '继续行走观察', '冷敷、加压包扎并抬高患肢', '强行拉伸关节', 'C', 'RICE 原则包括休息、冷敷、加压与抬高，能有效减轻肿胀和出血。'),
(6, '食物获取', '关于野外觅食，下列原则正确的是？', '颜色鲜艳的野果更有营养', '不认识的菌类可以先少量试吃', '只吃百分之百认得的植物', '有乳白汁液的植物可以煮食', 'C', '野外觅食必须坚持只吃完全确认可食用的植物，误食风险极高。'),
(7, '天气判断', '发现上游传来轰鸣、河水突然变浑，应当？', '留在河滩观察', '顺河谷向下游跑', '立即向两侧高处转移', '下水试探水位', 'C', '这是山洪的典型征兆，应立即向两侧高处撤离，不能沿河谷奔跑。'),
(8, '求救信号', '国际通用的 SOS 节奏是？', '三长三短三长', '三短三长三短', '连续急促短音', '两短两长', 'B', 'SOS 由三短、三长、三短组成，声音、灯光与烟雾均可使用这一节奏。'),
(9, '野外急救', '疑似重度失温者出现意识模糊时，正确做法是？', '让其饮酒取暖', '用力搓揉四肢', '缓慢复温并尽快送医，不要喂食', '让其站立活动', 'C', '重度失温需缓慢复温并尽快就医，饮酒和搓揉四肢会加重风险，意识不清者禁止喂食。'),
(10, '野外急救', '热射病（重度中暑）的典型表现是？', '皮肤湿冷、剧烈发抖', '皮肤干热、意识障碍', '持续打喷嚏', '手脚麻木', 'B', '热射病表现为皮肤干热、核心体温升高并伴意识障碍，属于致命急症，需立即降温送医。');

INSERT INTO yang_tips (yang_id, yang_title, yang_content, yang_scene, yang_level) VALUES
(1, '三三制原则', '迷路后先停下，保证三小时内的保暖、饮水与庇护，再决定下一步行动。', '迷路', '必知'),
(2, '尿液颜色自检', '尿液呈深黄色说明补水不足，应尽快寻找水源并减少剧烈运动。', '高温徒步', '必知'),
(3, '备份火种', '把打火石、火柴与引火物分开放进不同口袋，避免一次落水全部失效。', '涉水行程', '建议'),
(4, '反光求救', '保温毯、手机屏幕和镜面都能反光，优先对准可能经过的航线。', '等待救援', '必知'),
(5, '听见轰鸣就上高处', '山谷中听到类似火车的轰响，说明山洪可能已到上游，立即向两侧高处转移。', '暴雨天气', '必知'),
(6, '隔湿比保暖更重要', '身体与地面之间铺够干燥枝叶，比多穿一件外套更能防止失温。', '露营过夜', '建议'),
(7, '留下面包屑', '行进中折枝、堆石做标记，返程时能大幅降低迷路概率。', '密林行进', '建议'),
(8, '装备分三份', '火源、饮水与急救用品各准备两份，分别放在背包、腰包和衣物口袋。', '长途穿越', '进阶');
```

## 四、各表数据量核对（执行顺序 4）

```sql
SELECT COUNT(*) AS yang_total FROM yang_categories;       -- 8 条
SELECT COUNT(*) AS yang_total FROM yang_articles;         -- 10 条
SELECT COUNT(*) AS yang_total FROM yang_skills;           -- 8 条
SELECT COUNT(*) AS yang_total FROM yang_gear;             -- 8 条
SELECT COUNT(*) AS yang_total FROM yang_quiz_questions;   -- 10 条
SELECT COUNT(*) AS yang_total FROM yang_tips;             -- 8 条
```

## 五、执行记录

| 时间 | 操作 | 说明 |
| --- | --- | --- |
| 2026-11-09 | 建库建表 + 插入测试数据 | 6 张业务表统一改为 yang_ 前缀，字段同步改为 yang_ 前缀；各表插入 8~10 条业务数据 |

---

## 2026-11-12 新增：RAG 知识库表（yang_kb_files / yang_kb_chunks）

```sql
CREATE TABLE yang_kb_files (
  yang_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '知识库文件主键',
  yang_name VARCHAR(255) NOT NULL COMMENT '原始文件名',
  yang_file_type VARCHAR(16) NOT NULL COMMENT '文件类型：doc/docx/pdf/txt',
  yang_size INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '文件大小（字节）',
  yang_stored_name VARCHAR(255) NOT NULL COMMENT '服务器存储文件名',
  yang_char_count INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '解析字符数（不含空白）',
  yang_chunk_count INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '切分片段数',
  yang_status VARCHAR(20) NOT NULL DEFAULT 'parsed' COMMENT '解析状态：parsed/failed',
  yang_parser VARCHAR(40) NOT NULL DEFAULT '' COMMENT '解析器：txt/word-extractor/pdf-parse',
  yang_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '上传时间',
  PRIMARY KEY (yang_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='RAG 知识库文件';

CREATE TABLE yang_kb_chunks (
  yang_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '片段主键',
  yang_file_id INT UNSIGNED NOT NULL COMMENT '所属文件 ID',
  yang_chunk_index INT UNSIGNED NOT NULL COMMENT '片段序号（从 0 开始）',
  yang_content TEXT NOT NULL COMMENT '片段文本',
  yang_embedding LONGTEXT NULL COMMENT '文本向量（JSON 数组，BAAI/bge-m3 1024 维）',
  yang_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (yang_id),
  KEY yang_idx_file (yang_file_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='RAG 知识库文本片段与向量';
```

测试数据说明：知识库数据由上传接口真实生成，推荐重建方式为「建表 → 启动服务 → 在 kb.html 上传 `knowledge_base/` 下的两个 docx」，上传过程会自动写入文件记录、片段与向量。若仅需文本回放，可执行以下 INSERT（向量留空，检索会降级为关键词模式）：

```sql
INSERT INTO yang_kb_files
  (yang_name, yang_file_type, yang_size, yang_stored_name, yang_char_count, yang_chunk_count, yang_status, yang_parser)
VALUES
  ('荒野求生核心知识手册.docx', 'docx', 3587, 'manual-core.docx', 1308, 3, 'parsed', 'word-extractor'),
  ('野外急救与求救手册.docx', 'docx', 3180, 'manual-firstaid.docx', 1130, 3, 'parsed', 'word-extractor');

INSERT INTO yang_kb_chunks (yang_file_id, yang_chunk_index, yang_content, yang_embedding) VALUES
  (1, 0, '荒野求生核心知识手册\n适用对象：户外新手与课程实践者……', NULL),
  (1, 1, '二、取火与用火\n1. 出发前准备两套独立火源……', NULL),
  (1, 2, '四、方向辨识\n1. 太阳法……', NULL),
  (2, 0, '野外急救与求救手册\n一、现场处置总原则……', NULL),
  (2, 1, '三、中暑处置\n1. 先兆中暑……', NULL),
  (2, 2, '七、心肺复苏与自动体外除颤器……', NULL);
```
---

## 2026-11-19 新增：后台用户表（yang_users）

```sql
CREATE TABLE yang_users (
  yang_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '用户主键',
  yang_username VARCHAR(20) NOT NULL COMMENT '登录账号',
  yang_password VARCHAR(100) NOT NULL COMMENT 'bcrypt 密码哈希',
  yang_nickname VARCHAR(30) NOT NULL DEFAULT '' COMMENT '昵称',
  yang_role VARCHAR(20) NOT NULL DEFAULT 'user' COMMENT '角色：admin/user',
  yang_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  PRIMARY KEY (yang_id),
  UNIQUE KEY yang_uk_username (yang_username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='后台用户表';
```

测试数据（密码均为 bcrypt cost=10 哈希，admin 明文密码 admin123，其余为 123456）：

```sql
INSERT INTO yang_users (yang_username, yang_password, yang_nickname, yang_role) VALUES ('admin', '$2b$10$VN1O8lqENcXQnDM3SU7b8eXjMe1pgZhAYiWb1qSPbqz//hwzgFw.i', '管理员', 'admin');
INSERT INTO yang_users (yang_username, yang_password, yang_nickname, yang_role) VALUES ('yangchanghong', '$2b$10$I5hSge/pGXO9lyMlpW4YYeKXE5Of7Q45J7.WRzVK7fNlJifqPEYHi', '杨长鉷', 'admin');
INSERT INTO yang_users (yang_username, yang_password, yang_nickname, yang_role) VALUES ('yuan001', '$2b$10$HsOvzXVIG3Q1OYOe3RpW5OJRChhcQxE6djY7o1Wmn/u0XONncygmS', '徒步小林', 'user');
INSERT INTO yang_users (yang_username, yang_password, yang_nickname, yang_role) VALUES ('yuan002', '$2b$10$Wt.xiMNq4KlcV0HJmFbg0OAGiK66cuV.VWUBUMi6nY2/HnoqQNTrO', '露营老陈', 'user');
INSERT INTO yang_users (yang_username, yang_password, yang_nickname, yang_role) VALUES ('yuan003', '$2b$10$rRZRbC46vMgZLkn9IRFTsO3RlvlH4zAmlyniFHmLyw.yAsIeRdFDC', '山友阿杰', 'user');
INSERT INTO yang_users (yang_username, yang_password, yang_nickname, yang_role) VALUES ('yuan004', '$2b$10$cz9.ZQAD8dLtaKAzFJOO6OsAgnBs8ynh9TFXiIB2VInCyHoku0FKW', '急救小苏', 'user');
INSERT INTO yang_users (yang_username, yang_password, yang_nickname, yang_role) VALUES ('yuan005', '$2b$10$xSxTfkls5M44Z//tIN/bqeKRcIPQfmz5r./QlQOKzAbWt2oyIPiOG', '装备小周', 'user');
INSERT INTO yang_users (yang_username, yang_password, yang_nickname, yang_role) VALUES ('yuan006', '$2b$10$FOtW/co0QzRlXT4c27bHuOdT9Ej2NojmFKo6TZoYXwWhN4GghwrTu', '求生小何', 'user');
```

说明：
- 执行 `npm run init-db` 只会创建空表；再执行 `node scripts/initUsers.js` 可写入上述 8 个测试账号（重复执行不会覆盖已有账号）。
- 新注册用户的密码由接口使用 `bcryptjs.hash(password, 10)` 生成，字段长度为 60 字符。
---

## 图片资源本地化（2026-12-08）

课程要求静态资源全部本地，禁止 CDN 在线引用。原有封面图与装备图字段保存的是 `https://trae-api-cn.mchost.guru/...` 在线地址，已全部下载到 `frontend/images/covers/`，并按下列语句改为本地相对路径：

```sql
UPDATE yang_articles SET yang_cover_image = CONCAT('images/covers/article-', yang_id, '.jpg');
UPDATE yang_gear SET yang_image = CONCAT('images/covers/gear-', yang_id, '.jpg');
```

本地文件与记录对应关系：

| 表 | 字段 | 本地路径 | 数量 |
| --- | --- | --- | --- |
| `yang_articles` | `yang_cover_image` | `images/covers/article-{id}.jpg` | 10 |
| `yang_gear` | `yang_image` | `images/covers/gear-{id}.jpg` | 8 |
| 首页 hero | 内联样式 | `images/hero-forest.jpg` | 1 |

按本文件重建数据库时，执行完 `seed.sql` 后再执行上述两条 UPDATE，即可得到与当前一致的本地图片路径。

---

## 2026-12-10 数据修正与脱敏

### 1. 知识库索引名统一

```sql
ALTER TABLE yang_kb_chunks DROP INDEX yuan_idx_file, ADD INDEX yang_idx_file (yang_file_id);
```

### 2. 删除测试上传的无效文件（原 #3 服务dI.doc）

```sql
DELETE FROM yang_kb_chunks WHERE yang_file_id = 3;
DELETE FROM yang_kb_files WHERE yang_id = 3;
```

### 3. 新增 6 份主题知识文档

源文件已放入 `knowledge_base/`，并通过 `POST /api/kb/upload` 真实解析、切分与向量化。重建时建议直接用 kb.html 重新上传该目录下的 8 份文档；如仅需文本回放，可执行以下 SQL（向量留空，检索降级为关键词模式）。

```sql
INSERT INTO yang_kb_files
  (yang_id, yang_name, yang_file_type, yang_size, yang_stored_name, yang_char_count, yang_chunk_count, yang_status, yang_parser)
VALUES
  (4, '野外方向辨别手册.txt', 'txt', 489, 'seed-1.txt', 163, 1, 'parsed', 'txt'),
  (5, '野外水源寻找与净化.txt', 'txt', 408, 'seed-2.txt', 136, 1, 'parsed', 'txt'),
  (6, '野外生火与用火安全.txt', 'txt', 359, 'seed-3.txt', 119, 1, 'parsed', 'txt'),
  (7, '应急庇护所搭建.txt', 'txt', 335, 'seed-4.txt', 111, 1, 'parsed', 'txt'),
  (8, '野外求救与信号.txt', 'txt', 384, 'seed-5.txt', 129, 1, 'parsed', 'txt'),
  (9, '野外食物与风险规避.txt', 'txt', 365, 'seed-6.txt', 121, 1, 'parsed', 'txt');

INSERT INTO yang_kb_chunks (yang_file_id, yang_chunk_index, yang_content, yang_embedding) VALUES
  (4, 0, '一、太阳与影子法。北半球上午的影子指向西北，正午影子最短并大致指向正北。用手表法辅助判断：把时针指向太阳，时针与 12 点刻度之间的角平分线指向南方，反向即为北方。\n\n二、北极星与自然参照。夜间先找到北斗七星，把勺口两颗星连线并延长约五倍，即可找到北极星，其正下方为北方。树木南侧枝叶通常更密，苔藓多长在背阴的北侧，雪地南坡融化更快。', NULL),
  (5, 0, '一、优先寻找流动水。顺着山谷向下游走，留意动物足迹、鸟群与植被异常茂密的位置；尽量避开死水塘、农田下游与动物尸体附近的水源。\n\n二、净化三步走。先用布料与沙炭过滤掉大颗粒杂质，再煮沸至少 1 分钟（高海拔地区 3 分钟），条件允许时再用净水片静置 30 分钟。任何不明水源都不要直接饮用。', NULL),
  (6, 0, '一、火绒与引火物。准备干燥的草绒、桦树皮、松针与细枝，按由细到粗分成三堆；潮湿环境可把引火物放在贴身口袋提前烘干。\n\n二、用火与灭火。选择避风、远离帐篷与枯枝的空地，清理周围一米范围内的可燃物；离开前用水浇透并翻动灰烬，确认完全熄灭后再离开。', NULL),
  (7, 0, '一、选址原则。避开河道、陡坡与孤立大树，选择背风、地势略高且排水良好的位置，优先利用天然岩壁与倒木作为骨架。\n\n二、搭建步骤。先用粗枝搭出人字形主架，再从下往上铺树枝与落叶，最后覆盖防水布并压住边缘；入口背风，地面垫干草隔潮。', NULL),
  (8, 0, '一、求救优先级。先确保自身安全并尽量留在原地，保存体力与电量；记录所在位置与时间，优先使用手机、卫星设备与哨子发出求救信号。\n\n二、常见信号方式。三短三长三短的哨声或灯光表示 SOS；白天可用反光镜、烟雾与鲜艳衣物，夜间用火光，三堆火呈三角形是国际通用的求救信号。', NULL),
  (9, 0, '一、可食判断原则。只采食能够明确识别的植物，避开有乳汁、异味、伞形花序与不明浆果的植物；蘑菇类在没有十足把握时一律不采。\n\n二、处理与储存。野菜先少量试吃并观察反应，食物要彻底加热，剩余食物悬挂保存并远离营地；出现任何不适立即停止进食并及时补水。', NULL);
```

### 4. 测试账号脱敏

```sql
UPDATE yang_users SET yang_username = 'station_admin', yang_nickname = '站长' WHERE yang_username = 'yangchanghong';
UPDATE yang_users SET yang_username = REPLACE(yang_username, 'yuan', 'yang') WHERE yang_username REGEXP '^yuan[0-9]{3}$';
DELETE FROM yang_users WHERE yang_username = '123456';
```
