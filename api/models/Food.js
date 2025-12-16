import { DataTypes } from 'sequelize'

/**
 * 食品模型
 * 存储零食食品信息
 */
export const Food = (sequelize) => {
  const Food = sequelize.define('Food', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      comment: '食品ID'
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: {
        len: [1, 100],
        notEmpty: true
      },
      comment: '食品名称'
    },
    brand: {
      type: DataTypes.STRING(100),
      allowNull: true,
      comment: '品牌'
    },
    category: {
      type: DataTypes.STRING(50),
      allowNull: true,
      comment: '食品分类'
    },
    ingredients: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: '配料表'
    },
    nutrition: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: '营养成分'
    },
    allergens: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: [],
      comment: '过敏原'
    },
    additives: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: [],
      comment: '添加剂'
    },
    safetyLevel: {
      type: DataTypes.ENUM('safe', 'caution', 'avoid'),
      defaultValue: 'safe',
      comment: '安全等级'
    },
    riskFactors: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: [],
      comment: '风险因素'
    },
    barcode: {
      type: DataTypes.STRING(50),
      allowNull: true,
      unique: true,
      comment: '条形码'
    },
    image: {
      type: DataTypes.STRING(255),
      allowNull: true,
      comment: '食品图片URL'
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: '食品描述'
    },
    manufacturer: {
      type: DataTypes.STRING(100),
      allowNull: true,
      comment: '生产商'
    },
    country: {
      type: DataTypes.STRING(50),
      allowNull: true,
      comment: '生产国家'
    },
    isVerified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      comment: '是否已验证'
    },
    viewCount: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      comment: '查看次数'
    },
    metadata: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: '附加元数据'
    }
  }, {
    tableName: 'foods',
    comment: '食品信息表',
    indexes: [
      {
        fields: ['name']
      },
      {
        fields: ['brand']
      },
      {
        fields: ['category']
      },
      {
        fields: ['barcode']
      },
      {
        fields: ['safetyLevel']
      }
    ]
  })

  return Food
}