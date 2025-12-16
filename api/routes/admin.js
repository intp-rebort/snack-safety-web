/**
 * 管理员接口
 * 数据库管理、系统配置等管理功能
 */

const express = require('express');
const { body, query, validationResult } = require('express-validator');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { sequelize } = require('../config/database');
const User = require('../models/User');
const Food = require('../models/Food');
const Knowledge = require('../models/Knowledge');
const ChatMessage = require('../models/ChatMessage');

const router = express.Router();

/**
 * 获取数据库统计信息
 */
router.get('/stats', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const stats = {
      users: await User.count(),
      foods: await Food.count(),
      knowledge: await Knowledge.count(),
      chatMessages: await ChatMessage.count(),
      database: {
        version: await sequelize.query('SELECT VERSION() as version', { type: sequelize.QueryTypes.SELECT }),
        tables: await sequelize.query(`
          SELECT COUNT(*) as count 
          FROM information_schema.tables 
          WHERE table_schema = DATABASE()
        `, { type: sequelize.QueryTypes.SELECT })
      }
    };

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('获取统计信息失败:', error);
    res.status(500).json({
      success: false,
      message: '获取统计信息失败',
      error: error.message
    });
  }
});

/**
 * 获取数据库表结构
 */
router.get('/database/tables', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const tables = await sequelize.query(`
      SELECT 
        table_name as tableName,
        table_comment as tableComment,
        table_rows as rowCount,
        data_length as dataLength,
        index_length as indexLength,
        create_time as createTime,
        update_time as updateTime
      FROM information_schema.tables 
      WHERE table_schema = DATABASE()
      ORDER BY table_name
    `, { type: sequelize.QueryTypes.SELECT });

    res.json({
      success: true,
      data: tables
    });
  } catch (error) {
    console.error('获取表结构失败:', error);
    res.status(500).json({
      success: false,
      message: '获取表结构失败',
      error: error.message
    });
  }
});

/**
 * 获取表字段信息
 */
router.get('/database/tables/:tableName/columns', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const { tableName } = req.params;
    
    const columns = await sequelize.query(`
      SELECT 
        column_name as columnName,
        data_type as dataType,
        character_maximum_length as maxLength,
        is_nullable as isNullable,
        column_default as defaultValue,
        column_comment as columnComment,
        column_key as columnKey,
        extra
      FROM information_schema.columns 
      WHERE table_schema = DATABASE() 
        AND table_name = :tableName
      ORDER BY ordinal_position
    `, {
      type: sequelize.QueryTypes.SELECT,
      replacements: { tableName }
    });

    res.json({
      success: true,
      data: columns
    });
  } catch (error) {
    console.error('获取字段信息失败:', error);
    res.status(500).json({
      success: false,
      message: '获取字段信息失败',
      error: error.message
    });
  }
});

/**
 * 执行SQL查询
 */
router.post('/database/query', authenticateToken, requireRole('admin'), [
  body('sql').isString().notEmpty().withMessage('SQL语句不能为空')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: '参数验证失败',
        errors: errors.array()
      });
    }

    const { sql, type = 'SELECT' } = req.body;
    
    // 安全检查：只允许SELECT查询
    const sqlUpper = sql.trim().toUpperCase();
    if (!sqlUpper.startsWith('SELECT') && !sqlUpper.startsWith('SHOW') && !sqlUpper.startsWith('DESCRIBE')) {
      return res.status(403).json({
        success: false,
        message: '只允许执行查询操作'
      });
    }

    let result;
    if (sqlUpper.startsWith('SELECT')) {
      result = await sequelize.query(sql, { type: sequelize.QueryTypes.SELECT });
    } else {
      result = await sequelize.query(sql, { type: sequelize.QueryTypes.RAW });
    }

    res.json({
      success: true,
      data: result,
      rowCount: Array.isArray(result) ? result.length : 1
    });
  } catch (error) {
    console.error('执行SQL查询失败:', error);
    res.status(500).json({
      success: false,
      message: '执行SQL查询失败',
      error: error.message
    });
  }
});

/**
 * 数据库备份
 */
