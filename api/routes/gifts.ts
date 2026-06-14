import { Router, type Response } from 'express'
import type {
  ApiResponse,
  Gift,
  CreateGiftRequest,
  UpdateGiftRequest,
  PaginatedResponse,
  GiftCategory,
} from '../types/index.js'
import { gifts } from '../data/mockData.js'
import { authMiddleware, requireRole, type AuthRequest } from '../middleware/auth.js'
import {
  generateId,
  paginate,
  successResponse,
  errorResponse,
  getCategoryName,
  findAlternativeGifts,
} from '../utils/helpers.js'

const router = Router()

router.get(
  '/',
  authMiddleware,
  async (req: AuthRequest, res: Response<ApiResponse<PaginatedResponse<Gift>>>): Promise<void> => {
    try {
      const page = parseInt(req.query.page as string) || 1
      const pageSize = parseInt(req.query.pageSize as string) || 10
      const category = req.query.category as string
      const keyword = req.query.keyword as string
      const isActive = req.query.isActive

      let filtered = [...gifts]

      if (category) {
        filtered = filtered.filter((g) => g.category === category)
      }

      if (keyword) {
        const lowerKeyword = keyword.toLowerCase()
        filtered = filtered.filter(
          (g) =>
            g.name.toLowerCase().includes(lowerKeyword) ||
            g.description.toLowerCase().includes(lowerKeyword),
        )
      }

      if (isActive !== undefined) {
        filtered = filtered.filter((g) => g.isActive === (isActive === 'true'))
      }

      const result = paginate(filtered, page, pageSize)

      res.json(successResponse(result, '获取礼品列表成功'))
    } catch (error) {
      res.status(500).json(errorResponse('获取礼品列表失败', 500))
    }
  },
)

router.get(
  '/categories',
  authMiddleware,
  async (req: AuthRequest, res: Response<ApiResponse>): Promise<void> => {
    try {
      const categories = [
        { value: 'digital', label: getCategoryName('digital') },
        { value: 'home', label: getCategoryName('home') },
        { value: 'food', label: getCategoryName('food') },
        { value: 'experience', label: getCategoryName('experience') },
      ]

      res.json(successResponse(categories, '获取礼品分类成功'))
    } catch (error) {
      res.status(500).json(errorResponse('获取礼品分类失败', 500))
    }
  },
)

router.get(
  '/available',
  authMiddleware,
  async (req: AuthRequest, res: Response<ApiResponse<Gift[]>>): Promise<void> => {
    try {
      const availableGifts = gifts.filter((g) => g.isActive && g.stock > 0)
      res.json(successResponse(availableGifts, '获取可用礼品列表成功'))
    } catch (error) {
      res.status(500).json(errorResponse('获取可用礼品列表失败', 500))
    }
  },
)

router.get(
  '/:id',
  authMiddleware,
  async (req: AuthRequest, res: Response<ApiResponse<Gift | null>>): Promise<void> => {
    try {
      const { id } = req.params
      const gift = gifts.find((g) => g.id === id)

      if (!gift) {
        res.status(404).json(errorResponse('礼品不存在', 404))
        return
      }

      res.json(successResponse(gift, '获取礼品信息成功'))
    } catch (error) {
      res.status(500).json(errorResponse('获取礼品信息失败', 500))
    }
  },
)

router.get(
  '/:id/alternatives',
  authMiddleware,
  async (req: AuthRequest, res: Response<ApiResponse<Gift[]>>): Promise<void> => {
    try {
      const { id } = req.params
      const priceRange = parseInt(req.query.priceRange as string) || 50
      const gift = gifts.find((g) => g.id === id)

      if (!gift) {
        res.status(404).json(errorResponse('礼品不存在', 404))
        return
      }

      const alternatives = findAlternativeGifts(gifts, gift.id, gift.category, gift.price, priceRange)

      res.json(successResponse(alternatives, '获取替代礼品成功'))
    } catch (error) {
      res.status(500).json(errorResponse('获取替代礼品失败', 500))
    }
  },
)

