/**
 * 数据库性能测试
 */

const request = require('supertest');
const app = require('../server');
const { sequelize, User, Food, ChatMessage, Knowledge } = require('../models');

describe('数据库性能测试', () => {
  let server;
  let authToken;
  let testUsers = [];
  let testFoods = [];
  
  beforeAll(async () => {
    // 启动测试服务器
    server = app.listen(3003);
    
    // 创建测试管理员用户
    const adminUser = await User.create({
      username: 'performance_admin',
      email: 'admin@performance.com',
      password: '$2b$10$rQZ5qK9pT0vXyXqZ3XqZ3OqZ3OqZ3OqZ3OqZ3OqZ3OqZ3OqZ3OqZ3Oq',
      role: 'admin',
      status: 'active'
    });
    
    // 获取认证令牌
    const loginResponse = await request(server)
      .post('/api/auth/login')
      .send({
        username: 'performance_admin',
        email: 'admin@performance.com',
        password: 'password123'
      });
    
    authToken = loginResponse.body.data.token;
    
    // 批量创建测试数据
    await createTestData();
  });
  
  afterAll(async () => {
    // 清理测试数据
    await ChatMessage.destroy({ where: {}, force: true });
    await Knowledge.destroy({ where: {}, force: true });
    await Food.destroy({ where: {}, force: true });
    await User.destroy({ where: { id: { [sequelize.Sequelize.Op.gte]: 1 } }, force: true });
    
    // 关闭服务器
    server.close();
    
    // 关闭数据库连接
    await sequelize.close();
  });
  
  /**
   * 创建测试数据
   */
  async function createTestData() {
    console.log('创建测试数据...');
    
    // 创建100个测试用户
    const users = [];
    for (let i = 1; i <= 100; i++) {
      users.push({
        username: `testuser_${i}`,
        email: `test${i}@example.com`,
        password: '$2b$10$rQZ5qK9pT0vXyXqZ3XqZ3OqZ3OqZ3OqZ3OqZ3OqZ3OqZ3OqZ3OqZ3Oq',
        role: i % 10 === 0 ? 'admin' : 'user',
        status: i % 20 === 0 ? 'inactive' : 'active'
      });
    }
    testUsers = await User.bulkCreate(users);
    
    // 创建500个测试食品
    const foods = [];
    const categories = ['薯片类', '巧克力类', '坚果类', '饼干类', '果冻类'];
    const brands = ['乐事', '德芙', '三只松鼠', '奥利奥', '喜之郎'];
    const ratings = ['A', 'B', 'C', 'D', 'F'];
    
    for (let i = 1; i <= 500; i++) {
      foods.push({
        name: `测试零食${i}`,
        category: categories[i % categories.length],
        brand: brands[i % brands.length],
        description: `这是测试零食${i}的描述`,
        ingredients: '测试成分',
        nutrition_info: JSON.stringify({ calories: 100 + i, fat: 10 + i % 20 }),
        safety_rating: ratings[i % ratings.length],
        safety_notes: '安全说明',
        view_count: Math.floor(Math.random() * 1000),
        created_by: testUsers[i % testUsers.length]?.id || 1
      });
    }
    testFoods = await Food.bulkCreate(foods);
    
    // 创建1000条聊天消息
    const messages = [];
    for (let i = 1; i <= 1000; i++) {
      messages.push({
        user_id: testUsers[i % testUsers.length]?.id || 1,
        message: `这是第${i}条测试消息`,
        sender_type: i % 2 === 0 ? 'user' : 'ai',
        session_id: `session_${Math.floor(i / 10)}`,
        sentiment_score: Math.random() * 2 - 1, // -1到1之间
        created_at: new Date(Date.now() - i * 60000) // 每分钟一条
      });
    }
    await ChatMessage.bulkCreate(messages);
    
    // 创建200篇知识库文章
    const articles = [];
    for (let i = 1; i <= 200; i++) {
      articles.push({
        title: `测试文章${i}`,
        content: `这是第${i}篇测试文章的内容，包含了很多有用的信息...`,
        summary: `第${i}篇文章的摘要`,
        category: ['零食选择指南', '安全标准', '儿童专区', '过敏原专题', '储存指南'][i % 5],
        status: i % 10 === 0 ? 'draft' : 'published',
        view_count: Math.floor(Math.random() * 500),
        like_count: Math.floor(Math.random() * 100),
        created_by: testUsers[i % testUsers.length]?.id || 1,
        published_at: i % 10 === 0 ? null : new Date()
      });
    }
    await Knowledge.bulkCreate(articles);
    
    console.log('测试数据创建完成');
  }
  
  describe('查询性能测试', () => {
    it('应该快速查询用户列表', async () => {
      const startTime = Date.now();
      
      const response = await request(server)
        .get('/api/users?page=1&limit=20')
        .set('Authorization', `Bearer ${authToken}`);
      
      const endTime = Date.now();
      const executionTime = endTime - startTime;
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.users).toHaveLength(20);
      expect(executionTime).toBeLessThan(500); // 应该在500ms内完成
      
      console.log(`用户列表查询耗时: ${executionTime}ms`);
    });
    
    it('应该快速查询食品列表', async () => {
      const startTime = Date.now();
      
      const response = await request(server)
        .get('/api/foods?page=1&limit=50&category=薯片类')
        .set('Authorization', `Bearer ${authToken}`);
      
      const endTime = Date.now();
      const executionTime = endTime - startTime;
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.foods.length).toBeGreaterThan(0);
      expect(executionTime).toBeLessThan(300); // 应该在300ms内完成
      
      console.log(`食品列表查询耗时: ${executionTime}ms`);
    });
    
    it('应该快速搜索食品', async () => {
      const startTime = Date.now();
      
      const response = await request(server)
        .get('/api/foods/search?q=测试&limit=20')
        .set('Authorization', `Bearer ${authToken}`);
      
      const endTime = Date.now();
      const executionTime = endTime - startTime;
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.foods.length).toBeGreaterThan(0);
      expect(executionTime).toBeLessThan(400); // 应该在400ms内完成
      
      console.log(`食品搜索查询耗时: ${executionTime}ms`);
    });
    
    it('应该快速查询聊天记录', async () => {
      const startTime = Date.now();
      
      const response = await request(server)
        .get('/api/chat/messages?limit=50')
        .set('Authorization', `Bearer ${authToken}`);
      
      const endTime = Date.now();
      const executionTime = endTime - startTime;
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.messages).toHaveLength(50);
      expect(executionTime).toBeLessThan(300); // 应该在300ms内完成
      
      console.log(`聊天记录查询耗时: ${executionTime}ms`);
    });
    
    it('应该快速查询知识库', async () => {
      const startTime = Date.now();
      
      const response = await request(server)
        .get('/api/knowledge?page=1&limit=20&category=零食选择指南')
        .set('Authorization', `Bearer ${authToken}`);
      
      const endTime = Date.now();
      const executionTime = endTime - startTime;
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.articles.length).toBeGreaterThan(0);
      expect(executionTime).toBeLessThan(300); // 应该在300ms内完成
      
      console.log(`知识库查询耗时: ${executionTime}ms`);
    });
  });
  
  describe('聚合查询性能测试', () => {
    it('应该快速获取统计信息', async () => {
      const startTime = Date.now();
      
      const response = await request(server)
        .get('/api/foods/stats/safety')
        .set('Authorization', `Bearer ${authToken}`);
      
      const endTime = Date.now();
      const executionTime = endTime - startTime;
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.totalFoods).toBeGreaterThan(0);
      expect(response.body.data.safetyStats).toBeDefined();
      expect(executionTime).toBeLessThan(500); // 应该在500ms内完成
      
      console.log(`统计信息查询耗时: ${executionTime}ms`);
    });
    
    it('应该快速获取仪表板数据', async () => {
      const startTime = Date.now();
      
      const response = await request(server)
        .get('/api/admin/dashboard')
        .set('Authorization', `Bearer ${authToken}`);
      
      const endTime = Date.now();
      const executionTime = endTime - startTime;
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.stats).toBeDefined();
      expect(response.body.data.recent).toBeDefined();
      expect(response.body.data.popular).toBeDefined();
      expect(executionTime).toBeLessThan(1000); // 应该在1000ms内完成
      
      console.log(`仪表板数据查询耗时: ${executionTime}ms`);
    });
  });
  
  describe('写入性能测试', () => {
    it('应该快速创建新食品', async () => {
      const startTime = Date.now();
      
      const response = await request(server)
        .post('/api/foods')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: '性能测试零食',
          category: '测试类别',
          brand: '测试品牌',
          description: '这是性能测试用的零食',
          ingredients: '测试成分',
          safety_rating: 'B',
          safety_notes: '安全说明'
        });
      
      const endTime = Date.now();
      const executionTime = endTime - startTime;
      
      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(executionTime).toBeLessThan(500); // 应该在500ms内完成
      
      console.log(`创建食品耗时: ${executionTime}ms`);
      
      // 清理测试数据
      if (response.body.data.id) {
        await Food.destroy({ where: { id: response.body.data.id }, force: true });
      }
    });
    
    it('应该快速发送聊天消息', async () => {
      const startTime = Date.now();
      
      const response = await request(server)
        .post('/api/chat/messages')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          message: '这是一条性能测试消息',
          message_type: 'text'
        });
      
      const endTime = Date.now();
      const executionTime = endTime - startTime;
      
      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.message).toBeDefined();
      expect(executionTime).toBeLessThan(500); // 应该在500ms内完成
      
      console.log(`发送聊天消息耗时: ${executionTime}ms`);
      
      // 清理测试数据
      if (response.body.data.id) {
        await ChatMessage.destroy({ where: { id: response.body.data.id }, force: true });
      }
    });
  });
  
  describe('数据库连接池测试', () => {
    it('应该处理并发查询', async () => {
      const concurrentRequests = 50;
      const startTime = Date.now();
      
      const promises = [];
      for (let i = 0; i < concurrentRequests; i++) {
        promises.push(
          request(server)
            .get('/api/foods?page=1&limit=10')
            .set('Authorization', `Bearer ${authToken}`)
        );
      }
      
      const responses = await Promise.all(promises);
      const endTime = Date.now();
      const executionTime = endTime - startTime;
      
      // 验证所有请求都成功
      const successCount = responses.filter(r => r.status === 200).length;
      expect(successCount).toBe(concurrentRequests);
      expect(executionTime).toBeLessThan(5000); // 应该在5秒内完成
      
      console.log(`${concurrentRequests}个并发查询耗时: ${executionTime}ms`);
    });
  });
  
  describe('索引性能测试', () => {
    it('应该利用索引快速查询', async () => {
      // 测试带索引的查询
      const indexedStartTime = Date.now();
      
      const indexedResponse = await request(server)
        .get('/api/foods?category=薯片类&safety_rating=A&limit=20')
        .set('Authorization', `Bearer ${authToken}`);
      
      const indexedEndTime = Date.now();
      const indexedTime = indexedEndTime - indexedStartTime;
      
      // 测试不带索引的查询（模拟）
      const nonIndexedStartTime = Date.now();
      
      // 这里应该执行一个复杂的不带索引的查询
      const [results] = await sequelize.query(`
        SELECT * FROM foods 
        WHERE description LIKE '%测试%' 
        AND ingredients LIKE '%成分%'
        LIMIT 20
      `);
      
      const nonIndexedEndTime = Date.now();
      const nonIndexedTime = nonIndexedEndTime - nonIndexedStartTime;
      
      console.log(`带索引查询耗时: ${indexedTime}ms`);
      console.log(`不带索引查询耗时: ${nonIndexedTime}ms`);
      
      expect(indexedResponse.status).toBe(200);
      expect(indexedTime).toBeLessThan(nonIndexedTime); // 带索引应该更快
    });
  });
  
  describe('内存使用测试', () => {
    it('应该控制内存使用量', async () => {
      const initialMemory = process.memoryUsage();
      
      // 执行大量查询
      for (let i = 0; i < 100; i++) {
        await request(server)
          .get('/api/foods?page=1&limit=50')
          .set('Authorization', `Bearer ${authToken}`);
      }
      
      const finalMemory = process.memoryUsage();
      const memoryIncrease = finalMemory.heapUsed - initialMemory.heapUsed;
      
      console.log(`内存使用量增加: ${(memoryIncrease / 1024 / 1024).toFixed(2)}MB`);
      
      // 内存增长应该控制在合理范围内
      expect(memoryIncrease).toBeLessThan(100 * 1024 * 1024); // 100MB
    });
  });
});