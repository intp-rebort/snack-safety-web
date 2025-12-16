/**
 * 用户管理路由
 * 处理用户信息的CRUD操作
 */

const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

/**
 * 获取用户列表（管理员功能）
 * GET /api/users
 */
router.get('/', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      search = '', 
      role = '', 
      status = '' 
    } = req.query;

    const offset = (page - 1) * limit;
    const where = {};

    // 搜索条件
    if (search) {
      where[require('sequelize').Op.or] = [
        { username: { [require('sequelize').Op.like]: `%${search}%` } },
        { email: { [require('sequelize').Op.like]: `%${search}%` } }
      ];
    }

    if (role) {
      where.role = role;
    }

    if (status) {
      where.status = status;
    }

    const { count, rows: users } = await User.findAndCountAll({
      where,
      attributes: { exclude: ['password', 'refreshToken'] },
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      success: true,
      message: '获取用户列表成功',
      data: {
        users: users.map(user => user.toJSON()),
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    console.error('获取用户列表错误:', error);
    res.status(500).json({
      success: false,
      message: '获取用户列表失败',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * 获取单个用户信息
 * GET /api/users/:id
 */
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const requestingUserId = req.user.id;
    const requestingUserRole = req.user.role;

    // 检查权限：用户只能查看自己的信息，管理员可以查看所有用户信息
    if (requestingUserRole !== 'admin' && requestingUserId !== parseInt(id)) {
      return res.status(403).json({
        success: false,
        message: '权限不足，无法查看其他用户信息'
      });
    }

    const user = await User.findByPk(id, {
      attributes: { exclude: ['password', 'refreshToken'] }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      });
    }

    res.json({
      success: true,
      message: '获取用户信息成功',
      data: {
        user: user.toJSON()
      }
    });
  } catch (error) {
    console.error('获取用户信息错误:', error);
    res.status(500).json({
      success: false,
      message: '获取用户信息失败',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * 更新用户信息
 * PUT /api/users/:id
 */
router.put('/:id', [
  authenticateToken,
  body('username')
    .optional()
    .isLength({ min: 3, max: 20 })
    .withMessage('用户名长度必须在3-20个字符之间')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('用户名只能包含字母、数字和下划线'),
  body('email')
    .optional()
    .isEmail()
    .withMessage('请输入有效的邮箱地址')
    .normalizeEmail(),
  body('avatar')
    .optional()
    .isURL()
    .withMessage('头像链接格式不正确'),
  body('phone')
    .optional()
    .matches(/^1[3-9]\d{9}$/)
    .withMessage('请输入有效的手机号码'),
  body('birthday')
    .optional()
    .isISO8601()
    .withMessage('生日格式不正确')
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
    const requestingUserId = req.user.id;
    const requestingUserRole = req.user.role;
    const updateData = req.body;

    // 检查权限：用户只能更新自己的信息，管理员可以更新所有用户信息
    if (requestingUserRole !== 'admin' && requestingUserId !== parseInt(id)) {
      return res.status(403).json({
        success: false,
        message: '权限不足，无法更新其他用户信息'
      });
    }

    // 查找用户
    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      });
    }

    // 检查用户名和邮箱的唯一性（如果提供了新的值）
    if (updateData.username && updateData.username !== user.username) {
      const existingUsername = await User.findOne({
        where: { username: updateData.username }
      });
      if (existingUsername) {
        return res.status(409).json({
          success: false,
          message: '用户名已存在'
        });
      }
    }

    if (updateData.email && updateData.email !== user.email) {
      const existingEmail = await User.findOne({
        where: { email: updateData.email }
      });
      if (existingEmail) {
        return res.status(409).json({
          success: false,
          message: '邮箱已存在'
        });
      }
    }

    // 不允许普通用户更新某些字段
    if (requestingUserRole !== 'admin') {
      delete updateData.role;
      delete updateData.status;
      delete updateData.points;
    }

    // 更新用户信息
    await user.update(updateData);

    res.json({
      success: true,
      message: '用户信息更新成功',
      data: {
        user: user.toJSON()
      }
    });
  } catch (error) {
    console.error('更新用户信息错误:', error);
    res.status(500).json({
      success: false,
      message: '更新用户信息失败',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * 删除用户（管理员功能）
 * DELETE /api/users/:id
 */
router.delete('/:id', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const { id } = req.params;

    // 不允许删除自己
    if (req.user.id === parseInt(id)) {
      return res.status(400).json({
        success: false,
        message: '不能删除自己的账户'
      });
    }

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      });
    }

    await user.destroy();

    res.json({
      success: true,
      message: '用户删除成功'
    });
  } catch (error) {
    console.error('删除用户错误:', error);
    res.status(500).json({
      success: false,
      message: '删除用户失败',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * 更新用户状态（管理员功能）
 * PATCH /api/users/:id/status
 */
router.patch('/:id/status', [
  authenticateToken,
  requireRole('admin'),
  body('status')
    .isIn(['active', 'inactive', 'banned'])
    .withMessage('状态必须是 active、inactive 或 banned')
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

    // 不允许修改自己的状态
    if (req.user.id === parseInt(id)) {
      return res.status(400).json({
        success: false,
        message: '不能修改自己的账户状态'
      });
    }

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      });
    }

    await user.update({ status });

    res.json({
      success: true,
      message: '用户状态更新成功',
      data: {
        user: user.toJSON()
      }
    });
  } catch (error) {
    console.error('更新用户状态错误:', error);
    res.status(500).json({
      success: false,
      message: '更新用户状态失败',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * 更新用户角色（超级管理员功能）
 * PATCH /api/users/:id/role
 */
router.patch('/:id/role', [
  authenticateToken,
  requireRole('super_admin'),
  body('role')
    .isIn(['user', 'admin', 'super_admin'])
    .withMessage('角色必须是 user、admin 或 super_admin')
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
    const { role } = req.body;

    // 不允许修改自己的角色
    if (req.user.id === parseInt(id)) {
      return res.status(400).json({
        success: false,
        message: '不能修改自己的角色'
      });
    }

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      });
    }

    await user.update({ role });

    res.json({
      success: true,
      message: '用户角色更新成功',
      data: {
        user: user.toJSON()
      }
    });
  } catch (error) {
    console.error('更新用户角色错误:', error);
    res.status(500).json({
      success: false,
      message: '更新用户角色失败',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * 获取用户统计信息（管理员功能）
 * GET /api/users/stats
 */
router.get('/stats/overview', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const totalUsers = await User.count();
    const activeUsers = await User.count({ where: { status: 'active' } });
    const inactiveUsers = await User.count({ where: { status: 'inactive' } });
    const bannedUsers = await User.count({ where: { status: 'banned' } });
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const newUsersToday = await User.count({
      where: {
        createdAt: {
          [require('sequelize').Op.gte]: today
        }
      }
    });

    const lastWeek = new Date();
    lastWeek.setDate(lastWeek.getDate() - 7);
    const newUsersThisWeek = await User.count({
      where: {
        createdAt: {
          [require('sequelize').Op.gte]: lastWeek
        }
      }
    });

    res.json({
      success: true,
      message: '获取用户统计信息成功',
      data: {
        totalUsers,
        activeUsers,
        inactiveUsers,
        bannedUsers,
        newUsersToday,
        newUsersThisWeek,
        activeRate: totalUsers > 0 ? Math.round((activeUsers / totalUsers) * 100) : 0
      }
    });
  } catch (error) {
    console.error('获取用户统计信息错误:', error);
    res.status(500).json({
      success: false,
      message: '获取用户统计信息失败',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * 批量删除用户（管理员功能）
 * DELETE /api/users/batch
 */
router.delete('/batch/delete', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const { userIds } = req.body;

    if (!Array.isArray(userIds) || userIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: '请提供要删除的用户ID列表'
      });
    }

    // 过滤掉当前用户ID
    const filteredUserIds = userIds.filter(id => id !== req.user.id);

    if (filteredUserIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: '不能删除自己的账户'
      });
    }

    const result = await User.destroy({
      where: {
        id: {
          [require('sequelize').Op.in]: filteredUserIds
        }
      }
    });

    res.json({
      success: true,
      message: `成功删除 ${result} 个用户`,
      data: {
        deletedCount: result
      }
    });
  } catch (error) {
    console.error('批量删除用户错误:', error);
    res.status(500).json({
      success: false,
      message: '批量删除用户失败',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

module.exports = router;