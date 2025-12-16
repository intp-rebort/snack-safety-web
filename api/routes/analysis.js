import express from 'express'
import multer from 'multer'
import fs from 'fs'
import path from 'path'

const router = express.Router()

// 磁盘存储配置，上传目录为 api/uploads
const uploadDir = path.join(process.cwd(), 'api', 'uploads')
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true })
}

const storage = multer.diskStorage({
  /**
   * 设置上传目录
   */
  destination: function (req, file, cb) {
    cb(null, uploadDir)
  },
  /**
   * 设置文件名：时间戳-原文件名
   */
  filename: function (req, file, cb) {
    const safeName = file.originalname.replace(/\s+/g, '_')
    cb(null, `${Date.now()}-${safeName}`)
  }
})

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      return cb(new Error('仅支持图片文件'))
    }
    cb(null, true)
  }
})

/**
 * 简单的成分识别模拟器
 * 说明：实际场景应结合 OCR 服务，这里以关键词匹配模拟识别结果
 * @param {string} filename - 文件名（用于简单启发式）
 * @returns {{ingredients: string, safety: string, warnings: string[]}}
 */
function simulateRecognition(filename) {
  const lower = filename.toLowerCase()
  const candidates = [
    '白砂糖', '小麦粉', '植物油', '起酥油', '麦芽糊精', '全脂奶粉',
    '可可粉', '代可可脂', '食用盐', '食用香精',
    '食品添加剂(碳酸氢铵, 碳酸氢钠, 磷脂, β-胡萝卜素)'
  ]

  // 基于文件名的简单启发式
  let picked = candidates.slice(0, 6)
  if (lower.includes('choco') || lower.includes('巧克力')) {
    picked = ['可可粉', '代可可脂', '白砂糖', '小麦粉', '植物油', '食用香精']
  } else if (lower.includes('chip') || lower.includes('薯片')) {
    picked = ['马铃薯', '植物油', '食用盐']
  }

  // 安全分级与预警
  const warnings = []
  let safety = 'B'
  const text = picked.join(', ')
  if (text.includes('代可可脂') || text.includes('起酥油') || text.includes('麦芽糊精')) {
    warnings.push('含代可可脂/起酥油/麦芽糊精，建议减少摄入')
    safety = 'C'
  }
  if (text.includes('白砂糖')) {
    warnings.push('含糖量可能较高')
  }
  if (text.includes('食品添加剂')) {
    warnings.push('含多种添加剂，注意摄入频率')
  }

  return { ingredients: text, safety, warnings }
}

/**
 * 上传并分析零食图片
 * 方法：POST /api/analysis/image
 * 表单：FormData { image: File }
 */
router.post('/image', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: '未收到图片文件', code: 'NO_FILE' })
    }

    const { filename, mimetype, size } = req.file
    const result = simulateRecognition(filename)

    res.json({
      ingredients: result.ingredients,
      safety: result.safety,
      warnings: result.warnings,
      file: { filename, mimetype, size }
    })
  } catch (err) {
    res.status(500).json({ error: err.message || '图片分析失败', code: 'ANALYZE_FAILED' })
  }
})

export default router

