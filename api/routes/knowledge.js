/**
 * 知识库管理路由
 * 处理零食安全知识内容的CRUD操作
 */

const express = require('express');
const { body, validationResult } = require('express-validator');
const Knowledge = require('../models/Knowledge');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

/**
 * 获取知识库文章列表
 * GET /api/knowledge
 */
router.get('/', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = '',
      category = '',
      tag = '',
      status = 'published',
      sortBy = 'createdAt',
      sortOrder = 'DESC'
    } = req.query;

    const offset = (page - 1) * limit;
    const where = {};

    // 搜索条件
    if (search) {
      where[require('sequelize').Op.or] = [
        { title: { [require('sequelize').Op.like]: `%${search}%` } },
        { content: { [require('sequelize').Op.like]: `%${search}%` } },
        { summary: { [require('sequelize').Op.like]: `%${search}%` } }
      ];
    }

    if (category) {
      where.category = category;
    }

    if (tag) {
      where.tags = {
        [require('sequelize').Op.like]: `%${tag}%`
      };
    }

    if (status) {
      where.status = status;
    }

    const { count, rows: articles } = await Knowledge.findAndCountAll({
      where,
      order: [[sortBy, sortOrder.toUpperCase()]],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      success: true,
      message: '获取知识库文章成功',
      data: {
        articles: articles.map(article => article.toJSON()),
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    console.error('获取知识库文章错误:', error);
    res.status(500).json({
      success: false,
      message: '获取知识库文章失败',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * 获取单个知识库文章
 * GET /api/knowledge/:id
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const article = await Knowledge.findByPk(id);
    if (!article) {
      return res.status(404).json({
        success: false,
        message: '文章不存在'
      });
    }

    // 更新浏览次数
    await article.increment('viewCount');

    res.json({
      success: true,
      message: '获取文章成功',
      data: {
        article: article.toJSON()
      }
    });
  } catch (error) {
    console.error('获取文章错误:', error);
    res.status(500).json({
      success: false,
      message: '获取文章失败',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * 获取热门文章
 * GET /api/knowledge/popular
 */
router.get('/popular/list', async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    const articles = await Knowledge.findAll({
      where: { status: 'published' },
      order: [
        ['viewCount', 'DESC'],
        ['createdAt', 'DESC']
      ],
      limit: parseInt(limit)
    });

    res.json({
      success: true,
      message: '获取热门文章成功',
      data: {
        articles: articles.map(article => article.toJSON())
      }
    });
  } catch (error) {
    console.error('获取热门文章错误:', error);
    res.status(500).json({
      success: false,
      message: '获取热门文章失败',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * 获取最新文章
 * GET /api/knowledge/latest
 */
router.get('/latest/list', async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    const articles = await Knowledge.findAll({
      where: { status: 'published' },
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit)
    });

    res.json({
      success: true,
      message: '获取最新文章成功',
      data: {
        articles: articles.map(article => article.toJSON())
      }
    });
  } catch (error) {
    console.error('获取最新文章错误:', error);
    res.status(500).json({
      success: false,
      message: '获取最新文章失败',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * 创建知识库文章（管理员功能）
 * POST /api/knowledge
 */
router.post('/', [
  authenticateToken,
  requireRole('admin'),
  body('title')
    .notEmpty()
    .withMessage('文章标题不能为空')
    .isLength({ max: 200 })
    .withMessage('文章标题长度不能超过200个字符'),
  body('content')
    .notEmpty()
    .withMessage('文章内容不能为空')
    .isLength({ max: 10000 })
    .withMessage('文章内容长度不能超过10000个字符'),
  body('summary')
    .optional()
    .isLength({ max: 500 })
    .withMessage('文章摘要长度不能超过500个字符'),
  body('category')
    .notEmpty()
    .withMessage('文章分类不能为空')
    .isIn(['零食安全', '营养知识', '健康指南', '食品安全', '儿童零食', '减肥零食', '零食推荐', '其他'])
    .withMessage('无效的文章分类'),
  body('tags')
    .optional()
    .isLength({ max: 200 })
    .withMessage('标签长度不能超过200个字符'),
  body('imageUrl')
    .optional()
    .isURL()
    .withMessage('图片链接格式不正确'),
  body('author')
    .optional()
    .isLength({ max: 50 })
    .withMessage('作者名称长度不能超过50个字符'),
  body('status')
    .optional()
    .isIn(['draft', 'published', 'archived'])
    .withMessage('文章状态必须是 draft、published 或 archived')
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

    const articleData = req.body;

    // 设置默认值
    if (!articleData.author) {
      articleData.author = req.user.username;
    }
    if (!articleData.status) {
      articleData.status = 'published';
    }

    const article = await Knowledge.create(articleData);

    res.status(201).json({
      success: true,
      message: '文章创建成功',
      data: {
        article: article.toJSON()
      }
    });
  } catch (error) {
    console.error('创建文章错误:', error);
    res.status(500).json({
      success: false,
      message: '创建文章失败',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * 更新知识库文章（管理员功能）
 * PUT /api/knowledge/:id
 */
router.put('/:id', [
  authenticateToken,
  requireRole('admin'),
  body('title')
    .optional()
    .notEmpty()
    .withMessage('文章标题不能为空')
    .isLength({ max: 200 })
    .withMessage('文章标题长度不能超过200个字符'),
  body('content')
    .optional()
    .notEmpty()
    .withMessage('文章内容不能为空')
    .isLength({ max: 10000 })
    .withMessage('文章内容长度不能超过10000个字符'),
  body('summary')
    .optional()
    .isLength({ max: 500 })
    .withMessage('文章摘要长度不能超过500个字符'),
  body('category')
    .optional()
    .isIn(['零食安全', '营养知识', '健康指南', '食品安全', '儿童零食', '减肥零食', '零食推荐', '其他'])
    .withMessage('无效的文章分类'),
  body('tags')
    .optional()
    .isLength({ max: 200 })
    .withMessage('标签长度不能超过200个字符'),
  body('imageUrl')
    .optional()
    .isURL()
    .withMessage('图片链接格式不正确'),
  body('author')
    .optional()
    .isLength({ max: 50 })
    .withMessage('作者名称长度不能超过50个字符'),
  body('status')
    .optional()
    .isIn(['draft', 'published', 'archived'])
    .withMessage('文章状态必须是 draft、published 或 archived')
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

    const article = await Knowledge.findByPk(id);
    if (!article) {
      return res.status(404).json({
        success: false,
        message: '文章不存在'
      });
    }

    await article.update(updateData);

    res.json({
      success: true,
      message: '文章更新成功',
      data: {
        article: article.toJSON()
      }
    });
  } catch (error) {
    console.error('更新文章错误:', error);
    res.status(500).json({
      success: false,
      message: '更新文章失败',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * 删除知识库文章（管理员功能）
 * DELETE /api/knowledge/:id
 */
router.delete('/:id', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const { id } = req.params;

    const article = await Knowledge.findByPk(id);
    if (!article) {
      return res.status(404).json({
        success: false,
        message: '文章不存在'
      });
    }

    await article.destroy();

    res.json({
      success: true,
      message: '文章删除成功'
    });
  } catch (error) {
    console.error('删除文章错误:', error);
    res.status(500).json({
      success: false,
      message: '删除文章失败',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * 更新文章状态（管理员功能）
 * PATCH /api/knowledge/:id/status
 */
router.patch('/:id/status', [
  authenticateToken,
  requireRole('admin'),
  body('status')
    .isIn(['draft', 'published', 'archived'])
    .withMessage('文章状态必须是 draft、published 或 archived')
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
    const { status } = req.body;

    const article = await Knowledge.findByPk(id);
    if (!article) {
      return res.status(404).json({
        success: false,
        message: '文章不存在'
      });
    }

    await article.update({ status });

    res.json({
      success: true,
      message: '文章状态更新成功',
      data: {
        article: article.toJSON()
      }
    });
  } catch (error) {
    console.error('更新文章状态错误:', error);
    res.status(500).json({
      success: false,
      message: '更新文章状态失败',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * 获取知识库统计信息
 * GET /api/knowledge/stats
 */
router.get('/stats/overview', async (req, res) => {
  try {
    const totalArticles = await Knowledge.count();
    const publishedArticles = await Knowledge.count({ where: { status: 'published' } });
    const draftArticles = await Knowledge.count({ where: { status: 'draft' } });
    const archivedArticles = await Knowledge.count({ where: { status: 'archived' } });

    // 分类统计
    const categoryStats = await Knowledge.findAll({
      attributes: [
        'category',
        [require('sequelize').fn('COUNT', require('sequelize').col('category')), 'count']
      ],
      group: ['category'],
      order: [[require('sequelize').fn('COUNT', require('sequelize').col('category')), 'DESC']]
    });

    // 总浏览次数
    const totalViews = await Knowledge.sum('viewCount') || 0;

    // 今日新增文章
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const newArticlesToday = await Knowledge.count({
      where: {
        createdAt: {
          [require('sequelize').Op.gte]: today
        }
      }
    });

    // 本周新增文章
    const lastWeek = new Date();
    lastWeek.setDate(lastWeek.getDate() - 7);
    const newArticlesThisWeek = await Knowledge.count({
      where: {
        createdAt: {
          [require('sequelize').Op.gte]: lastWeek
        }
      }
    });

    res.json({
      success: true,
      message: '获取知识库统计信息成功',
      data: {
        totalArticles,
        publishedArticles,
        draftArticles,
        archivedArticles,
        categoryStats: categoryStats.map(stat => ({
          category: stat.category,
          count: parseInt(stat.dataValues.count)
        })),
        totalViews,
        newArticlesToday,
        newArticlesThisWeek,
        avgViewsPerArticle: totalArticles > 0 ? Math.round(totalViews / totalArticles) : 0
      }
    });
  } catch (error) {
    console.error('获取知识库统计信息错误:', error);
    res.status(500).json({
      success: false,
      message: '获取知识库统计信息失败',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * 批量删除文章（管理员功能）
 * DELETE /api/knowledge/batch
 */
router.delete('/batch/delete', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const { articleIds } = req.body;

    if (!Array.isArray(articleIds) || articleIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: '请提供要删除的文章ID列表'
      });
    }

    const result = await Knowledge.destroy({
      where: {
        id: {
          [require('sequelize').Op.in]: articleIds
        }
      }
    });

    res.json({
      success: true,
      message: `成功删除 ${result} 篇文章`,
      data: {
        deletedCount: result
      }
    });
  } catch (error) {
    console.error('批量删除文章错误:', error);
    res.status(500).json({
      success: false,
      message: '批量删除文章失败',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * 批量更新文章状态（管理员功能）
 * PATCH /api/knowledge/batch/status
 */
router.patch('/batch/status', [
  authenticateToken,
  requireRole('admin'),
  body('articleIds')
    .isArray({ min: 1 })
    .withMessage('请提供要更新的文章ID列表'),
  body('status')
    .isIn(['draft', 'published', 'archived'])
    .withMessage('文章状态必须是 draft、published 或 archived')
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

    const { articleIds, status } = req.body;

    const result = await Knowledge.update(
      { status },
      {
        where: {
          id: {
            [require('sequelize').Op.in]: articleIds
          }
        }
      }
    );

    res.json({
      success: true,
      message: `成功更新 ${result[0]} 篇文章的状态`,
      data: {
        updatedCount: result[0]
      }
    });
  } catch (error) {
    console.error('批量更新文章状态错误:', error);
    res.status(500).json({
      success: false,
      message: '批量更新文章状态失败',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

module.exports = router;