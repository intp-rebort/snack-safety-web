-- 插入示例数据

-- 插入用户数据
INSERT INTO `users` (`username`, `email`, `password`, `role`, `status`) VALUES
('admin', 'admin@snacksafety.com', '$2b$10$rQZ5qK9pT0vXyXqZ3XqZ3OqZ3OqZ3OqZ3OqZ3OqZ3OqZ3OqZ3OqZ3Oq', 'admin', 'active'),
('testuser', 'test@example.com', '$2b$10$rQZ5qK9pT0vXyXqZ3XqZ3OqZ3OqZ3OqZ3OqZ3OqZ3OqZ3OqZ3OqZ3Oq', 'user', 'active');

-- 插入食品数据
INSERT INTO `foods` (`name`, `category`, `brand`, `description`, `ingredients`, `nutrition_info`, `safety_rating`, `safety_notes`, `allergen_info`, `storage_info`, `expiry_date`, `barcode`, `image_url`, `created_by`) VALUES
('乐事原味薯片', '薯片类', '乐事', '经典原味薯片，酥脆可口', '马铃薯、植物油、盐', '{"calories": 536, "fat": 34.6, "protein": 6.2, "carbs": 49.7}', 'C', '高油脂高盐分，建议适量食用', '["马铃薯"]', '阴凉干燥处保存', '2024-12-31', '1234567890123', 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=potato%20chips%20original%20flavor%20green%20packaging%20healthy%20snack&image_size=square', 1),

('德芙黑巧克力', '巧克力类', '德芙', '纯正黑巧克力，可可含量70%', '可可液块、可可脂、糖', '{"calories": 546, "fat": 31.3, "protein": 4.9, "carbs": 61.2}', 'B', '选择可可含量高的黑巧克力更健康', '["可可"]', '阴凉干燥处保存', '2024-12-31', '2345678901234', 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=dark%20chocolate%2070%25%20cacao%20premium%20quality%20green%20packaging&image_size=square', 1),

('三只松鼠混合坚果', '坚果类', '三只松鼠', '精选混合坚果，营养丰富', '核桃、杏仁、腰果、开心果', '{"calories": 607, "fat": 50.5, "protein": 20.0, "carbs": 21.1}', 'A', '富含健康脂肪和蛋白质，是很好的零食选择', '["坚果"]', '密封保存，避免受潮', '2024-12-31', '3456789012345', 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=mixed%20nuts%20walnuts%20almonds%20cashews%20pistachios%20healthy%20snack%20green%20packaging&image_size=square', 1),

('奥利奥饼干', '饼干类', '奥利奥', '经典巧克力夹心饼干', '小麦粉、糖、植物油、可可粉', '{"calories": 483, "fat": 20.8, "protein": 5.1, "carbs": 71.2}', 'C', '高糖高脂，建议适量食用', '["小麦", "乳制品"]', '阴凉干燥处保存', '2024-12-31', '4567890123456', 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=oreo%20cookies%20chocolate%20sandwich%20classic%20snack%20green%20packaging&image_size=square', 1),

('酸奶果冻', '果冻类', '喜之郎', '酸奶味果冻，口感Q弹', '水、糖、酸奶粉、明胶', '{"calories": 68, "fat": 0.2, "protein": 1.5, "carbs": 16.3}', 'B', '低热量，但含糖量较高', '["乳制品"]', '冷藏保存', '2024-12-31', '5678901234567', 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=yogurt%20jelly%20cups%20colorful%20healthy%20snack%20green%20packaging&image_size=square', 1);

-- 插入知识库数据
INSERT INTO `knowledge` (`title`, `content`, `summary`, `category`, `tags`, `author`, `source`, `image_url`, `status`, `priority`, `is_featured`, `related_foods`, `seo_keywords`, `seo_description`, `created_by`, `published_at`) VALUES
('如何选择健康的零食？', '选择健康零食需要考虑多个因素：营养成分、添加剂含量、热量控制等。首先要选择天然成分为主的零食，避免过多人工添加剂。其次要注意营养搭配，选择富含蛋白质、纤维的健康零食。最后要控制分量，即使是健康零食也要适量食用。', '教你如何选择营养健康的零食，避免不健康的选择', '零食选择指南', '["健康零食", "营养", "选择技巧"]', '零食安全专家', '零食安全研究中心', 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=healthy%20snacks%20selection%20guide%20fresh%20fruits%20nuts%20vegetables%20green%20background&image_size=landscape_16_9', 'published', 10, true, '["坚果", "水果干", "酸奶"]', '健康零食,零食选择,营养搭配', '如何选择健康的零食？专业营养师教你挑选营养丰富的健康零食', 1, NOW()),

('零食安全等级分类说明', '我们将零食按照安全性和健康程度分为A、B、C、D、F五个等级。A级为最安全健康，F级为最不推荐。分类标准主要考虑：营养成分、添加剂使用、加工工艺、潜在风险等因素。A级零食包括天然坚果、水果干等；B级包括黑巧克力、酸奶等；C级包括普通薯片、饼干等。', '详细介绍零食安全等级的分类标准和各个等级的特点', '安全标准', '["安全等级", "分类标准", "健康评估"]', '食品安全专家', '国家食品安全标准委员会', 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=food%20safety%20rating%20scale%20A%20to%20F%20grades%20green%20background%20professional&image_size=landscape_16_9', 'published', 9, true, '["坚果", "黑巧克力", "薯片"]', '零食等级,安全分类,健康标准', '零食安全等级分类说明，教你识别不同安全等级的零食特点', 1, NOW()),

('儿童零食安全指南', '儿童零食选择需要特别注意安全性和营养性。避免选择含有过多添加剂、色素、防腐剂的零食。优先选择天然、有机的零食产品。注意查看生产日期和保质期，避免食用过期食品。对于过敏体质的儿童，要特别注意查看过敏原信息。', '专为家长提供的儿童零食安全选择指南', '儿童专区', '["儿童零食", "安全指南", "家长必读"]', '儿科营养师', '儿童健康研究院', 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=children%20healthy%20snacks%20kids%20safe%20food%20colorful%20fun%20green%20background&image_size=landscape_16_9', 'published', 8, true, '["儿童饼干", "水果泥", "奶酪"]', '儿童零食,安全指南,营养搭配', '儿童零食安全指南，家长必看的选择技巧和注意事项', 1, NOW()),

('常见零食过敏原识别', '了解常见零食中的过敏原对预防过敏反应非常重要。常见过敏原包括：花生、坚果、牛奶、鸡蛋、小麦、大豆、鱼类、贝类等。购买零食时要仔细阅读成分表，特别是对于有过敏史的消费者。我们提供详细的过敏原识别指南和替代产品推荐。', '帮助消费者识别零食中的常见过敏原，避免过敏反应', '过敏原专题', '["过敏原", "食品安全", "过敏预防"]', '过敏症专家', '过敏性疾病研究院', 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=allergen%20warning%20labels%20food%20safety%20nuts%20dairy%20gluten%20green%20background&image_size=landscape_16_9', 'published', 7, false, '["坚果类", "乳制品", "小麦制品"]', '过敏原识别,食品安全,过敏预防', '常见零食过敏原识别指南，教你如何避免过敏风险', 1, NOW()),

('零食储存和保鲜技巧', '正确的储存方法可以延长零食的保质期并保持其品质。不同种类的零食有不同的储存要求：坚果类需要密封防潮，巧克力类需要避光防高温，饼干类需要防潮防压。我们提供详细的储存指南，帮助您保持零食的新鲜度和口感。', '学习正确的零食储存方法，延长保质期保持新鲜度', '储存指南', '["储存技巧", "保鲜方法", "品质保持"]', '食品保存专家', '食品科学技术协会', 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=food%20storage%20containers%20snacks%20preservation%20freshness%20green%20background&image_size=landscape_16_9', 'published', 6, false, '["坚果", "巧克力", "饼干"]', '零食储存,保鲜技巧,品质保持', '零食储存和保鲜技巧，专业方法让零食保持最佳品质', 1, NOW());