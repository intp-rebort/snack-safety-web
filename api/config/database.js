/**
 * 数据库配置文件
 * 配置MySQL数据库连接和模型同步
 */

const { Sequelize } = require('sequelize');

// 数据库配置
const config = {
  development: {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    database: process.env.DB_NAME || 'snack_safety_db',
    username: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'password',
    dialect: 'mysql',
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  },
  test: {
    host: process.env.TEST_DB_HOST || 'localhost',
    port: process.env.TEST_DB_PORT || 3306,
    database: process.env.TEST_DB_NAME || 'snack_safety_test_db',
    username: process.env.TEST_DB_USER || 'root',
    password: process.env.TEST_DB_PASSWORD || 'password',
    dialect: 'mysql',
    logging: false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  },
  production: {
    host: process.env.PROD_DB_HOST || process.env.DB_HOST,
    port: process.env.PROD_DB_PORT || process.env.DB_PORT || 3306,
    database: process.env.PROD_DB_NAME || process.env.DB_NAME,
    username: process.env.PROD_DB_USER || process.env.DB_USER,
    password: process.env.PROD_DB_PASSWORD || process.env.DB_PASSWORD,
    dialect: 'mysql',
    logging: false,
    pool: {
      max: 20,
      min: 5,
      acquire: 30000,
      idle: 10000
    }
  }
};

// 获取当前环境配置
const env = process.env.NODE_ENV || 'development';
const currentConfig = config[env];

// 创建Sequelize实例
const sequelize = new Sequelize(
  currentConfig.database,
  currentConfig.username,
  currentConfig.password,
  {
    host: currentConfig.host,
    port: currentConfig.port,
    dialect: currentConfig.dialect,
    logging: currentConfig.logging,
    pool: currentConfig.pool,
    define: {
      // 全局配置
      timestamps: true, // 自动添加createdAt和updatedAt
      paranoid: true,   // 软删除，添加deletedAt
      underscored: true, // 使用下划线命名
      charset: 'utf8mb4', // 支持emoji和中文
      collate: 'utf8mb4_unicode_ci'
    },
    timezone: '+08:00' // 设置为中国时区
  }
);

// 测试数据库连接
async function testConnection() {
  try {
    await sequelize.authenticate();
    console.log('数据库连接成功！');
    return true;
  } catch (error) {
    console.error('数据库连接失败:', error);
    return false;
  }
}

// 同步数据库模型
async function syncDatabase(options = {}) {
  try {
    const syncOptions = {
      force: options.force || false, // 强制重新创建表（会删除现有数据）
      alter: options.alter || false, // 自动更新表结构
      ...options
    };

    await sequelize.sync(syncOptions);
    console.log('数据库模型同步成功！');
    return true;
  } catch (error) {
    console.error('数据库模型同步失败:', error);
    return false;
  }
}

