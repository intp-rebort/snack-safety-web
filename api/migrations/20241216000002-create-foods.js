/**
 * 食品表创建迁移
 * 存储零食食品信息，包含营养成分和安全等级
 */

'use strict'

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('foods', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        comment: '食品ID'
      },
      name: {
        type: Sequelize.STRING(100),
        allowNull: false,
        comment: '食品名称'
      },
      brand: {
        type: Sequelize.STRING(100),
        allowNull: true,
        comment: '品牌'
      },
      category: {
        type: Sequelize.STRING(50),
        allowNull: true,
        comment: '食品分类'
      },
      ingredients: {
        type: Sequelize.TEXT,
        allowNull: true,
        comment: '配料表'
      },
      nutrition: {
        type: Sequelize.JSON,
        allowNull: true,
        comment: '营养成分'
      },
      allergens: {
        type: Sequelize.JSON,
        allowNull: true,
        defaultValue: [],
        comment: '过敏原'
      },
      additives: {
        type: Sequelize.JSON,
        allowNull: true,
        defaultValue: [],
        comment: '添加剂'
      },
      safetyLevel: {
        type: Sequelize.ENUM('safe', 'caution', 'avoid'),
        defaultValue: 'safe',
        comment: '安全等级'
      },
      safetyRating: {
        type: Sequelize.INTEGER,
        allowNull: true,
        validate: {
          min: 1,
          max: 5
        },
        comment: '安全评分（1-5分）'
      },
      riskFactors: {
        type: Sequelize.JSON,
        allowNull: true,
        defaultValue: [],
        comment: '风险因素'
      },
      barcode: {
        type: Sequelize.STRING(50),
        allowNull: true,
        unique: true,
        comment: '条形码'
      },
      image: {
        type: Sequelize.STRING(255),
        allowNull: true,
        comment: '食品图片URL'
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true,
        comment: '食品描述'
      },
      manufacturer: {
        type: Sequelize.STRING(100),
        allowNull: true,
        comment: '生产商'
      },
      country: {
        type: Sequelize.STRING(50),
        allowNull: true,
        comment: '生产国家'
      },
      productionDate: {
        type: Sequelize.DATE,
        allowNull: true,
        comment: '生产日期'
      },
      expirationDate: {
        type: Sequelize.DATE,
        allowNull: true,
        comment: '过期日期'
      },
      storageConditions: {
        type: Sequelize.STRING(100),
        allowNull: true,
        comment: '储存条件'
      },
      isVerified: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
        comment: '是否已验证'
      },
      verifiedBy: {
        type: Sequelize.INTEGER,
        allowNull: true,
        comment: '验证者ID'
      },
      verifiedAt: {
        type: Sequelize.DATE,
        allowNull: true,
        comment: '验证时间'
      },
      viewCount: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
        comment: '查看次数'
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
    await queryInterface.addIndex('foods', ['name'], {
      name: 'foods_name_index'
    })
    await queryInterface.addIndex('foods', ['brand'], {
      name: 'foods_brand_index'
    })
    await queryInterface.addIndex('foods', ['category'], {
      name: 'foods_category_index'
    })
    await queryInterface.addIndex('foods', ['barcode'], {
      unique: true,
      name: 'foods_barcode_unique'
    })
    await queryInterface.addIndex('foods', ['safetyLevel'], {
      name: 'foods_safetyLevel_index'
    })
    await queryInterface.addIndex('foods', ['safetyRating'], {
      name: 'foods_safetyRating_index'
    })
    await queryInterface.addIndex('foods', ['isVerified'], {
      name: 'foods_isVerified_index'
    })
  },

  down: async (queryInterface) => {
    await queryInterface.dropTable('foods')
  }
}