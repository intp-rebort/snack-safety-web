/**
 * 聊天记录表创建迁移
 * 存储用户与AI的对话记录
 */

'use strict'

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('chat_messages', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        comment: '聊天记录ID'
      },
      userId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        comment: '用户ID',
        references: {
          model: 'users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      message: {
        type: Sequelize.TEXT,
        allowNull: false,
        comment: '消息内容'
      },
      isUser: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        comment: '是否用户消息'
      },
      sessionId: {
        type: Sequelize.STRING(100),
        allowNull: false,
        comment: '会话ID'
      },
      intent: {
        type: Sequelize.STRING(50),
        allowNull: true,
        comment: '用户意图分类'
      },
      sentiment: {
        type: Sequelize.ENUM('positive', 'negative', 'neutral'),
        allowNull: true,
        comment: '情感倾向'
      },
      responseTime: {
        type: Sequelize.INTEGER,
        allowNull: true,
        comment: '响应时间（毫秒）'
      },
      metadata: {
        type: Sequelize.JSON,
        allowNull: true,
        comment: '附加元数据'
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
    await queryInterface.addIndex('chat_messages', ['userId'], {
      name: 'chat_messages_userId_index'
    })
    await queryInterface.addIndex('chat_messages', ['sessionId'], {
      name: 'chat_messages_sessionId_index'
    })
    await queryInterface.addIndex('chat_messages', ['createdAt'], {
      name: 'chat_messages_createdAt_index'
    })
    await queryInterface.addIndex('chat_messages', ['intent'], {
      name: 'chat_messages_intent_index'
    })
    await queryInterface.addIndex('chat_messages', ['sentiment'], {
      name: 'chat_messages_sentiment_index'
    })
  },

  down: async (queryInterface) => {
    await queryInterface.dropTable('chat_messages')
  }
}