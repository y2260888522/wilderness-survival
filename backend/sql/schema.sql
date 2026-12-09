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