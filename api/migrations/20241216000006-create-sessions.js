'use strict';

/** @typedef {import('sequelize').QueryInterface} QueryInterface */
/** @typedef {import('sequelize').DataTypes} DataTypes */

/**
 * 创建用户会话表
 * @param {QueryInterface} queryInterface - Sequelize查询接口
 * @param {DataTypes} Sequelize - Sequelize数据类型
 * @returns {Promise<void>}
 */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('sessions', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        comment: '会话ID，主键自增'
      },
      userId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
        comment: '用户ID，外键关联users表'
      },
      sessionToken: {
        type: Sequelize.STRING(255),
        allowNull: false,
        unique: true,
        comment: '会话令牌'
      },
      refreshToken: {
        type: Sequelize.STRING(255),
        allowNull: false,
        unique: true,
        comment: '刷新令牌'
      },
      deviceInfo: {
        type: Sequelize.TEXT,
        allowNull: true,
        defaultValue: null,
        comment: '设备信息，JSON格式存储'
      },
      ipAddress: {
        type: Sequelize.STRING(45),
        allowNull: true,
        defaultValue: null,
        comment: 'IP地址'
      },
      userAgent: {
        type: Sequelize.TEXT,
        allowNull: true,
        defaultValue: null,
        comment: '用户代理字符串'
      },
      expiresAt: {
        type: Sequelize.DATE,
        allowNull: false,
        comment: '会话过期时间'
      },
      refreshExpiresAt: {
        type: Sequelize.DATE,
        allowNull: false,
        comment: '刷新令牌过期时间'
      },
      lastActivityAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
        comment: '最后活动时间'
      },
      isActive: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
        comment: '是否活跃'
      },
      isRevoked: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
        comment: '是否已撤销'
      },
      revokedAt: {
        type: Sequelize.DATE,
        allowNull: true,
        defaultValue: null,
        comment: '撤销时间'
      },
      revokedBy: {
        type: Sequelize.INTEGER,
        allowNull: true,
        defaultValue: null,
        references: {
          model: 'users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
        comment: '撤销者ID'
      },
      revokeReason: {
        type: Sequelize.TEXT,
        allowNull: true,
        defaultValue: null,
        comment: '撤销原因'
      },
      location: {
        type: Sequelize.STRING(100),
        allowNull: true,
        defaultValue: null,
        comment: '地理位置'
      },
      country: {
        type: Sequelize.STRING(50),
        allowNull: true,
        defaultValue: null,
        comment: '国家'
      },
      city: {
        type: Sequelize.STRING(50),
        allowNull: true,
        defaultValue: null,
        comment: '城市'
      },
      loginAttempts: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
        comment: '登录尝试次数'
      },
      failedAttempts: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
        comment: '失败尝试次数'
      },
      metadata: {
        type: Sequelize.TEXT,
        allowNull: true,
        defaultValue: null,
        comment: '元数据，JSON格式存储'
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
        comment: '创建时间'
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'),
        comment: '更新时间'
      }
    });

    // 创建索引
    await queryInterface.addIndex('sessions', ['sessionToken'], {
      name: 'idx_sessions_session_token',
      unique: true
    });
    await queryInterface.addIndex('sessions', ['refreshToken'], {
      name: 'idx_sessions_refresh_token',
      unique: true
    });
    await queryInterface.addIndex('sessions', ['userId'], {
      name: 'idx_sessions_user_id'
    });
    await queryInterface.addIndex('sessions', ['isActive'], {
      name: 'idx_sessions_is_active'
    });
    await queryInterface.addIndex('sessions', ['isRevoked'], {
      name: 'idx_sessions_is_revoked'
    });
    await queryInterface.addIndex('sessions', ['expiresAt'], {
      name: 'idx_sessions_expires_at'
    });
    await queryInterface.addIndex('sessions', ['createdAt'], {
      name: 'idx_sessions_created_at'
    });
    await queryInterface.addIndex('sessions', ['userId', 'isActive'], {
      name: 'idx_sessions_user_active'
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('sessions');
  }
};