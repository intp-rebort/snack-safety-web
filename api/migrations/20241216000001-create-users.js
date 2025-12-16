/**
 * 用户表创建迁移
 * 创建用户表结构，包含基本信息和认证相关字段
 */

'use strict'

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('users', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        comment: '用户ID'
      },
      username: {
        type: Sequelize.STRING(50),
        allowNull: false,
        unique: true,
        comment: '用户名'
      },
      email: {
        type: Sequelize.STRING(100),
        allowNull: true,
        unique: true,
        comment: '邮箱地址'
      },
      password: {
        type: Sequelize.STRING(255),
        allowNull: false,
        comment: '密码哈希'
      },
      nickname: {
        type: Sequelize.STRING(50),
        allowNull: true,
        comment: '昵称'
      },
      avatar: {
        type: Sequelize.STRING(255),
        allowNull: true,
        comment: '头像URL'
      },
      age: {
        type: Sequelize.INTEGER,
        allowNull: true,
        comment: '年龄'
      },
      gender: {
        type: Sequelize.ENUM('male', 'female', 'other'),
        allowNull: true,
        comment: '性别'
      },
      allergies: {
        type: Sequelize.JSON,
        allowNull: true,
        defaultValue: [],
        comment: '过敏源列表'
      },
      conditions: {
        type: Sequelize.JSON,
        allowNull: true,
        defaultValue: [],
        comment: '健康状况'
      },
      role: {
        type: Sequelize.ENUM('user', 'admin', 'moderator'),
        defaultValue: 'user',
        comment: '用户角色'
      },
      isActive: {
        type: Sequelize.BOOLEAN,
        defaultValue: true,
        comment: '是否激活'
      },
      lastLoginAt: {
        type: Sequelize.DATE,
        allowNull: true,
        comment: '最后登录时间'
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP')
      },
      deletedAt: {
        type: Sequelize.DATE,
        allowNull: true,
        comment: '软删除时间'
      }
    })

    // 创建索引
    await queryInterface.addIndex('users', ['username'], {
      unique: true,
      name: 'users_username_unique'
    })
    await queryInterface.addIndex('users', ['email'], {
      unique: true,
      name: 'users_email_unique'
    })
    await queryInterface.addIndex('users', ['role'], {
      name: 'users_role_index'
    })
    await queryInterface.addIndex('users', ['isActive'], {
      name: 'users_isActive_index'
    })
  },

  down: async (queryInterface) => {
    await queryInterface.dropTable('users')
  }
}