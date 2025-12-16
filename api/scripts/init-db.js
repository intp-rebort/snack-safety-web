/**
 * 数据库初始化脚本
 * 用于创建数据库、表结构和初始数据
 */

const mysql = require('mysql2/promise');
const { sequelize, initializeDatabase } = require('../config/database');

/**
 * 创建数据库（如果不存在）
 */
async function createDatabase() {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || 'password'
    });

    const databaseName = process.env.DB_NAME || 'snack_safety_db';
    
    await connection.execute(`CREATE DATABASE IF NOT EXISTS \`${databaseName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    console.log(`数据库 ${databaseName} 创建成功或已存在`);
    
    await connection.end();
    return true;
  } catch (error) {
    console.error('创建数据库失败:', error);
    return false;
  }
}

/**
 * 删除数据库
 */
async function dropDatabase() {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || 'password'
    });

    const databaseName = process.env.DB_NAME || 'snack_safety_db';
    
    await connection.execute(`DROP DATABASE IF EXISTS \`${databaseName}\``);
    console.log(`数据库 ${databaseName} 删除成功`);
    
    await connection.end();
    return true;
  } catch (error) {
    console.error('删除数据库失败:', error);
    return false;
  }
}

/**
 * 显示帮助信息
 */
function showHelp() {
  console.log(`
使用方法：
  node scripts/init-db.js [命令] [选项]

命令：
  create          创建数据库和表结构
  init            初始化数据库（创建+初始数据）
  reset           重置数据库（删除后重新创建）
  drop            删除数据库
  help            显示帮助信息

选项：
  --force         强制操作（不提示确认）
  --env [环境]    指定环境（development/test/production）

示例：
  node scripts/init-db.js create
  node scripts/init-db.js init --force
  node scripts/init-db.js reset --env production
`);
}

/**
 * 主函数
 */
async function main() {
  const args = process.argv.slice(2);
  
  if (args.length === 0 || args[0] === 'help') {
    showHelp();
    return;
  }
  
  const command = args[0];
  const options = {
    force: args.includes('--force'),
    env: args[args.indexOf('--env') + 1] || 'development'
  };
  
  // 设置环境变量
  process.env.NODE_ENV = options.env;
  
  console.log(`环境: ${options.env}`);
  console.log(`命令: ${command}`);
  
  try {
    switch (command) {
      case 'create':
        console.log('开始创建数据库...');
        const createResult = await createDatabase();
        if (createResult) {
          console.log('数据库创建成功，开始同步表结构...');
          await sequelize.sync();
          console.log('表结构同步成功！');
        }
        break;
        
      case 'init':
        console.log('开始初始化数据库...');
        const initCreateResult = await createDatabase();
        if (initCreateResult) {
          console.log('数据库创建成功，开始初始化数据...');
          const initResult = await initializeDatabase();
          if (initResult) {
            console.log('数据库初始化成功！');
          } else {
            console.log('数据库初始化失败！');
            process.exit(1);
          }
        }
        break;
        
      case 'reset':
        if (!options.force) {
          console.log('警告：此操作将删除所有数据！');
          console.log('使用 --force 选项跳过确认');
          process.exit(1);
        }
        
        console.log('开始重置数据库...');
        const dropResult = await dropDatabase();
        if (dropResult) {
          console.log('数据库删除成功，开始重新创建...');
          const resetCreateResult = await createDatabase();
          if (resetCreateResult) {
            console.log('数据库创建成功，开始初始化数据...');
            const resetInitResult = await initializeDatabase();
            if (resetInitResult) {
              console.log('数据库重置成功！');
            } else {
              console.log('数据库初始化失败！');
              process.exit(1);
            }
          }
        }
        break;
        
      case 'drop':
        if (!options.force) {
          console.log('警告：此操作将删除整个数据库！');
          console.log('使用 --force 选项跳过确认');
          process.exit(1);
        }
        
        console.log('开始删除数据库...');
        const dropOnlyResult = await dropDatabase();
        if (dropOnlyResult) {
          console.log('数据库删除成功！');
        }
        break;
        
      default:
        console.log(`未知命令: ${command}`);
        showHelp();
        process.exit(1);
    }
  } catch (error) {
    console.error('执行命令失败:', error);
    process.exit(1);
  } finally {
    // 关闭数据库连接
    if (sequelize) {
      await sequelize.close();
    }
    process.exit(0);
  }
}

// 运行主函数
if (require.main === module) {
  main().catch(error => {
    console.error('程序执行失败:', error);
    process.exit(1);
  });
}

module.exports = {
  createDatabase,
  dropDatabase,
  showHelp
};