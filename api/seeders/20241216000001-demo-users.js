/**
 * 用户种子数据
 * 创建初始用户数据，包括管理员和普通用户
 */

'use strict'

const bcrypt = require('bcryptjs')

module.exports = {
  up: async (queryInterface) => {
    const salt = await bcrypt.genSalt(10)
    const hashedPassword = await bcrypt.hash('123456', salt)
    
    return queryInterface.bulkInsert('users', [
      {
        username: 'admin',
        email: 'admin@example.com',
        password: hashedPassword,
        nickname: '管理员',
        age: 30,
        gender: 'male',
        role: 'admin',
        isActive: true,
        allergies: JSON.stringify(['坚果']),
        conditions: JSON.stringify(['糖尿病']),
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        username: 'user1',
        email: 'user1@example.com',
        password: hashedPassword,
        nickname: '小明',
        age: 25,
        gender: 'male',
        role: 'user',
        isActive: true,
        allergies: JSON.stringify(['乳糖']),
        conditions: JSON.stringify([]),
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        username: 'user2',
        email: 'user2@example.com',
        password: hashedPassword,
        nickname: '小红',
        age: 28,
        gender: 'female',
        role: 'user',
        isActive: true,
        allergies: JSON.stringify(['海鲜', '花生']),
        conditions: JSON.stringify(['高血压']),
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ])
  },

  down: async (queryInterface) => {
    return queryInterface.bulkDelete('users', null, {})
  }
}