import { DataTypes } from 'sequelize'
import bcrypt from 'bcryptjs'

/**
 * 用户模型
 * 包含用户基本信息和密码管理
 */
export const User = (sequelize) => {
  const User = sequelize.define('User', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      comment: '用户ID'
    },
    username: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
      validate: {
        len: [3, 50],
        notEmpty: true
      },
      comment: '用户名'
    },
    email: {
      type: DataTypes.STRING(100),
      allowNull: true,
      unique: true,
      validate: {
        isEmail: true
      },
      comment: '邮箱地址'
    },
    password: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: {
        len: [6, 255],
        notEmpty: true
      },
      comment: '密码哈希'
    },
    nickname: {
      type: DataTypes.STRING(50),
      allowNull: true,
      comment: '昵称'
    },
    avatar: {
      type: DataTypes.STRING(255),
      allowNull: true,
      comment: '头像URL'
    },
    age: {
      type: DataTypes.INTEGER,
      allowNull: true,
      validate: {
        min: 0,
        max: 150
      },
      comment: '年龄'
    },
    gender: {
      type: DataTypes.ENUM('male', 'female', 'other'),
      allowNull: true,
      comment: '性别'
    },
    allergies: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: [],
      comment: '过敏源列表'
    },
    conditions: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: [],
      comment: '健康状况'
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      comment: '是否激活'
    },
    lastLoginAt: {
      type: DataTypes.DATE,
      allowNull: true,
      comment: '最后登录时间'
    }
  }, {
    tableName: 'users',
    comment: '用户表',
    indexes: [
      {
        unique: true,
        fields: ['username']
      },
      {
        unique: true,
        fields: ['email']
      }
    ],
    hooks: {
      /**
       * 保存前自动加密密码
       */
      beforeSave: async (user) => {
        if (user.changed('password')) {
          const salt = await bcrypt.genSalt(10)
          user.password = await bcrypt.hash(user.password, salt)
        }
      }
    }
  })

  /**
   * 验证密码
   * @param {string} password - 明文密码
   * @returns {Promise<boolean>} 是否匹配
   */
  User.prototype.validatePassword = async function(password) {
    return bcrypt.compare(password, this.password)
  }

  /**
   * 获取公开信息（不包含敏感信息）
   * @returns {Object} 用户公开信息
   */
  User.prototype.toPublicJSON = function() {
    const { id, username, nickname, avatar, age, gender, allergies, conditions, createdAt, updatedAt } = this
    return {
      id,
      username,
      nickname,
      avatar,
      age,
      gender,
      allergies,
      conditions,
      createdAt,
      updatedAt
    }
  }

  /**
   * 定义模型关联关系
   */
  User.associate = (models) => {
    // 用户与聊天记录的一对多关系
    User.hasMany(models.ChatMessage, {
      foreignKey: 'userId',
      as: 'chatMessages'
    })
  }

  return User
}