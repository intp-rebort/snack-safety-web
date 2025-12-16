/**
 * 聊天记录表创建迁移
 * 存储用户与AI的对话记录
 */
CREATE TABLE IF NOT EXISTS `chat_messages` (
  `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '聊天记录ID',
  `user_id` int(11) NOT NULL COMMENT '用户ID',
  `message` text NOT NULL COMMENT '消息内容',
  `is_user` tinyint(1) NOT NULL COMMENT '是否用户消息',
  `session_id` varchar(100) NOT NULL COMMENT '会话ID',
  `intent` varchar(50) DEFAULT NULL COMMENT '用户意图分类',
  `sentiment` enum('positive','negative','neutral') DEFAULT NULL COMMENT '情感倾向',
  `response_time` int(11) DEFAULT NULL COMMENT '响应时间（毫秒）',
  `metadata` json DEFAULT NULL COMMENT '附加元数据',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `chat_user_idx` (`user_id`),
  KEY `chat_session_idx` (`session_id`),
  KEY `chat_created_idx` (`created_at`),
  CONSTRAINT `chat_messages_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='聊天记录表';