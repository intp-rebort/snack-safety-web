/**
 * 食品信息表创建迁移
 * 存储零食食品详细信息
 */
CREATE TABLE IF NOT EXISTS `foods` (
  `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '食品ID',
  `name` varchar(100) NOT NULL COMMENT '食品名称',
  `brand` varchar(100) DEFAULT NULL COMMENT '品牌',
  `category` varchar(50) DEFAULT NULL COMMENT '食品分类',
  `ingredients` text COMMENT '配料表',
  `nutrition` json DEFAULT NULL COMMENT '营养成分',
  `allergens` json DEFAULT '[]' COMMENT '过敏原',
  `additives` json DEFAULT '[]' COMMENT '添加剂',
  `safety_level` enum('safe','caution','avoid') DEFAULT 'safe' COMMENT '安全等级',
  `risk_factors` json DEFAULT '[]' COMMENT '风险因素',
  `barcode` varchar(50) DEFAULT NULL COMMENT '条形码',
  `image` varchar(255) DEFAULT NULL COMMENT '食品图片URL',
  `description` text COMMENT '食品描述',
  `manufacturer` varchar(100) DEFAULT NULL COMMENT '生产商',
  `country` varchar(50) DEFAULT NULL COMMENT '生产国家',
  `is_verified` tinyint(1) DEFAULT '0' COMMENT '是否已验证',
  `view_count` int(11) DEFAULT '0' COMMENT '查看次数',
  `metadata` json DEFAULT NULL COMMENT '附加元数据',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted_at` datetime DEFAULT NULL COMMENT '删除时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `foods_barcode_unique` (`barcode`),
  KEY `foods_name_idx` (`name`),
  KEY `foods_brand_idx` (`brand`),
  KEY `foods_category_idx` (`category`),
  KEY `foods_safety_idx` (`safety_level`),
  KEY `foods_verified_idx` (`is_verified`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='食品信息表';