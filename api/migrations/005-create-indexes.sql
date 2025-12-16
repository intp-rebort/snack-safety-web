-- 创建额外的索引和约束

-- 用户表额外索引
CREATE INDEX IF NOT EXISTS `idx_users_role_status` ON `users` (`role`, `status`);
CREATE INDEX IF NOT EXISTS `idx_users_last_login` ON `users` (`last_login`);

-- 食品表额外索引
CREATE INDEX IF NOT EXISTS `idx_foods_name_brand` ON `foods` (`name`, `brand`);
CREATE INDEX IF NOT EXISTS `idx_foods_category_rating` ON `foods` (`category`, `safety_rating`);
CREATE INDEX IF NOT EXISTS `idx_foods_view_count` ON `foods` (`view_count`);

-- 聊天消息表额外索引
CREATE INDEX IF NOT EXISTS `idx_chat_messages_user_session` ON `chat_messages` (`user_id`, `session_id`);
CREATE INDEX IF NOT EXISTS `idx_chat_messages_created_at_desc` ON `chat_messages` (`created_at` DESC);

-- 知识库表额外索引
CREATE INDEX IF NOT EXISTS `idx_knowledge_category_status` ON `knowledge` (`category`, `status`);
CREATE INDEX IF NOT EXISTS `idx_knowledge_view_like` ON `knowledge` (`view_count`, `like_count`);

-- 添加外键约束（如果尚未添加）
ALTER TABLE `foods` 
ADD CONSTRAINT IF NOT EXISTS `fk_foods_created_by` 
FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE SET NULL;

ALTER TABLE `knowledge` 
ADD CONSTRAINT IF NOT EXISTS `fk_knowledge_created_by` 
FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE SET NULL;