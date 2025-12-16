import { DataTypes } from 'sequelize'

/**
 * 聊天记录模型
 * 存储用户与AI的对话记录
 */
export const ChatMessage = (sequelize) => {
  const ChatMessage = sequelize.define('ChatMessage', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      comment: '聊天记录ID'
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      comment: '用户ID'
    },
    message: {
      type: DataTypes.TEXT,
      allowNull: false,
      comment: '消息内容'
    },
    isUser: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      comment: '是否用户消息'
    },
    sessionId: {
      type: DataTypes.STRING(100),
      allowNull: false,
      comment: '会话ID'
    },
    intent: {
      type: DataTypes.STRING(50),
      allowNull: true,
      comment: '用户意图分类'
    },
    sentiment: {
      type: DataTypes.ENUM('positive', 'negative', 'neutral'),
      allowNull: true,
      comment: '情感倾向'
    },
    responseTime: {
      type: DataTypes.INTEGER,
      allowNull: true,
      comment: '响应时间（毫秒）'
    },
    metadata: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: '附加元数据'
    }
  }, {
    tableName: 'chat_messages',
    comment: '聊天记录表',
    indexes: [
      {
        fields: ['userId']
      },
      {
        fields: ['sessionId']
      },
      {
        fields: ['createdAt']
      }
    ]
  })

  /**
   * 定义模型关联关系
   */
  ChatMessage.associate = (models) => {
    // 聊天记录与用户的多对一关系
    ChatMessage.belongsTo(models.User, {
      foreignKey: 'userId',
      as: 'user'
    })
  }

  return ChatMessage
}