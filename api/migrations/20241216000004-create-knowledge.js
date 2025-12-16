/**
 * 知识库表创建迁移
 * 存储零食安全相关的知识文章
 */

'use strict'

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('knowledge', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        comment: '知识ID'
      },
      title: {
        type: Sequelize.STRING(200),
        allowNull: false,
        comment: '文章标题'
      },
      summary: {
        type: Sequelize.TEXT,
        allowNull: true,
        comment: '文章摘要'
      },
      content: {
        type: Sequelize.TEXT,
        allowNull: false,
        comment: '文章内容'
      },
      category: {
        type: Sequelize.STRING(50),
        allowNull: false,
        comment: '分类'
      },
      tags: {
        type: Sequelize.JSON,
        allowNull: true,
        defaultValue: [],
        comment: '标签'
      },
      author: {
        type: Sequelize.STRING(100),
        allowNull: true,
        comment: '作者'
      },
      source: {
        type: Sequelize.STRING(255),
        allowNull: true,
        comment: '来源'
      },
      image: {
        type: Sequelize.STRING(255),
        allowNull: true,
        comment: '封面图片URL'
      },
      readTime: {
        type: Sequelize.INTEGER,
        allowNull: true,
        comment: '预计阅读时间（分钟）'
      },
      viewCount: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
        comment: '阅读次数'
      },
      likeCount: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
        comment: '点赞次数'
      },
      isPublished: {
        type: Sequelize.BOOLEAN,
        defaultValue: true,
        comment: '是否发布'
      },
      publishedAt: {
        type: Sequelize.DATE,
        allowNull: true,
        comment: '发布时间'
      },
      priority: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
        comment: '优先级（用于排序）'
      },
      status: {
        type: Sequelize.ENUM('draft', 'published', 'archived'),
        defaultValue: 'draft',
        comment: '文章状态'
      },
      metadata: {
        type: Sequelize.JSON,
        allowNull: true,
        comment: '附加元数据'
      },
      createdBy: {
        type: Sequelize.INTEGER,
        allowNull: true,
        comment: '创建者ID',
        references: {
          model: 'users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      updatedBy: {
        type: Sequelize.INTEGER,
        allowNull: true,
        comment: '更新者ID',
        references: {
          model: 'users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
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
    await queryInterface.addIndex('knowledge', ['category'], {
      name: 'knowledge_category_index'
    })
    await queryInterface.addIndex('knowledge', ['isPublished'], {
      name: 'knowledge_isPublished_index'
    })
    await queryInterface.addIndex('knowledge', ['publishedAt'], {
      name: 'knowledge_publishedAt_index'
    })
    await queryInterface.addIndex('knowledge', ['priority'], {
      name: 'knowledge_priority_index'
    })
    await queryInterface.addIndex('knowledge', ['viewCount'], {
      name: 'knowledge_viewCount_index'
    })
    await queryInterface.addIndex('knowledge', ['status'], {
      name: 'knowledge_status_index'
    })
    await queryInterface.addIndex('knowledge', ['createdBy'], {
      name: 'knowledge_createdBy_index'
    })
  },

  down: async (queryInterface) => {
    await queryInterface.dropTable('knowledge')
  }
}