router.post(
  '/',
  authMiddleware,
  requireRole('admin', 'manager'),
  async (req: AuthRequest, res: Response<ApiResponse<Gift | null>>): Promise<void> => {
    try {
      const data: CreateGiftRequest = req.body

      if (!data.name || !data.category || !data.description || !data.price || !data.stock || !data.imageUrl) {
        res.status(400).json(errorResponse('请填写完整的礼品信息', 400))
        return
      }

      if (!['digital', 'home', 'food', 'experience'].includes(data.category)) {
        res.status(400).json(errorResponse('礼品分类无效', 400))
        return
      }

      if (data.price <= 0) {
        res.status(400).json(errorResponse('礼品价格必须大于0', 400))
        return
      }

      if (data.stock < 0) {
        res.status(400).json(errorResponse('库存不能为负数', 400))
        return
      }

      const now = new Date().toISOString()
      const newGift: Gift = {
        id: generateId('gift'),
        name: data.name,
        category: data.category as GiftCategory,
        description: data.description,
        price: data.price,
        stock: data.stock,
        imageUrl: data.imageUrl,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      }

      gifts.push(newGift)

      res.status(201).json(successResponse(newGift, '创建礼品成功'))
    } catch (error) {
      res.status(500).json(errorResponse('创建礼品失败', 500))
    }
  },
)

router.put(
  '/:id',
  authMiddleware,
  requireRole('admin', 'manager'),
  async (req: AuthRequest, res: Response<ApiResponse<Gift | null>>): Promise<void> => {
    try {
      const { id } = req.params
      const data: UpdateGiftRequest = req.body

      const index = gifts.findIndex((g) => g.id === id)
      if (index === -1) {
        res.status(404).json(errorResponse('礼品不存在', 404))
        return
      }

      if (data.category && !['digital', 'home', 'food', 'experience'].includes(data.category)) {
        res.status(400).json(errorResponse('礼品分类无效', 400))
        return
      }

      if (data.price !== undefined && data.price <= 0) {
        res.status(400).json(errorResponse('礼品价格必须大于0', 400))
        return
      }

      if (data.stock !== undefined && data.stock < 0) {
        res.status(400).json(errorResponse('库存不能为负数', 400))
        return
      }

      if (data.name !== undefined) gifts[index].name = data.name
      if (data.category !== undefined) gifts[index].category = data.category as GiftCategory
      if (data.description !== undefined) gifts[index].description = data.description
      if (data.price !== undefined) gifts[index].price = data.price
      if (data.stock !== undefined) gifts[index].stock = data.stock
      if (data.imageUrl !== undefined) gifts[index].imageUrl = data.imageUrl
      if (data.isActive !== undefined) gifts[index].isActive = data.isActive

      gifts[index].updatedAt = new Date().toISOString()

      res.json(successResponse(gifts[index], '更新礼品信息成功'))
    } catch (error) {
      res.status(500).json(errorResponse('更新礼品信息失败', 500))
    }
  },
)

router.patch(
  '/:id/stock',
  authMiddleware,
  requireRole('admin', 'manager'),
  async (req: AuthRequest, res: Response<ApiResponse<Gift | null>>): Promise<void> => {
    try {
      const { id } = req.params
      const { stock } = req.body

      const index = gifts.findIndex((g) => g.id === id)
      if (index === -1) {
        res.status(404).json(errorResponse('礼品不存在', 404))
        return
      }

      if (stock === undefined || stock < 0) {
        res.status(400).json(errorResponse('库存数量无效', 400))
        return
      }

      gifts[index].stock = stock
      gifts[index].updatedAt = new Date().toISOString()

      res.json(successResponse(gifts[index], '更新库存成功'))
    } catch (error) {
      res.status(500).json(errorResponse('更新库存失败', 500))
    }
  },
)

router.delete(
  '/:id',
  authMiddleware,
  requireRole('admin'),
  async (req: AuthRequest, res: Response<ApiResponse<null>>): Promise<void> => {
    try {
      const { id } = req.params

      const index = gifts.findIndex((g) => g.id === id)
      if (index === -1) {
        res.status(404).json(errorResponse('礼品不存在', 404))
        return
      }

      gifts.splice(index, 1)

      res.json(successResponse(null, '删除礼品成功'))
    } catch (error) {
      res.status(500).json(errorResponse('删除礼品失败', 500))
    }
  },
)

export default router
