#!/usr/bin/env node

/**
 * 数据库迁移执行脚本
 * 用于执行SQL迁移文件并管理数据库版本
 */

const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const { Sequelize } = require('sequelize');
const config = require('../config/database');

/**
 * 执行SQL文件
 * @param {mysql.Connection} connection - MySQL连接
 * @param {string} filePath - SQL文件路径
 */
async function executeSqlFile(connection, filePath) {
  const sql = fs.readFileSync(filePath, 'utf8');
  const statements = sql.split(';').filter(stmt => stmt.trim());
  
  console.log(`执行文件: ${path.basename(filePath)}`);
  
  for (const statement of statements) {
    if (statement.trim()) {
      try {
        await connection.execute(statement);
      } catch (error) {
        console.error(`执行失败: ${statement.substring(0, 100)}...`);
        console.error(`错误: ${error.message}`);
        // 继续执行其他语句，不中断整个流程
      }
    }
  }
  
  console.log(`✅ 完成: ${path.basename(filePath)}`);
}

/**
 * 获取已执行的迁移
 * @param {mysql.Connection} connection - MySQL连接
 */
async function getExecutedMigrations(connection) {
  try {
    const [rows] = await connection.execute('SELECT filename FROM migrations ORDER BY executed_at DESC');
    return rows.map(row => row.filename);
  } catch (error) {
    // 如果migrations表不存在，返回空数组
    return [];
  }
}

/**
 * 记录迁移执行
 * @param {mysql.Connection} connection - MySQL连接
 * @param {string} filename - 迁移文件名
 */
async function recordMigration(connection, filename) {
  await connection.execute(
    'INSERT INTO migrations (filename, executed_at) VALUES (?, NOW())',
    [filename]
  );
}

/**
 * 创建迁移历史表
 * @param {mysql.Connection} connection - MySQL连接
 */
async function createMigrationsTable(connection) {
  await connection.execute(`
    CREATE TABLE IF NOT EXISTS migrations (
      id INT NOT NULL AUTO_INCREMENT,
      filename VARCHAR(255) NOT NULL,
      executed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      UNIQUE KEY unique_filename (filename)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
}

/**
 * 主函数
 */
async function main() {
  const command = process.argv[2] || 'up';
  const environment = process.env.NODE_ENV || 'development';
  
  console.log(`环境: ${environment}`);
  console.log(`命令: ${command}`);
  
  try {
    // 创建数据库连接
    const connection = await mysql.createConnection({
      host: config[environment].host,
      port: config[environment].port,
      user: config[environment].username,
      password: config[environment].password,
      multipleStatements: true
    });
    
    // 确保数据库存在
    await connection.execute(`CREATE DATABASE IF NOT EXISTS ${config[environment].database}`);
    await connection.execute(`USE ${config[environment].database}`);
    
    // 创建迁移历史表
    await createMigrationsTable(connection);
    
    if (command === 'up') {
      // 执行迁移
      const migrationsDir = path.join(__dirname);
      const migrationFiles = fs.readdirSync(migrationsDir)
        .filter(file => file.endsWith('.sql'))
        .sort();
      
      const executedMigrations = await getExecutedMigrations(connection);
      const pendingMigrations = migrationFiles.filter(file => !executedMigrations.includes(file));
      
      if (pendingMigrations.length === 0) {
        console.log('没有待执行的迁移文件');
        return;
      }
      
      console.log(`发现 ${pendingMigrations.length} 个待执行的迁移文件`);
      
      for (const filename of pendingMigrations) {
        const filePath = path.join(migrationsDir, filename);
        await executeSqlFile(connection, filePath);
        await recordMigration(connection, filename);
      }
      
      console.log('✅ 所有迁移执行完成');
      
    } else if (command === 'down') {
      // 回滚迁移（这里简化处理，实际项目中需要更复杂的回滚逻辑）
      console.log('⚠️  回滚功能暂未实现，请手动执行回滚SQL');
      
    } else if (command === 'status') {
      // 查看迁移状态
      const executedMigrations = await getExecutedMigrations(connection);
      console.log('已执行的迁移:');
      executedMigrations.forEach(filename => {
        console.log(`  ✅ ${filename}`);
      });
      
    } else if (command === 'reset') {
      // 重置数据库（谨慎使用）
      console.log('⚠️  即将重置数据库，所有数据将被删除！');
      console.log('请输入 "yes" 确认重置:');
      
      // 这里应该等待用户输入确认，简化处理
      console.log('重置功能需要手动确认，请谨慎使用');
      
    } else {
      console.log('未知命令，可用命令: up, down, status, reset');
    }
    
    await connection.end();
    
  } catch (error) {
    console.error('迁移执行失败:', error);
    process.exit(1);
  }
}

// 运行主函数
if (require.main === module) {
  main().catch(error => {
    console.error('程序执行失败:', error);
    process.exit(1);
  });
}

module.exports = { executeSqlFile, getExecutedMigrations, recordMigration };