// 初始化数据库（创建表和初始数据）
async function initializeDatabase() {
  try {
    console.log('开始初始化数据库...');
    
    // 同步所有模型
    await syncDatabase({ alter: true });
    
    // 导入模型
    const User = require('../models/User');
    const Food = require('../models/Food');
    const ChatMessage = require('../models/ChatMessage');
    const Knowledge = require('../models/Knowledge');
    
    // 创建默认管理员用户
    const adminUser = await User.findOne({ where: { username: 'admin' } });
    if (!adminUser) {
      await User.create({
        username: 'admin',
        email: 'admin@example.com',
        password: '123456',
        role: 'admin',
        status: 'active'
      });
      console.log('默认管理员用户创建成功');
    }
    
    // 创建测试用户
    const testUser = await User.findOne({ where: { username: 'user' } });
    if (!testUser) {
      await User.create({
        username: 'user',
        email: 'user@example.com',
        password: '123456',
        role: 'user',
        status: 'active'
      });
      console.log('测试用户创建成功');
    }
    
    // 创建示例食品数据
    const foodCount = await Food.count();
    if (foodCount === 0) {
      const sampleFoods = [
        {
          name: '乐事薯片',
          category: '膨化食品',
          brand: '乐事',
          description: '经典原味薯片',
          ingredients: '马铃薯、植物油、食用盐',
          safetyRating: 'C',
          safetyNotes: '高油脂高盐分，建议适量食用',
          price: 8.5,
          imageUrl: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=potato%20chips%20packaging%20with%20green%20background%20and%20safety%20rating%20C&image_size=square'
        },
        {
          name: '德芙黑巧克力',
          category: '糖果巧克力',
          brand: '德芙',
          description: '66%可可含量黑巧克力',
          ingredients: '可可液块、白砂糖、可可脂',
          safetyRating: 'B',
          safetyNotes: '选择可可含量高的黑巧克力更健康',
          price: 15.8,
          imageUrl: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=dark%20chocolate%20packaging%20with%20green%20background%20and%20safety%20rating%20B&image_size=square'
        },
        {
          name: '三只松鼠混合坚果',
          category: '坚果炒货',
          brand: '三只松鼠',
          description: '每日坚果混合装',
          ingredients: '核桃、腰果、巴旦木、榛子',
          safetyRating: 'A',
          safetyNotes: '富含健康脂肪和蛋白质，是很好的零食选择',
          price: 29.9,
          imageUrl: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=mixed%20nuts%20packaging%20with%20green%20background%20and%20safety%20rating%20A&image_size=square'
        },
        {
          name: '奥利奥饼干',
          category: '饼干糕点',
          brand: '奥利奥',
          description: '经典巧克力夹心饼干',
          ingredients: '小麦粉、白砂糖、植物油',
          safetyRating: 'C',
          safetyNotes: '通常含有较多糖分和反式脂肪',
          price: 12.5,
          imageUrl: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=oreo%20cookies%20packaging%20with%20green%20background%20and%20safety%20rating%20C&image_size=square'
        },
        {
          name: '徐福记糖果',
          category: '糖果巧克力',
          brand: '徐福记',
          description: '新年糖混合装',
          ingredients: '白砂糖、葡萄糖浆、食用香精',
          safetyRating: 'D',
          safetyNotes: '高糖食品，对牙齿和健康不利',
          price: 18.8,
          imageUrl: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=candy%20mix%20packaging%20with%20green%20background%20and%20safety%20rating%20D&image_size=square'
        }
      ];
      
      await Food.bulkCreate(sampleFoods);
      console.log('示例食品数据创建成功');
    }
    
    // 创建示例知识库文章
    const knowledgeCount = await Knowledge.count();
    if (knowledgeCount === 0) {
      const sampleKnowledge = [
        {
          title: '零食安全等级详解：如何科学选择健康零食',
          content: `# 零食安全等级详解

## 什么是零食安全等级？

零食安全等级是根据食品的营养成分、添加剂使用、加工工艺等多个维度综合评估的结果，分为A-E五个等级。

## 等级分类

### A级（非常健康，推荐食用）
- **代表零食**：坚果、水果干、酸奶
- **特点**：营养丰富，添加剂少
- **建议**：可以经常食用

### B级（较为健康，适量食用）
- **代表零食**：黑巧克力、全麦饼干
- **特点**：营养相对均衡
- **建议**：适量食用有益健康

### C级（一般，注意控制）
- **代表零食**：普通薯片、甜饼干
- **特点**：高糖或高盐或高脂肪
- **建议**：偶尔食用，注意控制量

### D级（不太健康，尽量少食）
- **代表零食**：糖果、含糖饮料
- **特点**：高糖或高盐，营养价值低
- **建议**：尽量少食，选择更健康的替代品

### E级（不健康，建议避免）
- **代表零食**：含反式脂肪的零食、过量添加剂的产品
- **特点**：对健康有害
- **建议**：避免食用

## 如何选择健康零食？

1. **查看成分表**：选择添加剂少的产品
2. **注意营养标签**：关注糖、盐、脂肪含量
3. **选择天然食材**：优先选择天然、少加工的食品
4. **控制食用量**：即使是A级零食也要适量

## 总结

选择零食时，应优先考虑A级和B级产品，适量食用C级产品，尽量少食D级产品，避免E级产品。`,
          summary: '详细介绍零食安全等级的分类标准和选择建议，帮助消费者科学选择健康零食',
          category: '零食安全',
          tags: '安全等级,健康零食,营养知识',
          author: '零食安全专家',
          status: 'published',
          imageUrl: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=healthy%20snacks%20assortment%20with%20safety%20ratings%20A%20B%20C%20displayed%20in%20green%20modern%20style&image_size=landscape_16_9'
        },
        {
          title: '儿童零食安全指南：家长必读',
          content: `# 儿童零食安全指南

## 为什么儿童零食安全特别重要？

儿童的身体发育尚未完全，对食品添加剂、污染物等有害物质的耐受性较低，因此零食安全尤为重要。

## 儿童零食选择原则

### 1. 安全第一
- 选择无添加或少添加的产品
- 避免含有人工色素、防腐剂的零食
- 注意过敏原信息

### 2. 营养均衡
- 优先选择富含蛋白质、维生素的零食
- 适量补充钙质、铁质等微量元素
- 避免空热量食品

### 3. 年龄适宜
- 3岁以下避免坚果类（防呛咳）
- 选择软硬度适中的零食
- 注意零食大小，防止吞咽危险

## 推荐儿童零食

### A级推荐
- **新鲜水果**：苹果、香蕉、橙子等
- **无糖酸奶**：富含钙质和益生菌
- **全麦面包**：富含B族维生素

### B级推荐
- **坚果酱**：花生酱、杏仁酱（适量）
- **奶酪**：富含钙质和蛋白质
- **蔬菜条**：胡萝卜、黄瓜条

## 需要避免的零食

### 绝对禁止
- 含酒精的零食
- 含咖啡因的零食
- 整颗坚果（3岁以下）
- 过硬、过小的零食

### 限制食用
- 高糖零食：糖果、巧克力
- 高盐零食：薯片、膨化食品
- 含人工添加剂的零食

## 家长注意事项

1. **查看标签**：仔细阅读成分表和营养标签
2. **控制分量**：即使是健康零食也要适量
3. **注意时间**：避免正餐前1小时吃零食
4. **培养习惯**：教育孩子选择健康零食
5. **以身作则**：家长自己也要选择健康零食

## 总结

为儿童选择零食时，安全永远是第一位的。选择天然、营养、少添加的零食，培养儿童健康的饮食习惯。`,
          summary: '专为家长编写的儿童零食安全指南，包含选择原则、推荐清单和注意事项',
          category: '儿童零食',
          tags: '儿童零食,食品安全,家长指南',
          author: '儿童营养师',
          status: 'published',
          imageUrl: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=healthy%20snacks%20for%20children%20with%20fruits%20yogurt%20vegetables%20in%20bright%20colorful%20style&image_size=landscape_16_9'
        },
        {
          title: '减肥期间如何选择零食？低卡健康零食推荐',
          content: `# 减肥期间如何选择零食？

## 减肥期间吃零食的原则

### 1. 控制总热量
- 每日零食热量不超过200卡路里
- 选择低热量密度的食物
- 注意分量控制

### 2. 选择高营养密度
- 富含蛋白质、纤维的零食
- 避免空热量食品
- 选择天然、少加工的食品

### 3. 注意饱腹感
- 选择需要咀嚼的食物
- 富含纤维的零食
- 适量蛋白质

## 推荐减肥零食

### A级推荐（热量<100卡路里）
- **蔬菜条**：胡萝卜、黄瓜、芹菜（50卡路里/100g）
- **无糖酸奶**：80卡路里/100g
- **新鲜水果**：苹果、橙子、草莓（50-80卡路里/100g）

### B级推荐（热量100-150卡路里）
- **坚果**：杏仁、核桃（10-15g，约100卡路里）
- **全麦饼干**：2-3片，约120卡路里
- **水煮蛋**：1个，约70卡路里

## 需要避免的减肥零食

### 高热量零食
- 薯片：500+卡路里/100g
- 巧克力：500+卡路里/100g
- 奶油蛋糕：300+卡路里/100g

### 高糖零食
- 糖果：纯糖分，无营养
- 含糖饮料：空热量
- 甜饼干：高糖高脂

## 减肥零食时间建议

### 最佳时间
- **上午10点**：补充能量，避免午餐暴饮暴食
- **下午3-4点**：维持血糖稳定
- **运动后**：补充蛋白质，促进恢复

### 避免时间
- **晚上8点后**：影响消化，容易堆积脂肪
- **正餐前1小时**：影响正餐食欲

## 减肥零食搭配建议

### 蛋白质+纤维组合
- 无糖酸奶+蓝莓
- 水煮蛋+蔬菜条
- 坚果+水果

### 控制分量技巧
- 使用小盘子盛装
- 提前分装好零食
- 慢慢咀嚼，享受食物

## 总结

减肥期间可以吃零食，关键是选择对的零食、控制分量和时间。选择低热量、高营养、高饱腹感的零食，配合适量运动，健康减重。`,
          summary: '为减肥人群提供的零食选择指南，包含低卡零食推荐和食用时间建议',
          category: '减肥零食',
          tags: '减肥零食,低卡零食,健康减重',
          author: '减肥营养师',
          status: 'published',
          imageUrl: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=low%20calorie%20healthy%20snacks%20for%20weight%20loss%20with%20fruits%20vegetables%20yogurt%20in%20fresh%20green%20style&image_size=landscape_16_9'
        }
      ];
      
      await Knowledge.bulkCreate(sampleKnowledge);
      console.log('示例知识库文章创建成功');
    }
    
    console.log('数据库初始化完成！');
    return true;
  } catch (error) {
    console.error('数据库初始化失败:', error);
    return false;
  }
}

module.exports = {
  sequelize,
  config,
  testConnection,
  syncDatabase,
  initializeDatabase
};