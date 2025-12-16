/**
 * 知识库表创建迁移
 * 存储零食安全相关的知识文章
 */
CREATE TABLE IF NOT EXISTS `knowledge` (
  `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '知识ID',
  `title` varchar(200) NOT NULL COMMENT '文章标题',
  `summary` text COMMENT '文章摘要',
  `content` text NOT NULL COMMENT '文章内容',
  `category` varchar(50) NOT NULL COMMENT '分类',
  `tags` json DEFAULT '[]' COMMENT '标签',
  `author` varchar(100) DEFAULT NULL COMMENT '作者',
  `source` varchar(255) DEFAULT NULL COMMENT '来源',
  `image` varchar(255) DEFAULT NULL COMMENT '封面图片URL',
  `read_time` int(11) DEFAULT NULL COMMENT '预计阅读时间（分钟）',
  `view_count` int(11) DEFAULT '0' COMMENT '阅读次数',
  `like_count` int(11) DEFAULT '0' COMMENT '点赞次数',
  `is_published` tinyint(1) DEFAULT '1' COMMENT '是否发布',
  `published_at` datetime DEFAULT NULL COMMENT '发布时间',
  `priority` int(11) DEFAULT '0' COMMENT '优先级（用于排序）',
  `metadata` json DEFAULT NULL COMMENT '附加元数据',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted_at` datetime DEFAULT NULL COMMENT '删除时间',
  PRIMARY KEY (`id`),
  KEY `knowledge_category_idx` (`category`),
  KEY `knowledge_published_idx` (`is_published`),
  KEY `knowledge_published_at_idx` (`published_at`),
  KEY `knowledge_priority_idx` (`priority`),
  KEY `knowledge_views_idx` (`view_count`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='知识库表';