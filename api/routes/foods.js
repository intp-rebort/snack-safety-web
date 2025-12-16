/**
 * 食品管理路由
 * 处理食品信息的CRUD操作和安全评级
 */

const express = require('express');
const { body, validationResult } = require('express-validator');
const Food = require('../models/Food');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

/**
 * 获取食品列表
 * GET /api/foods
 */
router.get('/', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = '',
      category = '',
      safetyRating = '',
      brand = '',
      sortBy = 'createdAt',
      sortOrder = 'DESC'
    } = req.query;

    const offset = (page - 1) * limit;
    const where = {};

    // 搜索条件
    if (search) {
      where[require('sequelize').Op.or] = [
        { name: { [require('sequelize').Op.like]: `%${search}%` } },
        { brand: { [require('sequelize').Op.like]: `%${search}%` } },
        { description: { [require('sequelize').Op.like]: `%${search}%` } }
      ];
    }

    if (category) {
      where.category = category;
    }

    if (safetyRating) {
      where.safetyRating = safetyRating;
    }

    if (brand) {
      where.brand = brand;
    }

    const { count, rows: foods } = await Food.findAndCountAll({
      where,
      order: [[sortBy, sortOrder.toUpperCase()]],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      success: true,
      message: '获取食品列表成功',
      data: {
        foods: foods.map(food => food.toJSON()),
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    console.error('获取食品列表错误:', error);
    res.status(500).json({
      success: false,
      message: '获取食品列表失败',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * 获取单个食品信息
 * GET /api/foods/:id
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const food = await Food.findByPk(id);
    if (!food) {
      return res.status(404).json({
        success: false,
        message: '食品不存在'
      });
    }

    res.json({
      success: true,
      message: '获取食品信息成功',
      data: {
        food: food.toJSON()
      }
    });
  } catch (error) {
    console.error('获取食品信息错误:', error);
    res.status(500).json({
      success: false,
      message: '获取食品信息失败',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * 创建新食品（管理员功能）
 * POST /api/foods
 */
router.post('/', [
  authenticateToken,
  requireRole('admin'),
  body('name')
    .notEmpty()
    .withMessage('食品名称不能为空')
    .isLength({ max: 100 })
    .withMessage('食品名称长度不能超过100个字符'),
  body('category')
    .notEmpty()
    .withMessage('食品分类不能为空')
    .isIn(['膨化食品', '糖果巧克力', '坚果炒货', '饼干糕点', '肉干肉脯', '果脯蜜饯', '饮料饮品', '其他'])
    .withMessage('无效的食品分类'),
  body('brand')
    .optional()
    .isLength({ max: 50 })
    .withMessage('品牌长度不能超过50个字符'),
  body('description')
    .optional()
    .isLength({ max: 500 })
    .withMessage('描述长度不能超过500个字符'),
  body('ingredients')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('成分列表长度不能超过1000个字符'),
  body('nutritionInfo')
    .optional()
    .isJSON()
    .withMessage('营养信息必须是有效的JSON格式'),
  body('safetyRating')
    .optional()
    .isIn(['A', 'B', 'C', 'D', 'E'])
    .withMessage('安全评级必须是 A、B、C、D 或 E'),
  body('safetyNotes')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('安全说明长度不能超过1000个字符'),
  body('allergens')
    .optional()
    .isJSON()
    .withMessage('过敏原信息必须是有效的JSON格式'),
  body('storageCondition')
    .optional()
    .isLength({ max: 200 })
    .withMessage('储存条件长度不能超过200个字符'),
  body('shelfLife')
    .optional()
    .isInt({ min: 1 })
    .withMessage('保质期必须是正整数'),
  body('price')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('价格必须是非负数'),
  body('imageUrl')
    .optional()
    .isURL()
    .withMessage('图片链接格式不正确')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: '输入验证失败',
        errors: errors.array()
      });
    }

    const foodData = req.body;

    // 检查食品是否已存在
    const existingFood = await Food.findOne({
      where: { name: foodData.name }
    });

    if (existingFood) {
      return res.status(409).json({
        success: false,
        message: '该食品已存在'
      });
    }

    // 设置默认安全评级
    if (!foodData.safetyRating) {
      foodData.safetyRating = 'C';
    }

    const food = await Food.create(foodData);

    res.status(201).json({
      success: true,
      message: '食品创建成功',
      data: {
        food: food.toJSON()
      }
    });
  } catch (error) {
    console.error('创建食品错误:', error);
    res.status(500).json({
      success: false,
      message: '创建食品失败',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * 更新食品信息（管理员功能）
 * PUT /api/foods/:id
 */
router.put('/:id', [
  authenticateToken,
  requireRole('admin'),
  body('name')
    .optional()
    .notEmpty()
    .withMessage('食品名称不能为空')
    .isLength({ max: 100 })
    .withMessage('食品名称长度不能超过100个字符'),
  body('category')
    .optional()
    .isIn(['膨化食品', '糖果巧克力', '坚果炒货', '饼干糕点', '肉干肉脯', '果脯蜜饯', '饮料饮品', '其他'])
    .withMessage('无效的食品分类'),
  body('brand')
    .optional()
    .isLength({ max: 50 })
    .withMessage('品牌长度不能超过50个字符'),
  body('description')
    .optional()
    .isLength({ max: 500 })
    .withMessage('描述长度不能超过500个字符'),
  body('ingredients')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('成分列表长度不能超过1000个字符'),
  body('nutritionInfo')
    .optional()
    .isJSON()
    .withMessage('营养信息必须是有效的JSON格式'),
  body('safetyRating')
    .optional()
    .isIn(['A', 'B', 'C', 'D', 'E'])
    .withMessage('安全评级必须是 A、B、C、D 或 E'),
  body('safetyNotes')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('安全说明长度不能超过1000个字符'),
  body('allergens')
    .optional()
    .isJSON()
    .withMessage('过敏原信息必须是有效的JSON格式'),
  body('storageCondition')
    .optional()
    .isLength({ max: 200 })
    .withMessage('储存条件长度不能超过200个字符'),
  body('shelfLife')
    .optional()
    .isInt({ min: 1 })
    .withMessage('保质期必须是正整数'),
  body('price')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('价格必须是非负数'),
  body('imageUrl')
    .optional()
    .isURL()
    .withMessage('图片链接格式不正确')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: '输入验证失败',
        errors: errors.array()
      });
    }

    const { id } = req.params;
    const updateData = req.body;

    const food = await Food.findByPk(id);
    if (!food) {
      return res.status(404).json({
        success: false,
        message: '食品不存在'
      });
    }

    // 如果更新名称，检查是否已存在
    if (updateData.name && updateData.name !== food.name) {
      const existingFood = await Food.findOne({
        where: { name: updateData.name }
      });
      if (existingFood) {
        return res.status(409).json({
          success: false,
          message: '该食品名称已存在'
        });
      }
    }

    await food.update(updateData);

    res.json({
      success: true,
      message: '食品信息更新成功',
      data: {
        food: food.toJSON()
      }
    });
  } catch (error) {
    console.error('更新食品信息错误:', error);
    res.status(500).json({
      success: false,
      message: '更新食品信息失败',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * 删除食品（管理员功能）
 * DELETE /api/foods/:id
 */
router.delete('/:id', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const { id } = req.params;

    const food = await Food.findByPk(id);
    if (!food) {
      return res.status(404).json({
        success: false,
        message: '食品不存在'
      });
    }

    await food.destroy();

    res.json({
      success: true,
      message: '食品删除成功'
    });
  } catch (error) {
    console.error('删除食品错误:', error);
    res.status(500).json({
      success: false,
      message: '删除食品失败',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * 更新食品安全评级（管理员功能）
 * PATCH /api/foods/:id/safety-rating
 */
router.patch('/:id/safety-rating', [
  authenticateToken,
  requireRole('admin'),
  body('safetyRating')
    .isIn(['A', 'B', 'C', 'D', 'E'])
    .withMessage('安全评级必须是 A、B、C、D 或 E'),
  body('safetyNotes')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('安全说明长度不能超过1000个字符')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: '输入验证失败',
        errors: errors.array()
      });
    }

    const { id } = req.params;
    const { safetyRating, safetyNotes } = req.body;

    const food = await Food.findByPk(id);
    if (!food) {
      return res.status(404).json({
        success: false,
        message: '食品不存在'
      });
    }

    await food.update({ 
      safetyRating, 
      safetyNotes: safetyNotes || food.safetyNotes 
    });

    res.json({
      success: true,
      message: '食品安全评级更新成功',
      data: {
        food: food.toJSON()
      }
    });
  } catch (error) {
    console.error('更新食品安全评级错误:', error);
    res.status(500).json({
      success: false,
      message: '更新食品安全评级失败',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * 获取食品安全统计信息
 * GET /api/foods/stats/safety
 */
router.get('/stats/safety', async (req, res) => {
  try {
    const totalFoods = await Food.count();
    
    const safetyStats = await Food.findAll({
      attributes: [
        'safetyRating',
        [require('sequelize').fn('COUNT', require('sequelize').col('safetyRating')), 'count']
      ],
      group: ['safetyRating'],
      order: [['safetyRating', 'ASC']]
    });

    const categoryStats = await Food.findAll({
      attributes: [
        'category',
        [require('sequelize').fn('COUNT', require('sequelize').col('category')), 'count']
      ],
      group: ['category'],
      order: [[require('sequelize').fn('COUNT', require('sequelize').col('category')), 'DESC']]
    });

    const avgPriceByCategory = await Food.findAll({
      attributes: [
        'category',
        [require('sequelize').fn('AVG', require('sequelize').col('price')), 'avgPrice']
      ],
      group: ['category'],
      where: {
        price: {
          [require('sequelize').Op.gt]: 0
        }
      }
    });

    const safetyDistribution = {
      A: 0, B: 0, C: 0, D: 0, E: 0
    };

    safetyStats.forEach(stat => {
      safetyDistribution[stat.safetyRating] = parseInt(stat.dataValues.count);
    });

    const safeFoods = safetyDistribution.A + safetyDistribution.B;
    const unsafeFoods = safetyDistribution.D + safetyDistribution.E;

    res.json({
      success: true,
      message: '获取食品安全统计信息成功',
      data: {
        totalFoods,
        safetyDistribution,
        categoryStats: categoryStats.map(stat => ({
          category: stat.category,
          count: parseInt(stat.dataValues.count)
        })),
        avgPriceByCategory: avgPriceByCategory.map(stat => ({
          category: stat.category,
          avgPrice: parseFloat(stat.dataValues.avgPrice).toFixed(2)
        })),
        safeFoods,
        unsafeFoods,
        safePercentage: totalFoods > 0 ? Math.round((safeFoods / totalFoods) * 100) : 0
      }
    });
  } catch (error) {
    console.error('获取食品安全统计信息错误:', error);
    res.status(500).json({
      success: false,
      message: '获取食品安全统计信息失败',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * 批量更新食品安全评级（管理员功能）
 * PATCH /api/foods/batch/safety-rating
 */
router.patch('/batch/safety-rating', [
  authenticateToken,
  requireRole('admin'),
  body('foodIds')
    .isArray({ min: 1 })
    .withMessage('请提供要更新的食品ID列表'),
  body('safetyRating')
    .isIn(['A', 'B', 'C', 'D', 'E'])
    .withMessage('安全评级必须是 A、B、C、D 或 E'),
  body('safetyNotes')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('安全说明长度不能超过1000个字符')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: '输入验证失败',
        errors: errors.array()
      });
    }

    const { foodIds, safetyRating, safetyNotes } = req.body;

    const result = await Food.update(
      { safetyRating, safetyNotes },
      {
        where: {
          id: {
            [require('sequelize').Op.in]: foodIds
          }
        }
      }
    );

    res.json({
      success: true,
      message: `成功更新 ${result[0]} 个食品的安全评级`,
      data: {
        updatedCount: result[0]
      }
    });
  } catch (error) {
    console.error('批量更新食品安全评级错误:', error);
    res.status(500).json({
      success: false,
      message: '批量更新食品安全评级失败',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * 批量删除食品（管理员功能）
 * DELETE /api/foods/batch
 */
router.delete('/batch/delete', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const { foodIds } = req.body;

    if (!Array.isArray(foodIds) || foodIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: '请提供要删除的食品ID列表'
      });
    }

    const result = await Food.destroy({
      where: {
        id: {
          [require('sequelize').Op.in]: foodIds
        }
      }
    });

    res.json({
      success: true,
      message: `成功删除 ${result} 个食品`,
      data: {
        deletedCount: result
      }
    });
  } catch (error) {
    console.error('批量删除食品错误:', error);
    res.status(500).json({
      success: false,
      message: '批量删除食品失败',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

module.exports = router;