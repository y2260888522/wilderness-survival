/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
SET NAMES utf8mb4;

DROP TABLE IF EXISTS yuan_quiz_questions;
DROP TABLE IF EXISTS yuan_tips;
DROP TABLE IF EXISTS yuan_gear;
DROP TABLE IF EXISTS yuan_skills;
DROP TABLE IF EXISTS yuan_articles;
DROP TABLE IF EXISTS yuan_categories;

CREATE TABLE yuan_categories (
  yuan_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '分类主键',
  yuan_name VARCHAR(40) NOT NULL COMMENT '分类名称',
  yuan_slug VARCHAR(40) NOT NULL COMMENT '英文标识',
  yuan_icon VARCHAR(30) NOT NULL COMMENT '图标标识',
  yuan_description VARCHAR(160) NOT NULL COMMENT '分类简介',
  yuan_sort_order INT NOT NULL DEFAULT 0 COMMENT '排序值',
  PRIMARY KEY (yuan_id),
  UNIQUE KEY yuan_uk_slug (yuan_slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='科普知识分类';

CREATE TABLE yuan_articles (
  yuan_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '文章主键',
  yuan_category_id INT UNSIGNED NOT NULL COMMENT '所属分类',
  yuan_title VARCHAR(120) NOT NULL COMMENT '标题',
  yuan_summary VARCHAR(300) NOT NULL COMMENT '摘要',
  yuan_content MEDIUMTEXT NOT NULL COMMENT '正文（HTML）',
  yuan_cover_image VARCHAR(500) NOT NULL COMMENT '封面图',
  yuan_author VARCHAR(40) NOT NULL COMMENT '作者',
  yuan_read_count INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '阅读量',
  yuan_is_featured TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否精选',
  yuan_published_at DATETIME NOT NULL COMMENT '发布时间',
  yuan_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  yuan_updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (yuan_id),
  KEY yuan_idx_category (yuan_category_id),
  KEY yuan_idx_featured (yuan_is_featured),
  CONSTRAINT yuan_fk_article_category FOREIGN KEY (yuan_category_id) REFERENCES yuan_categories (yuan_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='科普文章';

CREATE TABLE yuan_skills (
  yuan_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '技能主键',
  yuan_category_id INT UNSIGNED NOT NULL COMMENT '所属分类',
  yuan_name VARCHAR(80) NOT NULL COMMENT '技能名称',
  yuan_difficulty VARCHAR(20) NOT NULL COMMENT '难度：入门/进阶/高阶',
  yuan_environment VARCHAR(80) NOT NULL COMMENT '适用环境',
  yuan_duration VARCHAR(40) NOT NULL COMMENT '预计耗时',
  yuan_steps TEXT NOT NULL COMMENT '操作步骤，每行一步',
  yuan_caution VARCHAR(300) NOT NULL COMMENT '安全提示',
  PRIMARY KEY (yuan_id),
  KEY yuan_idx_skill_category (yuan_category_id),
  CONSTRAINT yuan_fk_skill_category FOREIGN KEY (yuan_category_id) REFERENCES yuan_categories (yuan_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='实用求生技能';

CREATE TABLE yuan_gear (
  yuan_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '装备主键',
  yuan_name VARCHAR(80) NOT NULL COMMENT '装备名称',
  yuan_category VARCHAR(40) NOT NULL COMMENT '装备类别',
  yuan_purpose VARCHAR(200) NOT NULL COMMENT '核心用途',
  yuan_weight VARCHAR(30) NOT NULL COMMENT '重量',
  yuan_price DECIMAL(10,2) NOT NULL COMMENT '参考价格',
  yuan_rating DECIMAL(2,1) NOT NULL DEFAULT 0 COMMENT '评分（满分5分）',
  yuan_image VARCHAR(500) NOT NULL COMMENT '图片',
  PRIMARY KEY (yuan_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='求生装备清单';

CREATE TABLE yuan_quiz_questions (
  yuan_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '题目主键',
  yuan_category VARCHAR(40) NOT NULL COMMENT '题目分类',
  yuan_question VARCHAR(300) NOT NULL COMMENT '题干',
  yuan_option_a VARCHAR(160) NOT NULL,
  yuan_option_b VARCHAR(160) NOT NULL,
  yuan_option_c VARCHAR(160) NOT NULL,
  yuan_option_d VARCHAR(160) NOT NULL,
  yuan_answer CHAR(1) NOT NULL COMMENT '正确选项 A/B/C/D',
  yuan_explanation VARCHAR(300) NOT NULL COMMENT '答案解析',
  PRIMARY KEY (yuan_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='求生知识自测题';

CREATE TABLE yuan_tips (
  yuan_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '贴士主键',
  yuan_title VARCHAR(80) NOT NULL COMMENT '标题',
  yuan_content VARCHAR(300) NOT NULL COMMENT '内容',
  yuan_scene VARCHAR(40) NOT NULL COMMENT '适用场景',
  yuan_level VARCHAR(20) NOT NULL COMMENT '重要程度：必知/建议/进阶',
  PRIMARY KEY (yuan_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='野外生存小贴士';
