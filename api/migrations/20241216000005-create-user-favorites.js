'use strict';

/** @typedef {import('sequelize').QueryInterface} QueryInterface */
/** @typedef {import('sequelize').DataTypes} DataTypes */

/**
 * 创建用户收藏表
 * @param {QueryInterface} queryInterface - Sequelize查询接口
 * @param {DataTypes} Sequelize - Sequelize数据类型
 * @returns {Promise<void>}
 */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('user_favorites', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        comment: '收藏ID，主键自增'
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
      itemType: {
        type: Sequelize.ENUM('food', 'knowledge'),
        allowNull: false,
        comment: '收藏项类型：食品、知识文章'
      },
      itemId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        comment: '收藏项ID'
      },
      notes: {
        type: Sequelize.TEXT,
        allowNull: true,
        defaultValue: null,
        comment: '收藏备注'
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

    // 创建唯一索引，防止重复收藏
    await queryInterface.addIndex('user_favorites', ['userId', 'itemType', 'itemId'], {
      name: 'idx_user_favorites_unique',
      unique: true
    });
    await queryInterface.addIndex('user_favorites', ['userId'], {
      name: 'idx_user_favorites_user_id'
    });
    await queryInterface.addIndex('user_favorites', ['itemType'], {
      name: 'idx_user_favorites_item_type'
    });
    await queryInterface.addIndex('user_favorites', ['itemId'], {
      name: 'idx_user_favorites_item_id'
    });
    await queryInterface.addIndex('user_favorites', ['createdAt'], {
      name: 'idx_user_favorites_created_at'
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('user_favorites');
  }
};