/**
 * 数据库管理路由
 * 提供数据库表结构管理、数据查询、备份等功能
 */

const express = require('express')
const { QueryTypes } = require('sequelize')
const { authenticateToken, requireRole } = require('../../middleware/auth')
const { validate } = require('../../middleware/validate')
const { body, query, param } = require('express-validator')

const router = express.Router()

/**
 * 获取数据库表结构信息
 */
router.get('/tables', 
  authenticateToken, 
  requireRole('admin'),
  async (req, res) => {
    try {
      const { sequelize } = req.app.locals
      
      // 获取所有表的信息
      const tables = await sequelize.query(`
        SELECT 
          TABLE_NAME as tableName,
          TABLE_COMMENT as tableComment,
          TABLE_ROWS as rowCount,
          DATA_LENGTH as dataLength,
          CREATE_TIME as createTime,
          UPDATE_TIME as updateTime
        FROM information_schema.TABLES 
        WHERE TABLE_SCHEMA = DATABASE()
        ORDER BY TABLE_NAME
      `, { type: QueryTypes.SELECT })

      // 获取每个表的列信息
      const tableDetails = await Promise.all(
        tables.map(async (table) => {
          const columns = await sequelize.query(`
            SELECT 
              COLUMN_NAME as columnName,
              DATA_TYPE as dataType,
              CHARACTER_MAXIMUM_LENGTH as maxLength,
              IS_NULLABLE as isNullable,
              COLUMN_DEFAULT as defaultValue,
              COLUMN_COMMENT as columnComment,
              COLUMN_KEY as columnKey,
              EXTRA as extra
            FROM information_schema.COLUMNS 
            WHERE TABLE_SCHEMA = DATABASE() 
            AND TABLE_NAME = :tableName
            ORDER BY ORDINAL_POSITION
          `, {
            type: QueryTypes.SELECT,
            replacements: { tableName: table.tableName }
          })

          // 获取索引信息
          const indexes = await sequelize.query(`
            SELECT 
              INDEX_NAME as indexName,
              COLUMN_NAME as columnName,
              NON_UNIQUE as nonUnique,
              INDEX_TYPE as indexType
            FROM information_schema.STATISTICS 
            WHERE TABLE_SCHEMA = DATABASE() 
            AND TABLE_NAME = :tableName
            ORDER BY INDEX_NAME, SEQ_IN_INDEX
          `, {
            type: QueryTypes.SELECT,
            replacements: { tableName: table.tableName }
          })

          return {
            ...table,
            columns,
            indexes
          }
        })
      )

      res.json({
        success: true,
        data: tableDetails,
        message: '数据库表结构信息获取成功'
      })
    } catch (error) {
      console.error('获取数据库表结构失败:', error)
      res.status(500).json({
        success: false,
        message: '获取数据库表结构失败',
        error: error.message
      })
    }
  }
)

/**
 * 执行SQL查询
 */
router.post('/query',
  authenticateToken,
  requireRole('admin'),
  [
    body('sql')
      .isString()
      .notEmpty()
      .withMessage('SQL语句不能为空')
      .custom((sql) => {
        // 安全检查：禁止危险操作
        const dangerousKeywords = ['DROP', 'TRUNCATE', 'ALTER', 'DELETE', 'UPDATE']
        const upperSql = sql.toUpperCase()
        const hasDangerous = dangerousKeywords.some(keyword => upperSql.includes(keyword))
        
        if (hasDangerous && !upperSql.includes('WHERE')) {
          throw new Error('DELETE和UPDATE操作必须包含WHERE条件')
        }
        
        return true
      })
  ],
  validate,
  async (req, res) => {
    try {
      const { sql, type = 'SELECT' } = req.body
      const { sequelize } = req.app.locals

      let result
      const startTime = Date.now()

      if (type.toUpperCase() === 'SELECT') {
        result = await sequelize.query(sql, { type: QueryTypes.SELECT })
      } else {
        result = await sequelize.query(sql, { type: QueryTypes.RAW })
      }

      const executionTime = Date.now() - startTime

      res.json({
        success: true,
        data: result,
        executionTime,
        message: `SQL查询执行成功，耗时${executionTime}ms`
      })
    } catch (error) {
      console.error('SQL查询执行失败:', error)
      res.status(500).json({
        success: false,
        message: 'SQL查询执行失败',
        error: error.message
      })
    }
  }
)

/**
 * 获取表数据
 */
