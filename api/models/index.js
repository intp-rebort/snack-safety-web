import { Sequelize } from 'sequelize'
import { User } from './User.js'
import { ChatMessage } from './ChatMessage.js'
import { Food } from './Food.js'
import { Knowledge } from './Knowledge.js'

// 创建Sequelize实例
const sequelize = new Sequelize(
  process.env.DB_NAME || 'snack_safety',
  process.env.DB_USER || 'root',
  process.env.DB_PASSWORD || '',
  {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    dialect: 'mysql',
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000
    },
    define: {
      timestamps: true,
      underscored: true,
      charset: 'utf8mb4',
      collate: 'utf8mb4_unicode_ci'
    }
  }
)

// 定义模型
const models = {
  User: User(sequelize),
  ChatMessage: ChatMessage(sequelize),
  Food: Food(sequelize),
  Knowledge: Knowledge(sequelize)
}

// 定义模型关联关系
Object.keys(models).forEach(modelName => {
  if (models[modelName].associate) {
    models[modelName].associate(models)
  }
})

// 导出模型和数据库实例
export { sequelize }
export default models
