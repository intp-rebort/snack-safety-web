/**
 * 认证API测试
 */

const request = require('supertest');
const app = require('../server');
const { User } = require('../models');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

describe('认证API测试', () => {
  let server;
  let testUser;
  
  beforeAll(async () => {
    // 启动测试服务器
    server = app.listen(3002);
    
    // 创建测试用户
    testUser = await User.create({
      username: 'testuser',
      email: 'test@example.com',
      password: await bcrypt.hash('password123', 10),
      role: 'user',
      status: 'active'
    });
  });
  
  afterAll(async () => {
    // 清理测试数据
    if (testUser) {
      await testUser.destroy();
    }
    
    // 关闭服务器
    server.close();
  });
  
  describe('POST /api/auth/register', () => {
    it('应该成功注册新用户', async () => {
      const response = await request(server)
        .post('/api/auth/register')
        .send({
          username: 'newuser',
          email: 'newuser@example.com',
          password: 'Password123'
        });
      
      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('用户注册成功');
      expect(response.body.data.user.username).toBe('newuser');
      
      // 清理测试数据
      await User.destroy({ where: { username: 'newuser' } });
    });
    
    it('应该拒绝注册已存在的用户名', async () => {
      const response = await request(server)
        .post('/api/auth/register')
        .send({
          username: 'testuser',
          email: 'different@example.com',
          password: 'Password123'
        });
      
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('用户名已存在');
    });
    
    it('应该拒绝注册已存在的邮箱', async () => {
      const response = await request(server)
        .post('/api/auth/register')
        .send({
          username: 'differentuser',
          email: 'test@example.com',
          password: 'Password123'
        });
      
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('邮箱已存在');
    });
    
    it('应该验证密码强度', async () => {
      const response = await request(server)
        .post('/api/auth/register')
        .send({
          username: 'weakuser',
          email: 'weak@example.com',
          password: 'weak'
        });
      
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.errors).toBeDefined();
      expect(response.body.errors[0].msg).toContain('密码长度至少为6个字符');
    });
  });
  
  describe('POST /api/auth/login', () => {
    it('应该成功登录', async () => {
      const response = await request(server)
        .post('/api/auth/login')
        .send({
          username: 'testuser',
          password: 'password123'
        });
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('登录成功');
      expect(response.body.data.token).toBeDefined();
      expect(response.body.data.refreshToken).toBeDefined();
      expect(response.body.data.user.username).toBe('testuser');
    });
    
    it('应该拒绝无效的用户名', async () => {
      const response = await request(server)
        .post('/api/auth/login')
        .send({
          username: 'nonexistent',
          password: 'password123'
        });
      
      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('用户名或密码错误');
    });
    
    it('应该拒绝无效的密码', async () => {
      const response = await request(server)
        .post('/api/auth/login')
        .send({
          username: 'testuser',
          password: 'wrongpassword'
        });
      
      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('用户名或密码错误');
    });
    
    it('应该验证必填字段', async () => {
      const response = await request(server)
        .post('/api/auth/login')
        .send({});
      
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.errors).toBeDefined();
    });
  });
  
  describe('POST /api/auth/refresh', () => {
    it('应该成功刷新令牌', async () => {
      // 首先登录获取刷新令牌
      const loginResponse = await request(server)
        .post('/api/auth/login')
        .send({
          username: 'testuser',
          password: 'password123'
        });
      
      const refreshToken = loginResponse.body.data.refreshToken;
      
      const response = await request(server)
        .post('/api/auth/refresh')
        .send({
          refreshToken
        });
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.token).toBeDefined();
      expect(response.body.data.refreshToken).toBeDefined();
    });
    
    it('应该拒绝无效的刷新令牌', async () => {
      const response = await request(server)
        .post('/api/auth/refresh')
        .send({
          refreshToken: 'invalid-refresh-token'
        });
      
      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('无效的刷新令牌');
    });
  });
  
  describe('POST /api/auth/logout', () => {
    it('应该成功登出', async () => {
      // 首先登录获取令牌
      const loginResponse = await request(server)
        .post('/api/auth/login')
        .send({
          username: 'testuser',
          password: 'password123'
        });
      
      const token = loginResponse.body.data.token;
      
      const response = await request(server)
        .post('/api/auth/logout')
        .set('Authorization', `Bearer ${token}`);
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('登出成功');
    });
    
    it('应该拒绝没有令牌的登出请求', async () => {
      const response = await request(server)
        .post('/api/auth/logout');
      
      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('访问令牌无效');
    });
  });
  
  describe('POST /api/auth/forgot-password', () => {
    it('应该发送密码重置邮件', async () => {
      const response = await request(server)
        .post('/api/auth/forgot-password')
        .send({
          email: 'test@example.com'
        });
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('密码重置邮件已发送');
    });
    
    it('应该处理不存在的邮箱', async () => {
      const response = await request(server)
        .post('/api/auth/forgot-password')
        .send({
          email: 'nonexistent@example.com'
        });
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      // 出于安全考虑，不存在的邮箱也应该返回成功
    });
    
    it('应该验证邮箱格式', async () => {
      const response = await request(server)
        .post('/api/auth/forgot-password')
        .send({
          email: 'invalid-email'
        });
      
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.errors).toBeDefined();
    });
  });
  
  describe('GET /api/auth/profile', () => {
    it('应该获取用户信息', async () => {
      // 首先登录获取令牌
      const loginResponse = await request(server)
        .post('/api/auth/login')
        .send({
          username: 'testuser',
          password: 'password123'
        });
      
      const token = loginResponse.body.data.token;
      
      const response = await request(server)
        .get('/api/auth/profile')
        .set('Authorization', `Bearer ${token}`);
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.user.username).toBe('testuser');
      expect(response.body.data.user.email).toBe('test@example.com');
    });
    
    it('应该拒绝没有令牌的请求', async () => {
      const response = await request(server)
        .get('/api/auth/profile');
      
      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('访问令牌无效');
    });
  });
  
  describe('PUT /api/auth/profile', () => {
    it('应该更新用户信息', async () => {
      // 首先登录获取令牌
      const loginResponse = await request(server)
        .post('/api/auth/login')
        .send({
          username: 'testuser',
          password: 'password123'
        });
      
      const token = loginResponse.body.data.token;
      
      const response = await request(server)
        .put('/api/auth/profile')
        .set('Authorization', `Bearer ${token}`)
        .send({
          email: 'newemail@example.com'
        });
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.user.email).toBe('newemail@example.com');
    });
    
    it('应该验证邮箱格式', async () => {
      // 首先登录获取令牌
      const loginResponse = await request(server)
        .post('/api/auth/login')
        .send({
          username: 'testuser',
          password: 'password123'
        });
      
      const token = loginResponse.body.data.token;
      
      const response = await request(server)
        .put('/api/auth/profile')
        .set('Authorization', `Bearer ${token}`)
        .send({
          email: 'invalid-email'
        });
      
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.errors).toBeDefined();
    });
  });
});

describe('认证中间件测试', () => {
  it('应该拒绝没有认证头的请求', async () => {
    const response = await request(server)
      .get('/api/auth/profile');
    
    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });
  
  it('应该拒绝无效的令牌', async () => {
    const response = await request(server)
      .get('/api/auth/profile')
      .set('Authorization', 'Bearer invalid-token');
    
    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });
});

describe('输入验证测试', () => {
  it('应该验证用户名长度', async () => {
    const response = await request(server)
      .post('/api/auth/register')
      .send({
        username: 'ab', // 太短
        email: 'test@example.com',
        password: 'Password123'
      });
    
    expect(response.status).toBe(400);
    expect(response.body.errors).toBeDefined();
    expect(response.body.errors[0].msg).toContain('用户名长度必须在3-20个字符之间');
  });
  
  it('应该验证密码复杂度', async () => {
    const response = await request(server)
      .post('/api/auth/register')
      .send({
        username: 'testuser2',
        email: 'test2@example.com',
        password: 'simple' // 太简单
      });
    
    expect(response.status).toBe(400);
    expect(response.body.errors).toBeDefined();
    expect(response.body.errors[0].msg).toContain('密码必须包含大小写字母和数字');
  });
});