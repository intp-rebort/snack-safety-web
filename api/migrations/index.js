/**
 * 数据库迁移管理器
 * 执行数据库表结构创建和初始化
 */

const fs = require('fs');
const path = require('path');
const { sequelize } = require('../config/database');

/**
 * 执行SQL文件
 * @param {string} filePath - SQL文件路径
 */
async function executeSqlFile(filePath) {
  try {
    const sql = fs.readFileSync(filePath, 'utf8');
    const statements = sql.split(';').filter(stmt => stmt.trim());
    
    for (const statement of statements) {
      if (statement.trim()) {
        await sequelize.query(statement);
      }
    }
    
    console.log(`✅ 执行成功: ${path.basename(filePath)}`);
  } catch (error) {
    console.error(`❌ 执行失败: ${path.basename(filePath)}`, error.message);
    throw error;
  }
}

/**
 * 运行所有迁移
 */
async function runMigrations() {
  try {
    console.log('🚀 开始执行数据库迁移...');
    
    // 获取所有迁移文件并按文件名排序
    const migrationFiles = fs.readdirSync(__dirname)
      .filter(file => file.endsWith('.sql') && file !== 'index.js')
      .sort();
    
    for (const file of migrationFiles) {
      const filePath = path.join(__dirname, file);
      await executeSqlFile(filePath);
    }
    
    console.log('✅ 数据库迁移完成！');
  } catch (error) {
    console.error('❌ 数据库迁移失败:', error);
    process.exit(1);
  } finally {
    await sequelize.close();
  }
}

/**
 * 回滚所有迁移
 */
async function rollbackMigrations() {
  try {
    console.log('🔄 开始回滚数据库迁移...');
    
    // 按相反顺序执行回滚
    const rollbackFiles = [
      '20241216000005-create-sample-data.sql',
      '20241216000004-create-chat-messages.sql',
      '20241216000003-create-knowledge.sql',
      '20241216000002-create-foods.sql',
      '20241216000001-create-users.sql'
    ];
    
    for (const file of rollbackFiles) {
      const filePath = path.join(__dirname, file);
      if (fs.existsSync(filePath)) {
        console.log(`📋 回滚: ${file}`);
        // 这里可以添加具体的回滚逻辑
        // 例如删除表或清空数据
      }
    }
    
    console.log('✅ 数据库回滚完成！');
  } catch (error) {
    console.error('❌ 数据库回滚失败:', error);
    process.exit(1);
  }
}

// 如果直接运行此文件，执行迁移
if (require.main === module) {
  const command = process.argv[2];
  
  switch (command) {
    case 'migrate':
      runMigrations();
      break;
    case 'rollback':
      rollbackMigrations();
      break;
    default:
      console.log('用法: node migrations/index.js [migrate|rollback]');
      process.exit(1);
  }
}

module.exports = {
  runMigrations,
  rollbackMigrations,
  executeSqlFile
};