router.post('/database/backup', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const { tables = [] } = req.body;
    
    // 获取数据库信息
    const dbName = await sequelize.query('SELECT DATABASE() as db', { type: sequelize.QueryTypes.SELECT });
    const databaseName = dbName[0].db;
    
    // 获取表列表
    let tableList;
    if (tables.length > 0) {
      tableList = tables;
    } else {
      const allTables = await sequelize.query(`
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = :databaseName
      `, {
        type: sequelize.QueryTypes.SELECT,
        replacements: { databaseName }
      });
      tableList = allTables.map(t => t.table_name);
    }

    // 生成备份数据
    const backup = {
      database: databaseName,
      timestamp: new Date().toISOString(),
      tables: {}
    };

    for (const tableName of tableList) {
      const data = await sequelize.query(`SELECT * FROM ${tableName}`, { type: sequelize.QueryTypes.SELECT });
      backup.tables[tableName] = {
        rowCount: data.length,
        data: data
      };
    }

    res.json({
      success: true,
      data: backup,
      message: `成功备份 ${tableList.length} 个表`
    });
  } catch (error) {
    console.error('数据库备份失败:', error);
    res.status(500).json({
      success: false,
      message: '数据库备份失败',
      error: error.message
    });
  }
});

/**
 * 系统配置管理
 */
router.get('/config', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const config = {
      system: {
        name: '零食安全智能体',
        version: '1.0.0',
        environment: process.env.NODE_ENV || 'development',
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
      },
      database: {
        type: 'MySQL',
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 3306,
        database: process.env.DB_NAME || 'snack_safety'
      },
      security: {
        jwtSecret: process.env.JWT_SECRET ? '已配置' : '未配置',
        bcryptRounds: 10,
        sessionTimeout: 3600
      },
      features: {
        aiChat: true,
        foodDatabase: true,
        knowledgeBase: true,
        userManagement: true
      }
    };

    res.json({
      success: true,
      data: config
    });
  } catch (error) {
    console.error('获取系统配置失败:', error);
    res.status(500).json({
      success: false,
      message: '获取系统配置失败',
      error: error.message
    });
  }
});

/**
 * 用户活动日志
 */
router.get('/logs/users', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const { page = 1, limit = 20, userId, action, startDate, endDate } = req.query;
    const offset = (page - 1) * limit;

    // 这里应该连接真实的日志系统
    // 暂时返回模拟数据
    const logs = {
      data: [
        {
          id: 1,
          userId: 2,
          username: 'user1',
          action: 'login',
          description: '用户登录',
          ip: '192.168.1.100',
          userAgent: 'Mozilla/5.0...',
          timestamp: new Date().toISOString()
        },
        {
          id: 2,
          userId: 3,
          username: 'user2',
          action: 'chat',
          description: '发送聊天消息',
          ip: '192.168.1.101',
          userAgent: 'Mozilla/5.0...',
          timestamp: new Date(Date.now() - 300000).toISOString()
        }
      ],
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: 2,
        pages: 1
      }
    };

    res.json({
      success: true,
      data: logs
    });
  } catch (error) {
    console.error('获取用户活动日志失败:', error);
    res.status(500).json({
      success: false,
      message: '获取用户活动日志失败',
      error: error.message
    });
  }
});

/**
 * 系统健康检查
 */
router.get('/health', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const health = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      checks: {
        database: {
          status: 'healthy',
          responseTime: 0,
          details: {}
        },
        memory: {
          status: 'healthy',
          used: process.memoryUsage(),
          details: {}
        },
        disk: {
          status: 'healthy',
          details: {}
        }
      }
    };

    // 检查数据库连接
    const startTime = Date.now();
    try {
      await sequelize.authenticate();
      health.checks.database.responseTime = Date.now() - startTime;
      health.checks.database.details = {
        connected: true,
        version: await sequelize.query('SELECT VERSION() as version', { type: sequelize.QueryTypes.SELECT })
      };
    } catch (error) {
      health.status = 'unhealthy';
      health.checks.database.status = 'unhealthy';
      health.checks.database.details.error = error.message;
    }

    res.json({
      success: true,
      data: health
    });
  } catch (error) {
    console.error('健康检查失败:', error);
    res.status(500).json({
      success: false,
      message: '健康检查失败',
      error: error.message
    });
  }
});

module.exports = router;