#!/usr/bin/env node

'use strict';

const path = require('path');
const fs = require('fs').promises;
const { execSync } = require('child_process');

/**
 * 数据库迁移执行器
 * 用于执行所有数据库迁移文件
 */
class MigrationRunner {
  constructor() {
    this.migrationsDir = path.join(__dirname, '..', 'migrations');
    this.sequelizeCli = path.join(__dirname, '..', 'node_modules', '.bin', 'sequelize-cli');
  }

  /**
   * 检查sequelize-cli是否可用
   */
  async checkSequelizeCli() {
    try {
      execSync(`${this.sequelizeCli} --version`, { stdio: 'ignore' });
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * 获取所有迁移文件
   */
  async getMigrationFiles() {
    try {
      const files = await fs.readdir(this.migrationsDir);
      return files
        .filter(file => file.endsWith('.js'))
        .sort()
        .map(file => path.join(this.migrationsDir, file));
    } catch (error) {
      console.error('读取迁移文件失败:', error.message);
      return [];
    }
  }

  /**
   * 执行迁移
   */
  async runMigrations() {
    console.log('🚀 开始执行数据库迁移...\n');

    try {
      // 检查sequelize-cli
      if (!await this.checkSequelizeCli()) {
        console.error('❌ sequelize-cli 未安装，请先运行: npm install sequelize-cli');
        process.exit(1);
      }

      // 获取迁移文件
      const migrationFiles = await this.getMigrationFiles();
      
      if (migrationFiles.length === 0) {
        console.log('📋 没有找到迁移文件');
        return;
      }

      console.log(`📁 找到 ${migrationFiles.length} 个迁移文件:`);
      migrationFiles.forEach(file => {
        console.log(`   - ${path.basename(file)}`);
      });
      console.log();

      // 执行迁移
      console.log('⏳ 正在执行迁移...');
      
      try {
        const output = execSync(`${this.sequelizeCli} db:migrate`, {
          cwd: path.join(__dirname, '..'),
          encoding: 'utf8',
          stdio: 'pipe'
        });
        
        console.log('✅ 迁移执行成功!');
        if (output) {
          console.log(output);
        }
      } catch (error) {
        console.error('❌ 迁移执行失败:', error.message);
        if (error.stdout) {
          console.log('标准输出:', error.stdout);
        }
        if (error.stderr) {
          console.error('错误输出:', error.stderr);
        }
        process.exit(1);
      }

    } catch (error) {
      console.error('❌ 执行迁移时发生错误:', error.message);
      process.exit(1);
    }
  }

  /**
   * 撤销所有迁移
   */
  async undoAllMigrations() {
    console.log('🔄 开始撤销所有数据库迁移...\n');

    try {
      // 检查sequelize-cli
      if (!await this.checkSequelizeCli()) {
        console.error('❌ sequelize-cli 未安装，请先运行: npm install sequelize-cli');
        process.exit(1);
      }

      // 撤销所有迁移
      console.log('⏳ 正在撤销迁移...');
      
      try {
        const output = execSync(`${this.sequelizeCli} db:migrate:undo:all`, {
          cwd: path.join(__dirname, '..'),
          encoding: 'utf8',
          stdio: 'pipe'
        });
        
        console.log('✅ 迁移撤销成功!');
        if (output) {
          console.log(output);
        }
      } catch (error) {
        console.error('❌ 迁移撤销失败:', error.message);
        if (error.stdout) {
          console.log('标准输出:', error.stdout);
        }
        if (error.stderr) {
          console.error('错误输出:', error.stderr);
        }
        process.exit(1);
      }

    } catch (error) {
      console.error('❌ 撤销迁移时发生错误:', error.message);
      process.exit(1);
    }
  }

  /**
   * 显示迁移状态
   */
  async showMigrationStatus() {
    console.log('📊 数据库迁移状态:\n');

    try {
      // 检查sequelize-cli
      if (!await this.checkSequelizeCli()) {
        console.error('❌ sequelize-cli 未安装，请先运行: npm install sequelize-cli');
        process.exit(1);
      }

      // 显示迁移状态
      try {
        const output = execSync(`${this.sequelizeCli} db:migrate:status`, {
          cwd: path.join(__dirname, '..'),
          encoding: 'utf8',
          stdio: 'pipe'
        });
        
        console.log(output);
      } catch (error) {
        console.error('❌ 获取迁移状态失败:', error.message);
        if (error.stdout) {
          console.log('标准输出:', error.stdout);
        }
        if (error.stderr) {
          console.error('错误输出:', error.stderr);
        }
      }

    } catch (error) {
      console.error('❌ 获取迁移状态时发生错误:', error.message);
    }
  }
}

/**
 * 主函数
 */
async function main() {
  const runner = new MigrationRunner();
  const command = process.argv[2];

  switch (command) {
    case 'up':
    case 'run':
    case undefined:
      await runner.runMigrations();
      break;
    
    case 'down':
    case 'undo':
      await runner.undoAllMigrations();
      break;
    
    case 'status':
      await runner.showMigrationStatus();
      break;
    
    default:
      console.log('用法: node run-migrations.js [command]');
      console.log('命令:');
      console.log('  up, run      - 执行所有迁移（默认）');
      console.log('  down, undo   - 撤销所有迁移');
      console.log('  status       - 显示迁移状态');
      process.exit(1);
  }
}

// 如果直接运行此脚本
if (require.main === module) {
  main().catch(error => {
    console.error('❌ 脚本执行失败:', error.message);
    process.exit(1);
  });
}

module.exports = MigrationRunner;