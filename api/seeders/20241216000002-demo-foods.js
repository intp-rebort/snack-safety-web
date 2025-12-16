/**
 * 食品种子数据
 * 创建初始食品数据，包含各种零食的安全信息
 */

'use strict'

module.exports = {
  up: async (queryInterface) => {
    return queryInterface.bulkInsert('foods', [
      {
        name: '乐事原味薯片',
        brand: '乐事',
        category: '薯片',
        ingredients: '马铃薯、植物油、食用盐、味精、5-呈味核苷酸二钠、酵母抽提物、水解植物蛋白、柠檬酸、抗坏血酸钠',
        nutrition: JSON.stringify({
          energy: '530千卡/100g',
          protein: '6.2g/100g',
          fat: '32.5g/100g',
          carbohydrates: '54.8g/100g',
          sodium: '580mg/100g'
        }),
        allergens: JSON.stringify(['可能含有小麦']),
        additives: JSON.stringify(['味精', '5-呈味核苷酸二钠', '柠檬酸', '抗坏血酸钠']),
        safetyLevel: 'caution',
        safetyRating: 3,
        riskFactors: JSON.stringify(['高油脂', '高盐分', '食品添加剂']),
        barcode: '1234567890123',
        image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Lay%27s%20original%20potato%20chips%20packaging%20green%20healthy%20snack%20safety%20style&image_size=square',
        description: '经典原味薯片，口感酥脆，但含有较高油脂和盐分',
        manufacturer: '百事食品中国有限公司',
        country: '中国',
        isVerified: true,
        viewCount: 156,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: '奥利奥巧克力夹心饼干',
        brand: '奥利奥',
        category: '饼干',
        ingredients: '小麦粉、白砂糖、植物油、可可粉、食用盐、碳酸氢钠、碳酸氢铵、磷脂、香兰素',
        nutrition: JSON.stringify({
          energy: '490千卡/100g',
          protein: '5.2g/100g',
          fat: '22.1g/100g',
          carbohydrates: '68.3g/100g',
          sodium: '420mg/100g'
        }),
        allergens: JSON.stringify(['小麦', '乳制品']),
        additives: JSON.stringify(['碳酸氢钠', '碳酸氢铵', '磷脂', '香兰素']),
        safetyLevel: 'caution',
        safetyRating: 2,
        riskFactors: JSON.stringify(['高糖', '高脂肪', '食品添加剂', '反式脂肪酸风险']),
        barcode: '1234567890124',
        image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Oreo%20chocolate%20sandwich%20cookies%20packaging%20green%20healthy%20snack%20safety%20style&image_size=square',
        description: '经典巧克力夹心饼干，含糖量较高，建议适量食用',
        manufacturer: '亿滋食品企业管理有限公司',
        country: '中国',
        isVerified: true,
        viewCount: 203,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: '每日坚果混合装',
        brand: '三只松鼠',
        category: '坚果',
        ingredients: '核桃仁、腰果仁、扁桃仁、榛子仁、蓝莓干、蔓越莓干',
        nutrition: JSON.stringify({
          energy: '580千卡/100g',
          protein: '15.2g/100g',
          fat: '45.6g/100g',
          carbohydrates: '25.8g/100g',
          sodium: '8mg/100g'
        }),
        allergens: JSON.stringify(['坚果']),
        additives: JSON.stringify([]),
        safetyLevel: 'safe',
        safetyRating: 5,
        riskFactors: JSON.stringify(['高热量']),
        barcode: '1234567890125',
        image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=mixed%20nuts%20daily%20pack%20three%20squirrels%20green%20healthy%20snack%20safety%20style&image_size=square',
        description: '优质坚果混合装，富含健康脂肪和蛋白质，营养价值高',
        manufacturer: '三只松鼠股份有限公司',
        country: '中国',
        isVerified: true,
        viewCount: 89,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: '酸奶果粒麦片',
        brand: '卡乐比',
        category: '麦片',
        ingredients: '燕麦片、酸奶块、草莓干、蓝莓干、蜂蜜、植物油',
        nutrition: JSON.stringify({
          energy: '420千卡/100g',
          protein: '8.5g/100g',
          fat: '12.3g/100g',
          carbohydrates: '68.9g/100g',
          sodium: '120mg/100g'
        }),
        allergens: JSON.stringify(['乳制品', '燕麦']),
        additives: JSON.stringify(['蜂蜜']),
        safetyLevel: 'safe',
        safetyRating: 4,
        riskFactors: JSON.stringify(['含糖量适中']),
        barcode: '1234567890126',
        image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=calbee%20yogurt%20granola%20with%20fruit%20green%20healthy%20snack%20safety%20style&image_size=square',
        description: '营养丰富的麦片，含有益生菌酸奶块和水果干',
        manufacturer: '卡乐比株式会社',
        country: '日本',
        isVerified: true,
        viewCount: 134,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: '辣条',
        brand: '卫龙',
        category: '辣味零食',
        ingredients: '小麦粉、植物油、食用盐、辣椒、味精、香辛料、食品添加剂（山梨酸钾、苯甲酸钠）',
        nutrition: JSON.stringify({
          energy: '380千卡/100g',
          protein: '8.2g/100g',
          fat: '18.5g/100g',
          carbohydrates: '45.6g/100g',
          sodium: '2800mg/100g'
        }),
        allergens: JSON.stringify(['小麦']),
        additives: JSON.stringify(['味精', '山梨酸钾', '苯甲酸钠', '辣椒红']),
        safetyLevel: 'avoid',
        safetyRating: 1,
        riskFactors: JSON.stringify(['极高盐分', '食品添加剂', '辛辣刺激', '防腐剂']),
        barcode: '1234567890127',
        image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=weilong%20spicy%20sticks%20packaging%20green%20healthy%20snack%20safety%20warning%20style&image_size=square',
        description: '高盐高添加剂的辣味零食，不建议经常食用',
        manufacturer: '漯河市平平食品有限责任公司',
        country: '中国',
        isVerified: true,
        viewCount: 267,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ])
  },

  down: async (queryInterface) => {
    return queryInterface.bulkDelete('foods', null, {})
  }
}