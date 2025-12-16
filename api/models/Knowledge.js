import { DataTypes } from 'sequelize'

/**
 * 知识库模型
 * 存储零食安全相关的知识文章
 */
export const Knowledge = (sequelize) => {
  const Knowledge = sequelize.define('Knowledge', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      comment: '知识ID'
    },
    title: {
      type: DataTypes.STRING(200),
      allowNull: false,
      validate: {
        len: [1, 200],
        notEmpty: true
      },
      comment: '文章标题'
    },
    summary: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: '文章摘要'
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        notEmpty: true
      },
      comment: '文章内容'
    },
    category: {
      type: DataTypes.STRING(50),
      allowNull: false,
      validate: {
        notEmpty: true
      },
      comment: '分类'
    },
    tags: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: [],
      comment: '标签'
    },
    author: {
      type: DataTypes.STRING(100),
      allowNull: true,
      comment: '作者'
    },
    source: {
      type: DataTypes.STRING(255),
      allowNull: true,
      comment: '来源'
    },
    image: {
      type: DataTypes.STRING(255),
      allowNull: true,
      comment: '封面图片URL'
    },
    readTime: {
      type: DataTypes.INTEGER,
      allowNull: true,
      comment: '预计阅读时间（分钟）'
    },
    viewCount: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      comment: '阅读次数'
    },
    likeCount: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      comment: '点赞次数'
    },
    isPublished: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      comment: '是否发布'
    },
    publishedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      comment: '发布时间'
    },
    priority: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      comment: '优先级（用于排序）'
    },
    metadata: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: '附加元数据'
    }
  }, {
    tableName: 'knowledge',
    comment: '知识库表',
    indexes: [
      {
        fields: ['category']
      },
      {
        fields: ['isPublished']
      },
      {
        fields: ['publishedAt']
      },
      {
        fields: ['priority']
      },
      {
        fields: ['viewCount']
      }
    ],
    hooks: {
      /**
       * 发布前设置发布时间
       */
      beforeSave: (knowledge) => {
        if (knowledge.isPublished && !knowledge.publishedAt) {
          knowledge.publishedAt = new Date()
        }
      }
    }
  })

  return Knowledge
}