router.get('/data/:tableName',
  authenticateToken,
  requireRole('admin'),
  [
    param('tableName')
      .isString()
      .matches(/^[a-zA-Z_][a-zA-Z0-9_]*$/)
      .withMessage('表名格式不正确'),
    query('page')
      .optional()
      .isInt({ min: 1 })
      .withMessage('页码必须是正整数'),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 1000 })
      .withMessage('每页条数必须在1-1000之间'),
    query('search')
      .optional()
      .isString()
      .withMessage('搜索条件必须是字符串')
  ],
  validate,
  async (req, res) => {
    try {
      const { tableName } = req.params
      const { page = 1, limit = 50, search = '', sortBy = 'id', sortOrder = 'DESC' } = req.query
      const { sequelize } = req.app.locals

      const offset = (page - 1) * limit

      // 获取表的主键信息
      const primaryKeyResult = await sequelize.query(`
        SELECT COLUMN_NAME 
        FROM information_schema.COLUMNS 
        WHERE TABLE_SCHEMA = DATABASE() 
        AND TABLE_NAME = :tableName 
        AND COLUMN_KEY = 'PRI'
        LIMIT 1
      `, {
        type: QueryTypes.SELECT,
        replacements: { tableName }
      })

      const primaryKey = primaryKeyResult.length > 0 ? primaryKeyResult[0].COLUMN_NAME : 'id'

      // 获取列信息
      const columns = await sequelize.query(`
        SELECT COLUMN_NAME, DATA_TYPE, COLUMN_COMMENT
        FROM information_schema.COLUMNS 
        WHERE TABLE_SCHEMA = DATABASE() 
        AND TABLE_NAME = :tableName
        ORDER BY ORDINAL_POSITION
      `, {
        type: QueryTypes.SELECT,
        replacements: { tableName }
      })

      // 构建查询
      let whereClause = ''
      let replacements = { tableName, offset: parseInt(offset), limit: parseInt(limit) }

      if (search) {
        // 构建搜索条件，搜索所有文本类型的列
        const textColumns = columns.filter(col => 
          ['varchar', 'text', 'char'].some(type => col.DATA_TYPE.toLowerCase().includes(type))
        )

        if (textColumns.length > 0) {
          const searchConditions = textColumns.map(col => `${col.COLUMN_NAME} LIKE :search`).join(' OR ')
          whereClause = `WHERE ${searchConditions}`
          replacements.search = `%${search}%`
        }
      }

      // 获取总数
      const countResult = await sequelize.query(`
        SELECT COUNT(*) as total
        FROM \`${tableName}\`
        ${whereClause}
      `, {
        type: QueryTypes.SELECT,
        replacements
      })

      const total = countResult[0].total

      // 获取数据
      const data = await sequelize.query(`
        SELECT *
        FROM \`${tableName}\`
        ${whereClause}
        ORDER BY \`${sortBy}\` ${sortOrder}
        LIMIT :limit OFFSET :offset
      `, {
        type: QueryTypes.SELECT,
        replacements
      })

      res.json({
        success: true,
        data: {
          items: data,
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(total / limit)
        },
        columns: columns.map(col => ({
          name: col.COLUMN_NAME,
          type: col.DATA_TYPE,
          comment: col.COLUMN_COMMENT
        })),
        message: '表数据获取成功'
      })
    } catch (error) {
      console.error('获取表数据失败:', error)
      res.status(500).json({
        success: false,
        message: '获取表数据失败',
        error: error.message
      })
    }
  }
)

/**
 * 更新表数据
 */
router.put('/data/:tableName/:id',
  authenticateToken,
  requireRole('admin'),
  [
    param('tableName')
      .isString()
      .matches(/^[a-zA-Z_][a-zA-Z0-9_]*$/)
      .withMessage('表名格式不正确'),
    param('id')
      .isInt({ min: 1 })
      .withMessage('ID必须是正整数'),
    body()
      .isObject()
      .withMessage('更新数据必须是对象')
      .custom((data) => {
        if (Object.keys(data).length === 0) {
          throw new Error('更新数据不能为空')
        }
        return true
      })
  ],
  validate,
  async (req, res) => {
    try {
      const { tableName, id } = req.params
      const updateData = req.body
      const { sequelize } = req.app.locals

      // 获取表的主键
      const primaryKeyResult = await sequelize.query(`
        SELECT COLUMN_NAME 
        FROM information_schema.COLUMNS 
        WHERE TABLE_SCHEMA = DATABASE() 
        AND TABLE_NAME = :tableName 
        AND COLUMN_KEY = 'PRI'
        LIMIT 1
      `, {
        type: QueryTypes.SELECT,
        replacements: { tableName }
      })

      const primaryKey = primaryKeyResult.length > 0 ? primaryKeyResult[0].COLUMN_NAME : 'id'

      // 移除不允许更新的字段
      delete updateData[primaryKey]
      delete updateData.createdAt

      // 添加更新时间
      updateData.updatedAt = new Date()

      // 构建更新语句
      const setClause = Object.keys(updateData)
        .map(key => `\`${key}\` = :${key}`)
        .join(', ')

      const result = await sequelize.query(`
        UPDATE \`${tableName}\`
        SET ${setClause}
        WHERE \`${primaryKey}\` = :id
      `, {
        type: QueryTypes.RAW,
        replacements: { ...updateData, id }
      })

      res.json({
        success: true,
        data: result,
        message: '数据更新成功'
      })
    } catch (error) {
      console.error('更新数据失败:', error)
      res.status(500).json({
        success: false,
        message: '数据更新失败',
        error: error.message
      })
    }
  }
)

/**
 * 删除表数据
 */
