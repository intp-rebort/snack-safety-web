/**
 * 聊天消息路由
 * 处理用户与AI的对话消息历史
 */

const express = require('express');
const { body, validationResult } = require('express-validator');
const ChatMessage = require('../models/ChatMessage');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

/**
 * 获取聊天消息历史
 * GET /api/chat/messages
 */
router.get('/messages', authenticateToken, async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 20, 
      conversationId = null,
      userId = null 
    } = req.query;

    const offset = (page - 1) * limit;
    const where = {};

    // 普通用户只能查看自己的消息
    if (req.user.role !== 'admin') {
      where.userId = req.user.id;
    } else if (userId) {
      // 管理员可以查看指定用户的消息
      where.userId = userId;
    }

    if (conversationId) {
      where.conversationId = conversationId;
    }

    const { count, rows: messages } = await ChatMessage.findAndCountAll({
      where,
      order: [['createdAt', 'ASC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    // 按会话分组
    const conversations = {};
    messages.forEach(message => {
      const convId = message.conversationId;
      if (!conversations[convId]) {
        conversations[convId] = {
          conversationId: convId,
          messages: [],
          lastMessage: null,
          messageCount: 0
        };
      }
      conversations[convId].messages.push(message.toJSON());
      conversations[convId].messageCount++;
      conversations[convId].lastMessage = message.createdAt;
    });

    res.json({
      success: true,
      message: '获取聊天消息成功',
      data: {
        messages: messages.map(message => message.toJSON()),
        conversations: Object.values(conversations),
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    console.error('获取聊天消息错误:', error);
    res.status(500).json({
      success: false,
      message: '获取聊天消息失败',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * 获取特定会话的消息
 * GET /api/chat/conversations/:conversationId/messages
 */
router.get('/conversations/:conversationId/messages', authenticateToken, async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { page = 1, limit = 50 } = req.query;
    
    const offset = (page - 1) * limit;
    const where = { conversationId };

    // 普通用户只能查看自己的会话
    if (req.user.role !== 'admin') {
      where.userId = req.user.id;
    }

    const { count, rows: messages } = await ChatMessage.findAndCountAll({
      where,
      order: [['createdAt', 'ASC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      success: true,
      message: '获取会话消息成功',
      data: {
        messages: messages.map(message => message.toJSON()),
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    console.error('获取会话消息错误:', error);
    res.status(500).json({
      success: false,
      message: '获取会话消息失败',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * 发送消息（用户发送，AI回复）
 * POST /api/chat/messages
 */
router.post('/messages', [
  authenticateToken,
  body('message')
    .notEmpty()
    .withMessage('消息内容不能为空')
    .isLength({ max: 1000 })
    .withMessage('消息内容长度不能超过1000个字符'),
  body('conversationId')
    .optional()
    .isUUID()
    .withMessage('会话ID格式不正确'),
  body('context')
    .optional()
    .isJSON()
    .withMessage('上下文信息必须是有效的JSON格式')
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

    const { message, conversationId = null, context = {} } = req.body;
    const userId = req.user.id;

    // 生成会话ID（如果没有提供）
    const currentConversationId = conversationId || generateConversationId();

    // 保存用户消息
    const userMessage = await ChatMessage.create({
      userId,
      conversationId: currentConversationId,
      message,
      messageType: 'user',
      context: JSON.stringify(context)
    });

    // 生成AI回复
    const aiResponse = await generateAIResponse(message, context);

    // 保存AI回复
    const aiMessage = await ChatMessage.create({
      userId,
      conversationId: currentConversationId,
      message: aiResponse.message,
      messageType: 'assistant',
      sentiment: aiResponse.sentiment,
      safetyAdvice: aiResponse.safetyAdvice,
      recommendedFoods: JSON.stringify(aiResponse.recommendedFoods || []),
      context: JSON.stringify(aiResponse.context || {})
    });

    res.json({
      success: true,
      message: '消息发送成功',
      data: {
        conversationId: currentConversationId,
        userMessage: userMessage.toJSON(),
        aiMessage: aiMessage.toJSON()
      }
    });
  } catch (error) {
    console.error('发送消息错误:', error);
    res.status(500).json({
      success: false,
      message: '发送消息失败',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * 删除消息
 * DELETE /api/chat/messages/:id
 */
router.delete('/messages/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;

    const message = await ChatMessage.findByPk(id);
    if (!message) {
      return res.status(404).json({
        success: false,
        message: '消息不存在'
      });
    }

    // 检查权限：用户只能删除自己的消息，管理员可以删除所有消息
    if (userRole !== 'admin' && message.userId !== userId) {
      return res.status(403).json({
        success: false,
        message: '权限不足，无法删除其他用户的消息'
      });
    }

    await message.destroy();

    res.json({
      success: true,
      message: '消息删除成功'
    });
  } catch (error) {
    console.error('删除消息错误:', error);
    res.status(500).json({
      success: false,
      message: '删除消息失败',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * 批量删除消息
 * DELETE /api/chat/messages/batch
 */
router.delete('/messages/batch', authenticateToken, async (req, res) => {
  try {
    const { messageIds } = req.body;
    const userId = req.user.id;
    const userRole = req.user.role;

    if (!Array.isArray(messageIds) || messageIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: '请提供要删除的消息ID列表'
      });
    }

    const where = {
      id: {
        [require('sequelize').Op.in]: messageIds
      }
    };

    // 普通用户只能删除自己的消息
    if (userRole !== 'admin') {
      where.userId = userId;
    }

    const result = await ChatMessage.destroy({ where });

    res.json({
      success: true,
      message: `成功删除 ${result} 条消息`,
      data: {
        deletedCount: result
      }
    });
  } catch (error) {
    console.error('批量删除消息错误:', error);
    res.status(500).json({
      success: false,
      message: '批量删除消息失败',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * 获取聊天统计信息
 * GET /api/chat/stats
 */
router.get('/stats', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;

    const where = {};
    if (userRole !== 'admin') {
      where.userId = userId;
    }

    // 总消息数
    const totalMessages = await ChatMessage.count({ where });

    // 用户消息数
    const userMessages = await ChatMessage.count({
      where: { ...where, messageType: 'user' }
    });

    // AI回复数
    const aiMessages = await ChatMessage.count({
      where: { ...where, messageType: 'assistant' }
    });

    // 会话数
    const conversationCount = await ChatMessage.count({
      where,
      distinct: true,
      col: 'conversationId'
    });

    // 今日消息数
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayMessages = await ChatMessage.count({
      where: {
        ...where,
        createdAt: {
          [require('sequelize').Op.gte]: today
        }
      }
    });

    // 情感分析统计
    const sentimentStats = await ChatMessage.findAll({
      where: { ...where, messageType: 'assistant' },
      attributes: [
        'sentiment',
        [require('sequelize').fn('COUNT', require('sequelize').col('sentiment')), 'count']
      ],
      group: ['sentiment']
    });

    const sentimentDistribution = {
      positive: 0,
      neutral: 0,
      negative: 0
    };

    sentimentStats.forEach(stat => {
      if (stat.sentiment && sentimentDistribution.hasOwnProperty(stat.sentiment)) {
        sentimentDistribution[stat.sentiment] = parseInt(stat.dataValues.count);
      }
    });

    // 安全建议统计
    const safetyAdviceCount = await ChatMessage.count({
      where: {
        ...where,
        messageType: 'assistant',
        safetyAdvice: {
          [require('sequelize').Op.not]: null
        }
      }
    });

    res.json({
      success: true,
      message: '获取聊天统计信息成功',
      data: {
        totalMessages,
        userMessages,
        aiMessages,
        conversationCount,
        todayMessages,
        sentimentDistribution,
        safetyAdviceCount,
        avgMessagesPerConversation: conversationCount > 0 ? Math.round(totalMessages / conversationCount) : 0
      }
    });
  } catch (error) {
    console.error('获取聊天统计信息错误:', error);
    res.status(500).json({
      success: false,
      message: '获取聊天统计信息失败',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * 生成会话ID
 * @returns {string} 会话ID
 */
function generateConversationId() {
  return 'conv_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

/**
 * 生成AI回复
 * @param {string} userMessage - 用户消息
 * @param {Object} context - 上下文信息
 * @returns {Object} AI回复
 */
async function generateAIResponse(userMessage, context) {
  const message = userMessage.toLowerCase();
  
  // 零食安全知识库
  const knowledgeBase = {
    // 常见零食安全等级
    '薯片': { rating: 'C', advice: '高油脂高盐分，建议适量食用' },
    '巧克力': { rating: 'B', advice: '选择可可含量高的黑巧克力更健康' },
    '坚果': { rating: 'A', advice: '富含健康脂肪和蛋白质，是很好的零食选择' },
    '饼干': { rating: 'C', advice: '通常含有较多糖分和反式脂肪' },
    '糖果': { rating: 'D', advice: '高糖食品，对牙齿和健康不利' },
    '肉干': { rating: 'B', advice: '蛋白质丰富，但注意钠含量' },
    '果脯': { rating: 'C', advice: '含糖量高，建议选择无糖版本' },
    '饮料': { rating: 'D', advice: '含糖饮料应限制摄入，多喝水' }
  };

  // 关键词匹配
  let response = '';
  let sentiment = 'neutral';
  let safetyAdvice = null;
  let recommendedFoods = [];

  // 问候语
  if (message.includes('你好') || message.includes('hi') || message.includes('hello')) {
    response = '你好！我是零食安全小卫士，很高兴为你提供零食安全建议。有什么想了解的零食吗？';
    sentiment = 'positive';
  }
  // 感谢
  else if (message.includes('谢谢') || message.includes('感谢')) {
    response = '不客气！这是我的职责。如果你还有其他零食相关的问题，随时问我哦！';
    sentiment = 'positive';
  }
  // 询问安全等级
  else if (message.includes('安全') || message.includes('健康') || message.includes('等级')) {
    response = '零食安全等级分为A-E五级：\nA级：非常健康，推荐食用\nB级：较为健康，适量食用\nC级：一般，注意控制\nD级：不太健康，尽量少食\nE级：不健康，建议避免\n\n你想了解哪种零食的安全等级呢？';
    sentiment = 'neutral';
  }
  // 具体零食询问
  else {
    let found = false;
    for (const [food, info] of Object.entries(knowledgeBase)) {
      if (message.includes(food)) {
        response = `根据分析，${food}的安全等级为${info.rating}级。${info.advice}`;
        sentiment = info.rating <= 'B' ? 'positive' : info.rating >= 'D' ? 'negative' : 'neutral';
        safetyAdvice = info.advice;
        found = true;
        break;
      }
    }

    if (!found) {
      // 通用回复
      if (message.includes('推荐') || message.includes('建议')) {
        response = '我推荐选择A级和B级的健康零食，如坚果、水果、酸奶等。这些零食营养丰富，对身体有益。避免过多食用高糖、高盐、高脂肪的加工零食。';
        sentiment = 'positive';
        recommendedFoods = ['坚果', '水果', '酸奶', '全麦饼干'];
      } else if (message.includes('减肥') || message.includes('瘦身')) {
        response = '减肥期间建议选择低热量、高纤维的零食，如蔬菜条、水果、无糖酸奶等。避免高糖、高脂肪的零食。注意控制总热量摄入。';
        sentiment = 'positive';
        safetyAdvice = '选择低热量零食，控制摄入量';
        recommendedFoods = ['蔬菜条', '水果', '无糖酸奶'];
      } else if (message.includes('儿童') || message.includes('小孩')) {
        response = '儿童零食应特别注意安全性和营养性。建议选择天然、无添加的零食，如新鲜水果、坚果、全麦面包等。避免含有人工色素、防腐剂的小食品。';
        sentiment = 'positive';
        safetyAdvice = '选择天然无添加的零食';
        recommendedFoods = ['新鲜水果', '坚果', '全麦面包'];
      } else {
        response = '我理解你的问题。为了给你更准确的零食安全建议，可以告诉我具体是哪种零食吗？或者你可以问我"推荐一些健康零食"、"薯片安全吗"等具体问题。';
        sentiment = 'neutral';
      }
    }
  }

  return {
    message: response,
    sentiment,
    safetyAdvice,
    recommendedFoods,
    context: {
      timestamp: new Date().toISOString(),
      userMessage: userMessage,
      responseType: 'knowledge_based'
    }
  };
}

module.exports = router;