router.delete('/data/:tableName/:id',
  authenticateToken,
  requireRole('admin'),
  [
    param('tableName')
      .isString()
      .matches(/^[a-zA-Z_][a-zA-Z0-9_]*$/)
      .withMessage('表名格式不正确'),
    param('id')
      .isInt({ min: 1 })
      .withMessage('ID必须是正整数')
  ],
  validate,
  async (req, res) => {
    try {
      const { tableName, id } = req.params
      const { sequelize } = req.app.locals

      // 获取表的主键
      const primaryKeyResult = await sequelize.query(`
        SELECT COLUMN_NAME 
        FROM information_schema.COLUMNS 
        WHERE TABLE_SCHEMA = DATABASE() 
        AND TABLE_NAME = :tableName 
        AND COLUMN_KEY = 'PRI'
        LIMIT 1
      `, {
        type: QueryTypes.SELECT,
        replacements: { tableName }
      })

      const primaryKey = primaryKeyResult.length > 0 ? primaryKeyResult[0].COLUMN_NAME : 'id'

      // 执行删除（软删除，如果表有deletedAt字段）
      const columns = await sequelize.query(`
        SELECT COLUMN_NAME
        FROM information_schema.COLUMNS 
        WHERE TABLE_SCHEMA = DATABASE() 
        AND TABLE_NAME = :tableName
        AND COLUMN_NAME = 'deletedAt'
      `, {
        type: QueryTypes.SELECT,
        replacements: { tableName }
      })

      let result
      if (columns.length > 0) {
        // 软删除
        result = await sequelize.query(`
          UPDATE \`${tableName}\`
          SET deletedAt = NOW()
          WHERE \`${primaryKey}\` = :id
        `, {
          type: QueryTypes.RAW,
          replacements: { id }
        })
      } else {
        // 硬删除
        result = await sequelize.query(`
          DELETE FROM \`${tableName}\`
          WHERE \`${primaryKey}\` = :id
        `, {
          type: QueryTypes.RAW,
          replacements: { id }
        })
      }

      res.json({
        success: true,
        data: result,
        message: '数据删除成功'
      })
    } catch (error) {
      console.error('删除数据失败:', error)
      res.status(500).json({
        success: false,
        message: '数据删除失败',
        error: error.message
      })
    }
  }
)

/**
 * 获取数据库统计信息
 */
router.get('/stats',
  authenticateToken,
  requireRole('admin'),
  async (req, res) => {
    try {
      const { sequelize } = req.app.locals

      // 获取数据库大小
      const dbSizeResult = await sequelize.query(`
        SELECT 
          table_schema as databaseName,
          sum(data_length + index_length) / 1024 / 1024 as totalSizeMB,
          sum(data_length) / 1024 / 1024 as dataSizeMB,
          sum(index_length) / 1024 / 1024 as indexSizeMB
        FROM information_schema.TABLES 
        WHERE TABLE_SCHEMA = DATABASE()
        GROUP BY table_schema
      `, { type: QueryTypes.SELECT })

      // 获取各表统计信息
      const tableStats = await sequelize.query(`
        SELECT 
          TABLE_NAME as tableName,
          TABLE_ROWS as rowCount,
          sum(data_length + index_length) / 1024 / 1024 as totalSizeMB,
          sum(data_length) / 1024 / 1024 as dataSizeMB,
          sum(index_length) / 1024 / 1024 as indexSizeMB,
          CREATE_TIME as createTime,
          UPDATE_TIME as updateTime
        FROM information_schema.TABLES 
        WHERE TABLE_SCHEMA = DATABASE()
        GROUP BY TABLE_NAME
        ORDER BY totalSizeMB DESC
      `, { type: QueryTypes.SELECT })

      // 获取数据库连接信息
      const connectionInfo = await sequelize.query(`
        SHOW STATUS WHERE Variable_name IN ('Threads_connected', 'Threads_running', 'Max_used_connections')
      `, { type: QueryTypes.SELECT })

      res.json({
        success: true,
        data: {
          database: dbSizeResult[0],
          tables: tableStats,
          connections: connectionInfo.reduce((acc, item) => {
            acc[item.Variable_name] = item.Value
            return acc
          }, {})
        },
        message: '数据库统计信息获取成功'
      })
    } catch (error) {
      console.error('获取数据库统计信息失败:', error)
      res.status(500).json({
        success: false,
        message: '获取数据库统计信息失败',
        error: error.message
      })
    }
  }
)

/**
 * 数据库备份
 */
router.post('/backup',
  authenticateToken,
  requireRole('admin'),
  async (req, res) => {
    try {
      const { tables = [] } = req.body
      const { sequelize } = req.app.locals
      
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
      const backupName = `backup_${timestamp}`

      // 这里可以实现数据库备份逻辑
      // 由于权限限制，这里只返回备份信息
      const backupInfo = {
        name: backupName,
        timestamp: new Date(),
        tables: tables.length > 0 ? tables : 'all',
        status: 'simulated',
        message: '数据库备份功能需要服务器端配置'
      }

      res.json({
        success: true,
        data: backupInfo,
        message: '备份信息已生成（演示模式）'
      })
    } catch (error) {
      console.error('数据库备份失败:', error)
      res.status(500).json({
        success: false,
        message: '数据库备份失败',
        error: error.message
      })
    }
  }
)

module.exports = router